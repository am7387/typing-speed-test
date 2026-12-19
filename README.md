# Typing Speed Test

A minimal, responsive typing speed benchmark built with pure HTML, CSS, and JavaScript—evolved from my original Java console application.

**Live Demo:** [https://YOUR-USERNAME.github.io/typing-speed-test/](https://YOUR-USERNAME.github.io/typing-speed-test/)

## Repository Structure

- `index.html`, `style.css`, `script.js` — Live web application (hosted via GitHub Pages)
- `java-original/` — Original Java console source code (`Typing_Speed_Tester.java`)

## Features

- **Direct-on-passage typing** with a smooth animated caret and focus-mode dimming
- **Actual WPM vs. Raw WPM** to separate accurate typing speed from raw keystroke mashing
- **Gibberish & completion guards** that prevent low-accuracy or half-finished runs from overwriting Personal Best
- **Detailed Comparison view** showing actual mismatched and extra characters in red, faded skipped characters, and hover tooltips (no dash/underscore placeholders)
- **60-30-8-2 complementary theme** (Matte Obsidian, Vermilion, and Cerulean) with Dark and Light modes
- **Keyboard shortcuts:** `Enter` to finish, `Esc` to restart, `Tab` for a new paragraph
- **Persistent stats:** Saves `Best WPM`, `Rounds Completed`, and theme preference in `localStorage`
- **Paste protection** and input sanitization for consecutive or leading spaces

## What Changed From Java to JavaScript

| Area | Original Java Console App | JavaScript Web App |
| :--- | :--- | :--- |
| **WPM Formula** | Gross/Raw WPM only: `(input.length() / 5.0) / minutes` | Main **Actual WPM** counts correct characters only (crediting spaces only when the preceding word is at least 50% accurate). Original formula retained as **Raw WPM** with a warning note. |
| **Personal Best Guards** | Any finished round could update the high score | Blocks Personal Best updates under 60% accuracy, `0.00` Actual WPM with non-zero Raw WPM, a 15+ WPM gap below 75% accuracy, or under 50% passage completion |
| **Detailed Diff** | Printed underscore (`_`) placeholders for mismatches | Displays actual red mismatched/extra letters, faded skipped letters, and hover tooltips showing what was expected |
| **Evaluation Timing** | Evaluated once after pressing `Enter` | Live keystroke evaluation (`isFinal = false`) starting from `0.00%` accuracy, plus full-passage validation (`isFinal = true`) on finish |
| **Passage Loading** | Loaded lines from `paragraph.txt` via file I/O | Stores all 10 passages inline in a `PASSAGES` array with no immediate repeats |
| **Timer & Input** | Blocking console timestamps around `Scanner.nextLine()` | `performance.now()` timer starting on the first keystroke, `100ms` updates, auto-finish on final word match, paste blocking, and shortcut keys |
| **Persistence** | Held in memory until program exit | Stored permanently in browser `localStorage` |

## Credits & AI Collaboration

- **Original Java Core Logic:** Written purely by me from scratch (in `java-original/`), covering the 5-character WPM formula, word-by-word error checking, accuracy clamping, and 10 practice passages.
- **Web Interface & JavaScript Enhancements:** Designed and implemented in collaboration with AI—translating the Java logic to browser-native JavaScript, upgrading the scoring model with Actual WPM and Personal Best guards, building the red diff comparison with tooltips, and creating the responsive UI and color system.
