# Human Reference Survey: Visual version (v2)

An interactive version of the Google Form "Human Reference Survey: Vague Scalar Words".

## What changed from v1
- **4 pages, one per form section:** Consent · Making things bigger (Q2–Q5) · Making things smaller (Q6–Q9) · About you (Q10–Q13).
- **Radio buttons for the vague-word rows:** each row (e.g. "Make it larger") takes exactly ONE range.
- **Only the form's questions:** Q1 consent, Q2–Q9 range questions (Q2 includes the attention row "choose only 103–105"), Q10 act-or-ask, Q11 English level (missing in v1), Q12 background, Q13 optional comments. The extra review step and side notes were removed.
- **Different, to-scale picture for each question type** (one small "Now: 100" picture per question, and one under each option):
  - Rectangle: a box whose width is the new width; dashed outline = today's 100 px.
  - Batch: squares in rows of 10 (each = 10 items for increases, 5 for decreases); today's 100 shaded dark, removed items shown as empty squares.
  - Sensor: tick marks = samples in the same short time window; more ticks = higher rate.
  - Robot: how far the robot moves in 1 second; grey mark = today's distance.
  Increases are drawn on a 0–500 scale, decreases on a 0–100 scale.
- **Shuffling like the form:** question order is shuffled within pages 2 and 3, and row order within each question. The order each person saw is saved in `displayOrder`.

## Files
- `index.html` — the survey (one self-contained file).
- `Code.gs` — Google Apps Script that writes each response to a Google Sheet.

## Setup
1. Create a Google Sheet. Open **Extensions → Apps Script**, replace the code with `Code.gs`, and save.
2. **Deploy → New deployment → Web app.** Execute as: *Me*. Who has access: *Anyone*. Copy the URL ending in `/exec`.
3. In `index.html`, paste that URL into `const SCRIPT_URL = '';` near the top of the script.
4. Host `index.html` (for example GitHub Pages: upload it to a repository and enable **Settings → Pages**).
5. Submit one test response and check that a row appears in the `Responses` tab before sharing the link.

With `SCRIPT_URL` left blank the page runs in test mode: nothing is sent, and the answers are printed to the browser console.

## Sheet columns
`q2_0 … q9_2` = the chosen range for each row (`_0` slightly, `_1` plain, `_2` much), Q2–Q5 increases, Q6–Q9 decreases.
`attentionAnswer` / `attentionPassed` = the Q2 check row (passed when the answer is `103–105`).

## Notes
- Radio buttons collect each person's **single best range**, while the Google Form's checkbox grids collect **every acceptable range**. Do not pool the two sets of responses as if they were the same measure.
- The endpoint does not authenticate respondents; anyone with the link can submit. Do not share the destination Sheet's edit access.
