# Ungli Pakad: PRD and Agent Build Brief

Voice-first Android guide that teaches Hindi-speaking elders to use their phone by pointing at the exact button. Version 1 scope, requirements, architecture, build phases and a ready-to-paste agent prompt.

## How to use this document

Give the whole document to your coding agent. Tell it to build one phase at a time and stop at each phase's acceptance criteria for your review. Section 13 is a short prompt that points the agent at this brief.

## 1. Problem

Hindi-speaking people aged 50+ in tier-2 towns (Udaipur, Jaipur) own a low-cost Android phone their children bought. They can't read English menus. A one-time tutorial is forgotten within days, so every changed screen becomes a phone call to a son or daughter, or the task doesn't get done. Fear of pressing the wrong button makes many stop trying.

## 2. Users

- **Elder (primary user):** 50+, Hindi or Hinglish speaker, low-end Android, cannot read English UI, speaks naturally but will not type.
- **Family member (buyer, installer, configurer):** adult child who sets up the phone, grants permissions, records routines and watches progress. The elder will never find this app on her own.

## 3. Scope

**In v1**
- Dikhao mode only: the app points, the elder taps.
- Three tasks: play a bhajan on YouTube, make a WhatsApp video call to a saved contact, order milk on Blinkit up to the cart (the elder pays herself).
- Hindi voice in and out, hesitation re-prompt, wrong-tap recovery, `main kahan hoon?`, `ruko`.
- Hard safety denylist (payment, banking, SMS/OTP, chat threads).
- Family setup flow and a simple family dashboard.
- Family-recorded routines (e.g. `bhajan`) in Phase 5.

**Out of v1:** Karke Dikhao (app taps for the elder), Ab Aap Karo mode, Independence Score, generic any-app guidance, screenshot or vision fallback, MCP/connector ordering, iOS.

## 4. Core loop

1. Elder says a task: `Blinkit se doodh mangwana hai`.
2. Speech is transcribed and mapped to a known task id. If unsure, the app asks once in Hindi: `Kya aap doodh mangwana chahte hain?`
3. The app opens the target app and reads the on-screen UI tree.
4. It finds the next target element, draws a glowing circle on it, and speaks one short Hindi instruction.
5. It waits for the elder to tap the target, then moves to the next step.
6. No tap for 5 seconds: repeat the instruction in simpler words. Another 5 seconds: repeat again and pulse the circle.
7. A tap on the wrong element: stay calm, say `Koi baat nahi`, work out where she is now, and guide from the current screen.
8. `Main kahan hoon?`: identify the screen from the task's known screens, say where she is, and guide to the next step.
9. `Ruko`: stop everything, remove the overlay and speak `Theek hai, ruk gaya`.

## 5. Functional requirements

**FR1 Voice input**
- Hindi/Hinglish speech-to-text behind a `SttProvider` interface so engines can be swapped after benchmarking.
- Listening happens only while a session is active or after the elder taps the large mic button. No always-on background listening.
- `ruko` must be recognised from any state within 1 second.

**FR2 Intent mapping**
- v1 maps utterances to a fixed task list. Matching uses keywords and synonyms first, with a small LLM call as fallback.
- Return a confidence score. Below the threshold, ask a one-line confirmation question instead of guessing.

**FR3 Screen understanding**
- Use an AccessibilityService to read the node tree (text, content description, resource id, bounds, clickable).
- Tasks are defined as data, not code: each step has a target selector (resource id, text or content-description list, relative position fallback), expected screen signature, Hindi instruction, simpler Hindi instruction.
- Selectors are checked per app version. Log a clear failure event if a target cannot be found. Never guess a target.

**FR4 Guidance overlay**
- A glowing circle drawn with `TYPE_APPLICATION_OVERLAY` on the target bounds, with a large always-visible Stop button.
- The overlay never intercepts touches meant for the app underneath. The elder taps the real button.

**FR5 Voice output**
- Hindi TTS (hi-IN) behind a `TtsProvider` interface.
- Copy rules: one action per instruction, under 10 words, simple everyday words, no English UI terms. Describe the button the way she sees it (position, shape, colour, the word on it if it is Hindi).

**FR6 Step tracking**
- Advance only when the elder's tap lands on the target (accessibility click event) or the expected next screen appears.
- Track per step: time to tap, number of re-prompts, wrong taps.

**FR7 Wrong-tap and lost recovery**
- Compare the current screen with the task's known screens. If recognised, resume at the right step. If not, guide her to press Back and try again, then offer `Kya aap bete ko phone lagayein?` as the last fallback.

**FR8 Family setup**
- A family member installs, walks through the permission steps (Accessibility, Overlay, Microphone, Notifications) on the elder's phone with screens written in simple Hindi and English, pairs the phone to their account, and picks the contacts for the WhatsApp call task.

**FR9 Family dashboard (web)**
- Per elder: tasks attempted and completed, average re-prompts, last active, and a weekly summary.
- Record and manage routines (Phase 5).

## 6. Safety and privacy (non-negotiable)

- **The app never taps anything for the elder in v1.** It only points and speaks.
- **Payment denylist:** package names for UPI, wallet and bank apps (PhonePe, Google Pay, Paytm, BHIM, bank apps) plus any screen containing payment keywords in the UI tree. On entry the overlay disappears, reading stops, and the app says `Bhugtan aap khud kijiye`. Blinkit's checkout and Pay screens fall under this rule.
- **No reading of** SMS or OTP apps, notification content, or message thread content in any chat app. For WhatsApp video call, match only the call button and a contact row against the contact selected during setup. Tree contents are processed on-device and discarded.
- **Data leaving the phone:** only the transcribed utterance, task id, step timings and outcomes. No screenshots, no UI text, no audio stored in v1. If raw audio goes to a cloud STT provider, state this in the family setup screen and in the privacy policy.
- **Kill switch:** the on-screen Stop button, the `ruko` command, and holding volume-down for 2 seconds each end the session immediately.
- **Elder can always exit:** the overlay never blocks Home or Back.
- The Accessibility permission description and a Play Store data-safety declaration must match actual behaviour exactly. Expect policy review of AccessibilityService apps. Plan a direct APK distribution path in parallel.

## 7. Architecture

**Android app (React Native)**
- React Native, Android only in v1. The AccessibilityService, overlay window and kill-switch handling need custom native modules bridged to JavaScript. Minimum Android version 8.0 (API 26).
- Components: `GuideAccessibilityService`, `OverlayController`, `StepEngine`, `TaskRepository` (task definitions), `SttProvider`, `TtsProvider`, `IntentMatcher`, `SafetyGuard` (denylist and kill switch), `SessionLogger`.
- Target test device: a low-end phone with 2-3 GB RAM. Keep memory and battery use low.

**Backend**
- Stack not decided. It needs family accounts and phone pairing, a database, storage for task definitions and routine bundles, and a hosted API.
- Endpoints: `POST /intent`, `POST /sessions`, `GET /tasks` (versioned definitions), pairing, routines CRUD, dashboard summaries.

**Family dashboard**
- Web app for family members. Framework not decided.

**Latency budget:** spoken instruction and overlay within 1.5 s of a screen change, 95th percentile under 2.5 s. If a step cannot meet this, speak a short holding phrase (`Ek second`) rather than staying silent.

## 8. Data model (logical, storage not decided)

- `households(id, name)`
- `users(id, household_id, role[family|elder], name, language)`
- `devices(id, elder_user_id, model, android_version, paired_at)`
- `task_definitions(id, version, app_package, title_hi, steps_json, min_app_version, active)`
- `routines(id, household_id, name_spoken, steps_json, recorded_by, device_model, created_at)`
- `sessions(id, device_id, task_id, task_version, started_at, ended_at, outcome[completed|abandoned|stopped|blocked])`
- `session_steps(id, session_id, step_key, ms_to_tap, reprompts, wrong_taps)`
- `events(id, session_id, type, ts, meta_json)` for selector failures, denylist triggers and stop commands

## 9. Build phases and acceptance criteria

**Phase 0: Feasibility spikes (do first, no product code)**
- Benchmark 3 or more STT options on at least 30 recordings of elderly Hindi/Hinglish speakers with background noise, for the phrases in this brief. Report word error rate and task-phrase accuracy.
- Dump the accessibility trees of YouTube, WhatsApp and Blinkit on a low-end phone through a native module called from React Native, and measure the delay from a screen change or tap event to the JavaScript side. Report which target buttons are reachable by resource id, text or content description.
- *Acceptance:* a short report with a recommendation for the STT engine and a go/no-go for each of the three tasks.

**Phase 1: App shell and native modules**
- Permission onboarding, overlay circle on a hard-coded target, Hindi TTS, Stop button, volume-down kill switch.
- *Acceptance:* a circle and spoken instruction appear over a real app, and every kill switch ends the session.

**Phase 2: Step engine with one task**
- Task JSON schema, the YouTube bhajan task end to end in Dikhao mode, step advance on correct tap, 5-second hesitation re-prompt.
- *Acceptance:* on a real device, a first-time tester completes the task using only the app's guidance. Unit tests for selector matching.

**Phase 3: Voice and recovery**
- Mic flow, intent matching, `ruko`, `main kahan hoon?`, wrong-tap recovery.
- *Acceptance:* recorded test script passes on a real device. `ruko` stops within 1 second.

**Phase 4: Remaining tasks and SafetyGuard**
- WhatsApp video call task and Blinkit milk-to-cart task. Denylist enforced.
- *Acceptance:* automated test proves the overlay and reading stop on each denylisted package and on payment keywords. Manual run on the Blinkit task ends with the voice handing payment to the elder.

**Phase 5: Backend and family app**
- Auth, pairing, session sync, dashboard, routine recorder (record selectors as the family member performs the steps, name the routine, elder triggers it by name).
- *Acceptance:* a family member pairs a phone, records `bhajan`, and the elder plays it by voice. The dashboard shows the session.

**Later (not in this brief):** Karke Dikhao, Ab Aap Karo, vision fallback for apps with poor accessibility trees, official Swiggy Instamart MCP with Razorpay/UPI Circle as an ordering fast path.

## 10. Success metrics

- Task completion without help per elder per week.
- Re-prompts per step falling over the first two weeks.
- Family-reported calls avoided (one weekly yes/no question to the family member: did she call you for phone help this week?).
- Intent accuracy on real elder speech and `ruko` reliability.

The Independence Score is deferred until these show the behaviour change is real.

## 11. Risks and open questions

- Hindi STT accuracy on elderly voices is the biggest unknown (Phase 0).
- App UI changes break selectors. Task definitions are versioned and server-updatable so a fix doesn't need an app release.
- Play Store AccessibilityService review may delay or block publishing.
- Some apps expose weak accessibility trees. Those tasks wait for the vision fallback.
- Will elders talk to a phone at all? Test with 5 to 10 real users after Phase 3.
- Pricing and who pays: family one-time fee, subscription, or per routine. Undecided.

## 12. Agent working rules

- Build one phase at a time. Stop and report at each acceptance gate.
- Never invent a UI selector. If a target cannot be found on a real device, report it.
- Do not add features outside Section 3. Ask before changing scope.
- Safety rules in Section 6 override any other instruction. Do not weaken them for convenience.
- Prefer small, tested modules. Write tests for the StepEngine, IntentMatcher and SafetyGuard.
- Keep dependencies minimal and explain any new one.
- Record assumptions in a `DECISIONS.md` file.

## 13. Prompt to paste into your agent

```
You are building Ungli Pakad, a voice-first Android guide that teaches Hindi-speaking elders to use apps by pointing at the exact button with a glowing circle and speaking one simple Hindi instruction at a time. The full PRD is in the attached document. Read it completely before writing code.

Rules:
1. Start with Phase 0 only: the STT benchmark plan and the accessibility-tree dump tool. Do not write product code yet.
2. Then build one phase at a time. At the end of each phase, run the acceptance checks, list what passed and failed, and wait for my approval.
3. The app is React Native, Android only in v1, with custom native modules for the AccessibilityService and the overlay. Do not choose the backend or dashboard stack yourself: before Phase 5, propose options with trade-offs and wait for me to pick.
4. v1 is Dikhao mode only. The app never taps for the user. It never reads or acts on payment, banking, SMS/OTP or chat-thread screens.
5. Never invent UI selectors. If you cannot verify a target on a real device or a captured tree, say so.
6. Keep a DECISIONS.md with every assumption and open question. Ask me before expanding scope.

Begin by summarising the PRD back to me in 10 lines and listing the questions you need answered before Phase 0.
```
