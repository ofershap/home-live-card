# Visual regression playbook

Use the bundled card, not a recreation or a still mock-up. The browser demo supplies synthetic Home Assistant states, dates, playback and local service-call simulations. It does not sign in to any Home Assistant instance.

## Run

From the repository root (Node 22, Python 3, Chromium or Chrome):

```sh
npm run build
node --check dist/home-live-card.js
npm install --no-save --package-lock=false playwright@1.66.0
CHROME_BIN=/usr/bin/google-chrome node qa/browser.cjs
```

Set `EVIDENCE_DIR` to keep screenshots in a specific directory. `PLAYWRIGHT_MODULE` can point to an existing Playwright install. The local server listens only on loopback; test pages block outgoing third-party network requests. The app's installed behavior follows its existing optional font and backdrop settings.

## What to check before release

| Lens | Check on the actual card |
| --- | --- |
| Hebrew & mixed text | `auto` with `he-IL` or legacy `iw_IL`, explicit `he`, unsupported locale fallback, then switch to English without changing a device. Labels are Hebrew, technical IDs are unchanged, and a range, negative wattage, percentage and mixed room name read in the expected order. |
| Mobile & desktop | Inspect overview, room, energy and security at 1440×960 and 390×844/650/600. At the bottom, inspect both sensor rows. Hit-test their centers and click both. Ensure navigation cannot cover them and contrast is still readable. |
| Function and safety | Enter and leave a room, open details, dim a simulated light, then open the simulated alarm keypad, type and delete one digit, and cancel. Verify the native keypad order and that cancellation sends no alarm call. |
| Regression | Check English and German are LTR, all five palettes open the overview and a room, and two cards with independent locales stay independent. Toggle direction while the same entity state is loaded. |
| Editor | Verify labels and language switch, add a room, and confirm technical values stay readable. Browser demo exercises fallback form; test the native `ha-form` picker and save in a disposable HA dashboard before claiming Home Assistant integration. |
| Publication | Review real screenshots, regenerate `dist`, confirm attribution and clean diff, and scan screenshots/configs for personal data. Confirm the installed file by its hash and check rollback on the test dashboard. |

Check at normal zoom and at a legible image size. Report specific defects and what was rechecked, rather than assigning a score to an untested surface. Full HA host acceptance and Safari/iOS are separate gates; a green Chromium fixture test does not establish either. Avoid live locks, cameras, alarms, covers and other device controls in a home acceptance smoke test. Do not share any screenshot from a real home.
