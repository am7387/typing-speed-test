# Typing Speed Tester (Original Java Version)

The original Java console application that this project started from—built to practice file I/O, timing, and word-by-word string comparison in the terminal.

**Live Web Version:** [https://YOUR-USERNAME.github.io/typing-speed-test/](https://YOUR-USERNAME.github.io/typing-speed-test/) · **Main Repo:** [Back to Web App README](../README.md)

## Folder Structure

- `Typing_Speed_Tester.java` — Original Java console source code
- `paragraph.txt` — External text file containing the 10 practice passages

## Features

- **External passage loading:** Reads 10 practice paragraphs from `paragraph.txt` using Java file I/O
- **5-character WPM formula:** Calculates gross WPM as `(input.length() / 5.0) / minutes`
- **Word-by-word error tracking:** Compares each typed word against the target paragraph after pressing `Enter`
- **Accuracy clamping:** Scores accuracy against total target characters, clamped between 0% and 100%
- **Console diff view:** Highlights mismatches and skipped positions using underscore (`_`) placeholders
- **Session tracking:** Stores `bestWpm` and completed round count in memory until the program exits

## How to Run

Make sure you have a JDK installed and both `Typing_Speed_Tester.java` and `paragraph.txt` are in the same folder:

```bash
javac Typing_Speed_Tester.java
java Typing_Speed_Tester
```

Type the printed passage on one line and press `Enter` to view your WPM, accuracy, errors, underscore diff, and session best score.

## What Changed in the Web Version

| Area | Original Java Console App | JavaScript Web App |
| :--- | :--- | :--- |
| **WPM Formula** | Gross/Raw WPM only: `(input.length() / 5.0) / minutes` | Main **Actual WPM** counts correct characters only (crediting spaces only when the preceding word is at least 50% accurate). Original formula retained as **Raw WPM** with a warning note. |
| **Personal Best Guards** | Any finished round could update the high score | Blocks Personal Best updates under 60% accuracy, `0.00` Actual WPM with non-zero Raw WPM, a 15+ WPM gap below 75% accuracy, or under 50% passage completion |
| **Detailed Diff** | Printed underscore (`_`) placeholders for mismatches | Displays actual red mismatched/extra letters, faded skipped letters, and hover tooltips showing what was expected |
| **Evaluation Timing** | Evaluated once after pressing `Enter` | Live keystroke evaluation starting from `0.00%` accuracy, plus full-passage validation on finish |
| **Passage Loading** | Loaded lines from `paragraph.txt` via file I/O | Stores all 10 passages inline in a `PASSAGES` array with no immediate repeats |
| **Timer & Input** | Blocking console timestamps around `Scanner.nextLine()` | `performance.now()` timer starting on the first keystroke, `100ms` updates, auto-finish, paste blocking, and shortcut keys |
| **Persistence** | Held in memory until program exit | Stored permanently in browser `localStorage` |

## Credits

- **Original Java Code:** Written purely by me from scratch—covering file I/O, the 5-character WPM formula, word-by-word error checking, accuracy clamping, and 10 practice passages.
- **Web Port:** Translated and enhanced into the root HTML/CSS/JS web app in collaboration with AI (see the [main README](../README.md)).
