<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

# VoiceScript — Hands-Free Examination Platform for Students with Disabilities

VoiceScript is an accessible, timed examination and academic scribe platform engineered for students who cannot write by hand due to motor, visual, or neurological disabilities. It enables completely voice-navigated and voice-dictated test-taking with real-time math formula conversion, spoken diagramming, and tamper-evident SHA-256 submission seals.

---

## Key Features

### 1. Secure Candidate Login & Timed Exams
- **Candidate Authentication**: Secure PIN-based login with paper selection (e.g., Mathematics, Applied Mechanics, Cellular Biology).
- **Disability Accommodations Suite**:
  - Extra time options: 1.25x, 1.5x, 2.0x time extension presets.
  - High-contrast visual mode (WCAG AAA compliance).
  - OpenDyslexic / Dyslexia-friendly typography toggle.
  - Dynamic font sizing (Normal, Large, Extra Large).
  - Configurable TTS voice rate and feedback announcements.
- **Hardware & Audio Readiness Verification**: Pre-exam mic check, speech test, and browser compatibility validation.
- **Accessible Countdown Timer**: Voice queryable ("time remaining"), 15/5/1-minute auditory warnings, and automatic auto-submission on expiry.

### 2. Full Voice Navigation & Control
- **Question Navigation**: "next question", "previous question", "go to question [N]", "first question", "last question".
- **Question Reading (TTS)**: "read question", "read question again", "stop reading", "read options".
- **Review & Flagging**: "flag question", "unflag question", "flag for review", "status summary", "how many answered".
- **Submission**: "submit exam", "go to review", "finish exam".

### 3. Voice Answering & Real-Time Transcript
- **Continuous Voice Recognition**: on-device Web Speech API (no audio leaves the computer), visual mic activity indicator, and live interim speech transcript.
- **Voice Editing Commands**:
  - "scratch that" / "delete that" — removes the most recently spoken phrase.
  - "delete last sentence" — strips the final sentence.
  - "clear answer" / "delete all" — resets current question response.
  - "undo" — restores previous state.
  - "replace [X] with [Y]" — contextual voice find-and-replace.
- **Structured Long-Answer Formatting**:
  - "new paragraph" / "next paragraph".
  - "bullet point" / "add bullet" / "dash point".
  - "heading [text]" / "subheading [text]".
  - "bold that" / "capitalize that".

### 4. Spoken Math & Scientific Equations (KaTeX)
- Natural language math transcription converted directly to valid LaTeX:
  - "fraction of [A] over [B]" $\to \frac{A}{B}$
  - "[X] squared / cubed / to the power of [N]" $\to x^2, x^3, x^N$
  - "square root of [X]" $\to \sqrt{X}$
  - "integral of [f(x)] from [a] to [b]" $\to \int_{a}^{b} f(x) \, dx$
  - "sum of [expression] from [i=1] to [n]" $\to \sum_{i=1}^{n} \dots$
  - Greek letters & symbols: alpha, beta, theta, pi, delta, plus or minus, infinity, arrows.

### 5. Voice-Controlled Diagram Canvas (SVG)
- Spoken commands for geometric figures and coordinate axes:
  - "draw coordinate axes" / "draw graph"
  - "draw rectangle width 120 height 80 at center"
  - "draw circle radius 50"
  - "draw arrow from left to right" / "draw arrow pointing up"
  - "draw triangle"
  - "label diagram [text]"
  - "clear diagram" / "undo shape"

### 6. Autosave & Crash Recovery
- Answers, timer, current question and microphone state are written to disk after every change (IndexedDB with strict durability).
- After a power cut, crash or accidental close, the app reopens straight into the exam. Time spent switched off is not counted, and the outage is recorded in the audit log.

### 7. Tamper-Evident SHA-256 Submission & Audit Trail
- Every candidate interaction (logins, navigations, voice edits, formula conversions, diagram draws, question flags, and submissions) is timestamped in an append-only cryptographic audit log.
- Submissions produce a canonical deterministic payload hashed with the Web Cryptography API (`crypto.subtle.digest("SHA-256")`).
- Generates a verifiable digital receipt with QR-ready representation, download options (JSON/Text), and copyable cryptographic digest for university examination boards.

---

## Offline setup (Windows, macOS or Linux)

Needs Google Chrome 139 or newer and Node.js 18 or newer (use Node 20+ to build).

**Once, with internet:**

1. `npm install`
2. `npm run build`
3. Start the app (below) and click **Download speech pack** in the yellow banner.

**Every exam, no internet:** double-click `start-windows.bat` (or run `./start.sh`). The app is at http://localhost:4173. Keep using this exact address: saved answers belong to it.

**Reopen automatically after power-on (Windows):** press `Win+R`, type `shell:startup`, and put a *shortcut* to `start-windows.bat` in that folder.

## Invigilator notes

- Do not use Incognito/Guest mode or a browser profile that clears data on exit. Saved work would be lost.
- The clock is frozen while the computer is off. Check the `SYSTEM_RECOVERY` audit entry for the length of each outage.
- Words still being spoken at the moment of a power cut are kept only as far as the recognizer had transcribed them.
- Rehearse on the exam computer: start an exam, dictate, hold the power button, switch on again.
