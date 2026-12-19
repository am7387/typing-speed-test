(() => {
    "use strict";

    // 10 Passages (ported from paragraph.txt — no immediate repeats)
    const PASSAGES = [
        "Nature provides beauty through lush forests flowing rivers and colorful skies creating harmony and peace for everyone who explores its wonders",
        "Consistent daily practice builds strong muscle memory allowing your fingers to glide across the keyboard with remarkable speed and minimal effort",
        "Modern technology connects people across distant continents turning complex global challenges into opportunities for shared learning and rapid innovation",
        "Reading books expands imagination and deepens empathy by inviting readers to step quietly into unfamiliar worlds and diverse human perspectives",
        "Clear communication depends on thoughtful word choice steady rhythm and careful attention to detail rather than rushing toward the finish line",
        "Early morning walks bring fresh air calm focus and gentle energy that help organize scattered thoughts before a busy workday begins",
        "Great software emerges when simple reliable ideas are tested thoroughly refined patiently and designed with respect for the person using them",
        "Ocean currents regulate global weather patterns by carrying warm tropical waters toward colder poles and sustaining vibrant marine ecosystems",
        "Learning a new skill feels awkward at first yet steady curiosity and honest feedback gradually transform hesitation into quiet confidence",
        "Clean design removes unnecessary clutter so the essential message stands out effortlessly with balanced spacing contrast and purposeful color"
    ];

    const STORAGE_KEYS = {
        BEST_WPM: "tst_best_wpm",
        ROUNDS: "tst_rounds_completed",
        THEME: "tst_theme"
    };

    const MAX_EXTRA_CHARS = 12;

    // DOM Elements
    const el = {
        roundsCount: document.getElementById("rounds-count"),
        themeToggle: document.getElementById("theme-toggle"),
        statTime: document.getElementById("stat-time"),
        statWpm: document.getElementById("stat-wpm"),
        statAccuracy: document.getElementById("stat-accuracy"),
        statErrors: document.getElementById("stat-errors"),
        statBestWpm: document.getElementById("stat-best-wpm"),
        progressBar: document.getElementById("progress-bar"),
        passageCounter: document.getElementById("passage-counter"),
        statusDot: document.getElementById("status-dot"),
        statusText: document.getElementById("status-text"),
        typingStage: document.getElementById("typing-stage"),
        paragraphDisplay: document.getElementById("paragraph-display"),
        caret: document.getElementById("caret"),
        typingInput: document.getElementById("typing-input"),
        finishBtn: document.getElementById("finish-btn"),
        restartBtn: document.getElementById("restart-btn"),
        newBtn: document.getElementById("new-btn"),
        resultsPanel: document.getElementById("results-panel"),
        highScoreBanner: document.getElementById("high-score-banner"),
        guardBanner: document.getElementById("guard-banner"),
        guardText: document.getElementById("guard-text"),
        resActualWpm: document.getElementById("res-actual-wpm"),
        resRawWpm: document.getElementById("res-raw-wpm"),
        resAccuracy: document.getElementById("res-accuracy"),
        resTime: document.getElementById("res-time"),
        resErrors: document.getElementById("res-errors"),
        comparisonOutput: document.getElementById("comparison-output"),
        tryAgainBtn: document.getElementById("try-again-btn"),
        retrySameBtn: document.getElementById("retry-same-btn"),
        toast: document.getElementById("toast")
    };

    // Application State
    const state = {
        passageIndex: -1,
        currentPassage: "",
        targetWords: [],
        started: false,
        finished: false,
        startTime: 0,
        timerId: null,
        idleTimerId: null,
        caretIdleTimerId: null,
        toastTimerId: null,
        bestWpm: 0,
        roundsCompleted: 0
    };

    // Safe localStorage Helpers
    function readStorage(key, fallback) {
        try {
            const val = window.localStorage.getItem(key);
            return val !== null ? val : fallback;
        } catch {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, String(value));
        } catch {
            // Ignore storage errors in private or restricted browsing contexts
        }
    }

    function clamp(num, min, max) {
        return Math.min(Math.max(num, min), max);
    }

    function showToast(message) {
        el.toast.textContent = message;
        el.toast.classList.add("show");
        clearTimeout(state.toastTimerId);
        state.toastTimerId = setTimeout(() => {
            el.toast.classList.remove("show");
        }, 2200);
    }

    // Theme Management
    function applyTheme(theme) {
        if (theme === "light") {
            document.documentElement.setAttribute("data-theme", "light");
        } else {
            document.documentElement.removeAttribute("data-theme");
        }
        writeStorage(STORAGE_KEYS.THEME, theme);
    }

    function initPersistence() {
        const savedTheme = readStorage(STORAGE_KEYS.THEME, "dark");
        applyTheme(savedTheme);

        const savedBest = parseFloat(readStorage(STORAGE_KEYS.BEST_WPM, "0"));
        state.bestWpm = Number.isFinite(savedBest) && savedBest >= 0 ? savedBest : 0;

        const savedRounds = parseInt(readStorage(STORAGE_KEYS.ROUNDS, "0"), 10);
        state.roundsCompleted = Number.isFinite(savedRounds) && savedRounds >= 0 ? savedRounds : 0;

        el.statBestWpm.textContent = state.bestWpm.toFixed(2);
        el.roundsCount.textContent = String(state.roundsCompleted);
    }

    // Focus-Mode Dimming
    function enableFocusMode() {
        if (!state.started || state.finished) return;
        document.body.classList.add("focus-mode");
        clearTimeout(state.idleTimerId);
        state.idleTimerId = setTimeout(() => {
            document.body.classList.remove("focus-mode");
        }, 2000);
    }

    function disableFocusMode() {
        clearTimeout(state.idleTimerId);
        document.body.classList.remove("focus-mode");
    }

    // Pick a New Passage (never repeating the immediately previous one)
    function pickPassageIndex() {
        if (PASSAGES.length <= 1) return 0;
        let nextIdx;
        do {
            nextIdx = Math.floor(Math.random() * PASSAGES.length);
        } while (nextIdx === state.passageIndex);
        return nextIdx;
    }

    function loadPassage(index) {
        stopTimer();
        disableFocusMode();

        state.passageIndex = index;
        state.currentPassage = PASSAGES[index];
        state.targetWords = state.currentPassage.split(" ");
        state.started = false;
        state.finished = false;
        state.startTime = 0;

        el.typingInput.value = "";
        el.typingInput.disabled = false;

        // Reset UI
        el.passageCounter.textContent = `PASSAGE ${String(index + 1).padStart(2, "0")} / ${String(PASSAGES.length).padStart(2, "0")}`;
        el.statusDot.className = "status-dot";
        el.statusText.textContent = "Ready — start typing";
        el.progressBar.style.width = "0%";

        el.statTime.textContent = "0.0s";
        el.statWpm.textContent = "0.00";
        el.statAccuracy.textContent = "0.00%";
        el.statErrors.textContent = "0";

        el.resultsPanel.classList.add("hidden");
        el.resultsPanel.classList.remove("is-pb");
        el.highScoreBanner.classList.add("hidden");
        el.guardBanner.classList.add("hidden");

        buildPassageDOM();
        el.caret.classList.remove("hidden-caret", "typing");
        focusTypingInput();
        requestAnimationFrame(updateCaretPosition);
    }

    function buildPassageDOM() {
        // Remove previous words while keeping the caret element
        Array.from(el.paragraphDisplay.children).forEach((child) => {
            if (child !== el.caret) child.remove();
        });

        const fragment = document.createDocumentFragment();
        state.targetWords.forEach((word) => {
            const wordSpan = document.createElement("span");
            wordSpan.className = "word";

            for (let i = 0; i < word.length; i++) {
                const charSpan = document.createElement("span");
                charSpan.className = "char";
                charSpan.textContent = word[i];
                wordSpan.appendChild(charSpan);
            }

            fragment.appendChild(wordSpan);
        });

        el.paragraphDisplay.appendChild(fragment);
    }

    function focusTypingInput() {
        if (state.finished) return;
        el.typingInput.focus({ preventScroll: true });
        el.typingStage.classList.remove("unfocused");
    }

    // Timer Controls
    function startTimer() {
        state.started = true;
        state.startTime = performance.now();
        el.statusDot.className = "status-dot active";
        el.statusText.textContent = "Typing...";

        state.timerId = setInterval(() => {
            if (!state.started || state.finished) return;
            updateLiveTelemetry();
        }, 100);
    }

    function stopTimer() {
        if (state.timerId !== null) {
            clearInterval(state.timerId);
            state.timerId = null;
        }
    }

    function getElapsedSeconds() {
        if (!state.started) return 0;
        return (performance.now() - state.startTime) / 1000;
    }

    // Sanitize Input (prevent newlines, leading spaces, and double spaces)
    function sanitizeInput(raw) {
        return raw
            .replace(/[\r\n]+/g, "")
            .replace(/^\s+/, "")
            .replace(/\s{2,}/g, " ");
    }

    // Core Word-by-Word Evaluation
    function evaluateText(rawInput, isFinal) {
        const totalTypedChars = rawInput.length;
        const targetWords = state.targetWords;
        const totalTargetChars = state.currentPassage.length;

        if (totalTypedChars === 0) {
            return {
                correctChars: 0,
                errors: 0,
                totalTypedChars: 0,
                accuracy: 0,
                actualWpm: 0,
                rawWpm: 0,
                completionRatio: 0
            };
        }

        const typedWords = isFinal
            ? (rawInput.trim() === "" ? [] : rawInput.trim().split(" "))
            : rawInput.split(" ");

        let correctChars = 0;
        let errors = 0;

        if (!isFinal) {
            // Live evaluation: evaluate typed words so far
            const loopCount = Math.min(typedWords.length, targetWords.length);

            for (let i = 0; i < loopCount; i++) {
                const tw = targetWords[i];
                const uw = typedWords[i];
                const isWordClosed = i < typedWords.length - 1;
                let wordCorrect = 0;

                const maxLen = Math.max(tw.length, uw.length);
                for (let c = 0; c < maxLen; c++) {
                    if (c < tw.length && c < uw.length) {
                        if (uw[c] === tw[c]) {
                            correctChars++;
                            wordCorrect++;
                        } else {
                            errors++;
                        }
                    } else if (c >= tw.length) {
                        errors++;
                    } else if (isWordClosed) {
                        errors++;
                    }
                }

                // Credit space only if at least 50% of the preceding word was accurate
                if (isWordClosed) {
                    if (wordCorrect / tw.length >= 0.5) {
                        correctChars++;
                    } else {
                        errors++;
                    }
                }
            }

            // Extra words typed beyond passage length
            for (let i = targetWords.length; i < typedWords.length; i++) {
                errors += typedWords[i].length;
            }
        } else {
            // Final evaluation: full passage word-by-word comparison
            const maxWords = Math.max(targetWords.length, typedWords.length);

            for (let i = 0; i < maxWords; i++) {
                const tw = targetWords[i] || "";
                const uw = typedWords[i] || "";
                let wordCorrect = 0;

                const maxLen = Math.max(tw.length, uw.length);
                for (let c = 0; c < maxLen; c++) {
                    if (c < tw.length && c < uw.length) {
                        if (uw[c] === tw[c]) {
                            correctChars++;
                            wordCorrect++;
                        } else {
                            errors++;
                        }
                    } else {
                        // Missing target char or extra typed char
                        errors++;
                    }
                }

                // Credit space between words when user reached next word & word >= 50% accurate
                if (i < targetWords.length - 1 && i < typedWords.length - 1) {
                    if (tw.length > 0 && wordCorrect / tw.length >= 0.5) {
                        correctChars++;
                    } else {
                        errors++;
                    }
                }
            }
        }

        const elapsedSec = getElapsedSeconds();
        const minutes = elapsedSec / 60;

        // Division-by-zero protection
        const actualWpm = elapsedSec < 0.05 ? 0 : (correctChars / 5) / minutes;
        const rawWpm = elapsedSec < 0.05 ? 0 : (totalTypedChars / 5) / minutes;

        let accuracy;
        if (!isFinal) {
            const evaluated = correctChars + errors;
            accuracy = evaluated === 0 ? 0 : clamp((correctChars / evaluated) * 100, 0, 100);
        } else {
            accuracy = clamp(((totalTargetChars - errors) / totalTargetChars) * 100, 0, 100);
        }

        return {
            correctChars,
            errors,
            totalTypedChars,
            accuracy,
            actualWpm,
            rawWpm,
            completionRatio: clamp(totalTypedChars / totalTargetChars, 0, 1)
        };
    }

    // Update Live Passage Highlighting
    function renderPassageState(rawInput) {
        const wordEls = el.paragraphDisplay.querySelectorAll(".word");
        const typedWords = rawInput === "" ? [] : rawInput.split(" ");

        wordEls.forEach((wordEl, wIdx) => {
            const tw = state.targetWords[wIdx];
            const uw = wIdx < typedWords.length ? typedWords[wIdx] : "";
            const isActiveOrPast = wIdx < typedWords.length;
            const isPastWord = wIdx < typedWords.length - 1;

            // Remove old extra character spans
            wordEl.querySelectorAll(".char.extra").forEach((extraEl) => extraEl.remove());

            const baseChars = wordEl.querySelectorAll(".char");
            for (let c = 0; c < tw.length; c++) {
                const charEl = baseChars[c];
                charEl.className = "char";

                if (isActiveOrPast) {
                    if (c < uw.length) {
                        charEl.classList.add(uw[c] === tw[c] ? "correct" : "incorrect");
                    } else if (isPastWord) {
                        charEl.classList.add("missed");
                    }
                }
            }

            // Append extra characters inline in red
            if (isActiveOrPast && uw.length > tw.length) {
                const extraSlice = uw.slice(tw.length, tw.length + MAX_EXTRA_CHARS);
                for (let e = 0; e < extraSlice.length; e++) {
                    const extraSpan = document.createElement("span");
                    extraSpan.className = "char extra";
                    extraSpan.textContent = extraSlice[e];
                    wordEl.appendChild(extraSpan);
                }
            }
        });

        updateCaretPosition();
    }

    // Smooth Caret Positioning
    function updateCaretPosition() {
        const wordEls = el.paragraphDisplay.querySelectorAll(".word");
        if (wordEls.length === 0) return;

        const rawInput = el.typingInput.value;
        const typedWords = rawInput === "" ? [] : rawInput.split(" ");
        const activeWordIdx = rawInput === ""
            ? 0
            : Math.min(typedWords.length - 1, wordEls.length - 1);

        const activeWordEl = wordEls[activeWordIdx];
        const charEls = activeWordEl.querySelectorAll(".char");
        const typedLen = rawInput === "" ? 0 : (typedWords[activeWordIdx] || "").length;

        const containerRect = el.paragraphDisplay.getBoundingClientRect();
        let x = 0;
        let y = 0;

        if (typedLen < charEls.length) {
            const targetRect = charEls[typedLen].getBoundingClientRect();
            x = targetRect.left - containerRect.left;
            y = targetRect.top - containerRect.top + 3;
        } else {
            const lastRect = charEls[charEls.length - 1].getBoundingClientRect();
            x = lastRect.right - containerRect.left;
            y = lastRect.top - containerRect.top + 3;
        }

        el.caret.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
    }

    function updateLiveTelemetry() {
        const rawInput = el.typingInput.value;
        const elapsed = getElapsedSeconds();
        const metrics = evaluateText(rawInput, false);

        el.statTime.textContent = `${elapsed.toFixed(1)}s`;
        el.statWpm.textContent = metrics.actualWpm.toFixed(2);
        el.statAccuracy.textContent = `${metrics.accuracy.toFixed(2)}%`;
        el.statErrors.textContent = String(metrics.errors);

        const progressPct = clamp((rawInput.length / state.currentPassage.length) * 100, 0, 100);
        el.progressBar.style.width = `${progressPct}%`;
    }

    // Detailed Comparison Renderer (Actual red mismatched & extra chars — zero dashes)
    function renderDetailedComparison(rawInput) {
        el.comparisonOutput.innerHTML = "";
        const typedWords = rawInput.trim() === "" ? [] : rawInput.trim().split(" ");
        const maxWords = Math.max(state.targetWords.length, typedWords.length);
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < maxWords; i++) {
            const tw = state.targetWords[i] || "";
            const uw = typedWords[i] || "";
            const wordSpan = document.createElement("span");
            wordSpan.className = "comp-word";

            if (i < state.targetWords.length) {
                for (let c = 0; c < tw.length; c++) {
                    const charSpan = document.createElement("span");
                    charSpan.classList.add("comp-char");

                    if (c < uw.length) {
                        if (uw[c] === tw[c]) {
                            charSpan.classList.add("comp-correct");
                            charSpan.textContent = tw[c];
                        } else {
                            charSpan.classList.add("comp-mismatch");
                            charSpan.textContent = uw[c];
                            charSpan.setAttribute("data-tooltip", `Expected '${tw[c]}'`);
                        }
                    } else {
                        charSpan.classList.add("comp-skipped");
                        charSpan.textContent = tw[c];
                        charSpan.setAttribute("data-tooltip", `Skipped '${tw[c]}'`);
                    }

                    wordSpan.appendChild(charSpan);
                }

                // Extra characters typed past target word length
                if (uw.length > tw.length) {
                    for (let e = tw.length; e < uw.length; e++) {
                        const extraSpan = document.createElement("span");
                        extraSpan.className = "comp-char comp-extra";
                        extraSpan.textContent = uw[e];
                        extraSpan.setAttribute("data-tooltip", "Extra character");
                        wordSpan.appendChild(extraSpan);
                    }
                }
            } else {
                // Extra words typed beyond end of passage
                for (let e = 0; e < uw.length; e++) {
                    const extraSpan = document.createElement("span");
                    extraSpan.className = "comp-char comp-extra";
                    extraSpan.textContent = uw[e];
                    extraSpan.setAttribute("data-tooltip", "Extra word");
                    wordSpan.appendChild(extraSpan);
                }
            }

            fragment.appendChild(wordSpan);
        }

        el.comparisonOutput.appendChild(fragment);
    }

    // Finish Round & Evaluate Guards
    function finishTest() {
        if (state.finished) return;

        const rawInput = el.typingInput.value;
        if (!state.started || rawInput.trim().length === 0) {
            showToast("Type at least one character before finishing.");
            focusTypingInput();
            return;
        }

        const elapsed = getElapsedSeconds();
        stopTimer();
        disableFocusMode();
        state.finished = true;
        el.typingInput.disabled = true;
        el.caret.classList.add("hidden-caret");

        const metrics = evaluateText(rawInput, true);

        // Update Top Bar & Status
        el.statusDot.className = "status-dot done";
        el.statusText.textContent = "Completed";
        el.progressBar.style.width = "100%";

        el.statTime.textContent = `${elapsed.toFixed(1)}s`;
        el.statWpm.textContent = metrics.actualWpm.toFixed(2);
        el.statAccuracy.textContent = `${metrics.accuracy.toFixed(2)}%`;
        el.statErrors.textContent = String(metrics.errors);

        // Populate Results Panel
        el.resActualWpm.textContent = metrics.actualWpm.toFixed(2);
        el.resRawWpm.textContent = metrics.rawWpm.toFixed(2);
        el.resAccuracy.textContent = `${metrics.accuracy.toFixed(2)}%`;
        el.resTime.textContent = `${elapsed.toFixed(1)}s`;
        el.resErrors.textContent = String(metrics.errors);

        // Gibberish & Completion Guards
        const isGibberish =
            metrics.accuracy < 60 ||
            (metrics.actualWpm === 0 && metrics.rawWpm > 0) ||
            (metrics.rawWpm - metrics.actualWpm >= 15 && metrics.accuracy < 75);

        const isTooShort = metrics.completionRatio < 0.5;

        let blockPersonalBest = false;
        el.guardBanner.classList.add("hidden");

        if (isGibberish) {
            blockPersonalBest = true;
            el.guardText.textContent =
                "Low accuracy detected — typing gibberish doesn't reflect actual WPM. Personal Best was not updated.";
            el.guardBanner.classList.remove("hidden");
        } else if (isTooShort) {
            blockPersonalBest = true;
            el.guardText.textContent =
                "Less than 50% of the passage was typed — finish at least half the passage to qualify for a Personal Best.";
            el.guardBanner.classList.remove("hidden");
        }

        // Update Rounds Completed
        state.roundsCompleted += 1;
        writeStorage(STORAGE_KEYS.ROUNDS, state.roundsCompleted);
        el.roundsCount.textContent = String(state.roundsCompleted);

        // Check & Save Personal Best
        const isNewBest = !blockPersonalBest && metrics.actualWpm > 0 && metrics.actualWpm > state.bestWpm;
        if (isNewBest) {
            state.bestWpm = metrics.actualWpm;
            writeStorage(STORAGE_KEYS.BEST_WPM, state.bestWpm.toFixed(2));
            el.statBestWpm.textContent = state.bestWpm.toFixed(2);
            el.highScoreBanner.classList.remove("hidden");
            el.resultsPanel.classList.add("is-pb");
        } else {
            el.highScoreBanner.classList.add("hidden");
            el.resultsPanel.classList.remove("is-pb");
        }

        renderDetailedComparison(rawInput);
        el.resultsPanel.classList.remove("hidden");
        el.resultsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    // Event Listeners
    el.typingInput.addEventListener("input", () => {
        if (state.finished) return;

        const sanitized = sanitizeInput(el.typingInput.value);
        if (sanitized !== el.typingInput.value) {
            el.typingInput.value = sanitized;
        }

        if (!state.started && sanitized.length > 0) {
            startTimer();
        }

        enableFocusMode();

        // Keep caret solid while actively typing
        el.caret.classList.add("typing");
        clearTimeout(state.caretIdleTimerId);
        state.caretIdleTimerId = setTimeout(() => {
            el.caret.classList.remove("typing");
        }, 420);

        renderPassageState(sanitized);
        updateLiveTelemetry();

        // Auto-finish if user accurately completes the final word or presses space after the final word
        const typedWords = sanitized.split(" ");
        const lastIdx = state.targetWords.length - 1;
        const completedExactLastWord =
            typedWords.length === state.targetWords.length &&
            typedWords[lastIdx] === state.targetWords[lastIdx];
        const spacedPastLastWord = typedWords.length > state.targetWords.length;

        if (completedExactLastWord || spacedPastLastWord) {
            finishTest();
        }
    });

    // Block Paste
    el.typingInput.addEventListener("paste", (e) => {
        e.preventDefault();
        showToast("Pasting is disabled — type the passage out.");
    });

    el.typingInput.addEventListener("focus", () => {
        el.typingStage.classList.remove("unfocused");
    });

    el.typingInput.addEventListener("blur", () => {
        if (!state.finished) {
            el.typingStage.classList.add("unfocused");
        }
    });

    el.typingStage.addEventListener("click", focusTypingInput);

    // Keyboard Shortcuts: Enter = Finish, Esc = Restart, Tab = New Paragraph
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            e.preventDefault();
            loadPassage(state.passageIndex);
            return;
        }

        if (e.key === "Tab") {
            e.preventDefault();
            loadPassage(pickPassageIndex());
            return;
        }

        if (e.key === "Enter") {
            if (!state.finished && state.started) {
                e.preventDefault();
                finishTest();
            } else if (state.finished && document.activeElement === document.body) {
                e.preventDefault();
                loadPassage(pickPassageIndex());
            }
        }
    });

    // Restore dimmed chrome when moving the mouse
    document.addEventListener("mousemove", () => {
        if (document.body.classList.contains("focus-mode")) {
            disableFocusMode();
        }
    });

    // Keep caret aligned on resize
    window.addEventListener("resize", () => {
        if (!state.finished) {
            updateCaretPosition();
        }
    });

    // Button Controls
    el.finishBtn.addEventListener("click", finishTest);
    el.restartBtn.addEventListener("click", () => loadPassage(state.passageIndex));
    el.newBtn.addEventListener("click", () => loadPassage(pickPassageIndex()));
    el.tryAgainBtn.addEventListener("click", () => loadPassage(pickPassageIndex()));
    el.retrySameBtn.addEventListener("click", () => loadPassage(state.passageIndex));

    el.themeToggle.addEventListener("click", () => {
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        applyTheme(isLight ? "dark" : "light");
    });

    // Boot
    initPersistence();
    loadPassage(pickPassageIndex());
})();