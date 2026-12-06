# FloHealth Buddy (Health Flo Desktop v2): developer package

Standalone front-end for FloHealth Buddy. It is a React app with no build step. Everything it needs, including the 3D anatomy model, is in this folder, so it runs without an internet connection.

This package is FloHealth Buddy only.  It contains no FloBrain Portal application code.

## Quick start

The app compiles its `.jsx` files in the browser, so it must be served over http. Opening `index.html` by double-click will not work.

From this folder:

    python3 -m http.server 8000
    # or, with Node.js
    npx serve -l 8000

Open http://localhost:8000/. Pick a user type (Wellness, Coach or Athlete) and press Continue. The choice is remembered. Use "Change role" at the bottom of the left menu to switch.

Requirements: a modern browser with WebGL (Chrome, Edge, Firefox, Safari) and Python 3 or Node.js. No `npm install` is needed.

## What is in this version

- **Three user types.** Wellness (personal health, "Claudia"), Coach ("Coach Jordan") and Athlete ("Kai Thompson").
- **Left menu per user type.**
  - Wellness: Home, Calendar, Anatomy View, Records
  - Coach: Dashboard, Athletes, Calendar, Athlete Insights, Anatomy View, Field & Scoresheet (a team selector sits above the menu; teams include Football, Baseball, Basketball and Endurance)
  - Athlete: My Dashboard, Daily Check-in, My Progress, My Team, Health Records, Anatomy View, Calendar
- **Anatomy View.** Rotatable 3D muscle model. Tap a muscle to mark it sore (1 to 10), pick a date, and coaches can switch between athletes.
- **Athlete portal and Coach views.** Check-ins, nutrition, progress, team schedule, athlete cards, training notes, Endurance tracking (FTP, intervals, zones), field/court play recording and scoresheet, Athlete Insights.
- **Health AI / Coach AI** floating assistant, medications, appointments, records, community events.
- The existing design system (teal palette, Inter font) is unchanged.

## Which source this was built from

| Item | Detail |
| --- | --- |
| Selected source | `FloHealth Buddy - Desktop v2.html` + `athlete-portal.jsx` + `anatomy-view.jsx` from the project |
| Why | It is the only version with all three user types, the Anatomy View menu, the Athlete portal and Endurance. |
| Same code, other packaging | `Health Flo - Desktop (standalone).html` bundles the identical scripts for offline use. `FloHealth Buddy - Desktop v2 standalone-src.html` is a byte-identical copy of the selected HTML. |
| Older, not used | `standalone-src.html` (no Anatomy View, no Athlete portal, one Endurance mention), `FloHealth Buddy Mobile MVP 7.9` and `FloHealth Mobile MVP7.2` (mobile phone-frame apps, no Anatomy View or Athlete portal), `FloHealth Buddy.final.7.1` (a FloBrain Workspace build), and the Health Monitor dashboard inside the FloBrain Portal (`health.jsx`). |

## Folder structure

    index.html                  entry point; loads vendor libraries, then the three app files
    css/
      health-buddy.css          all app styles (design tokens, layout, components)
      fonts.css                 local Inter @font-face rules
    js/
      health-buddy.jsx          app shell: role picker, sidebar, Wellness and Coach screens, Health AI,
                                shared data and components, root render
      athlete-portal.jsx        Athlete portal screens, check-ins, Endurance data, device entries
      anatomy-view.jsx          Anatomy View (three.js scene, sore-area tracking)
    vendor/                     react 18.3.1, react-dom 18.3.1, @babel/standalone 7.29.0,
                                three 0.147.0 (+ OrbitControls, GLTFLoader), licenses/
    assets/
      flobrain-hand.png         app logo (sidebar and role picker)
      fonts/                    Inter variable font, woff2 subsets
      models/                   muscles.glb (3D model) and MODEL-LICENSE.md

## Development notes

- **Script order matters.** `index.html` loads `athlete-portal.jsx` and `anatomy-view.jsx` first, then `health-buddy.jsx`. The files share components through globals (`window`), and `health-buddy.jsx` renders `<App/>` at the end.
- **No build step.** Edit a file and reload. Babel compiles in the browser, so the console shows a warning about precompiling. That is expected in development.
- **Production.** Precompile the JSX (Vite, esbuild or Babel CLI), switch to the React production builds, and serve the 3D model with long-lived caching.
- **Roles.** Role state is read and written in `health-buddy.jsx` (search for `flo_desktop_role`). Each user type is a mode of the same shell: `personal` (Wellness), `athletic` (Coach) and `athlete` (Athlete, with an athlete id, default Kai Thompson). `applyRole()` sets the mode and the first tab.
- **Data.** Sample data lives at the top of each file as constants (athletes `C_ATH`, schedules, goal sets, `PERF`, `FOOD_DB`, `REPLIES`). Replace these with API calls when a backend exists.
- **3D model.** `anatomy-view.jsx` loads `assets/models/muscles.glb` and falls back to a simplified procedural body if it cannot load. Region names in the model are matched by name in the code, so keep them if you replace the model.
- **Edits made to the original source.** Only mechanical changes: the inline `<style>` and main inline script were moved verbatim into `css/health-buddy.css` and `js/health-buddy.jsx`; CDN script tags now point to `vendor/`; the Google Fonts link was replaced by `css/fonts.css`; and the model URL in `anatomy-view.jsx` now points to `assets/models/muscles.glb` instead of jsDelivr. Rendered screens were compared against the original and are pixel-identical, except where the original generates random sample numbers.

## What is still mocked or incomplete

This is a front-end prototype. There is no backend.

| Area | Current behaviour | Needed for production |
| --- | --- | --- |
| Authentication | None. The role picker is the only gate, anyone can pick any role. The user names (Claudia, Coach Jordan, Kai Thompson) are hard-coded. | Real sign-in, roles and permissions, per-user data scoping |
| Data storage | In-memory sample data plus browser `localStorage` (keys below). Nothing is shared between users or devices. | Database and API for athletes, teams, check-ins, plays, notes, appointments, medications |
| Health AI / Coach AI | Keyword-matched canned replies (`REPLIES`, `getReply`) after a fake typing delay. No model call. | LLM or clinical-assistant API, safety review, conversation storage |
| Athlete Insights | Built from locally logged plays plus a static insight library (`INSIGHT_LIB`) after a fake 550 ms delay. | Real analytics service |
| Food search | Looks up a small built-in `FOOD_DB`, with a generic fallback entry, after a fake delay. | Nutrition database API |
| Wearable "Connect" | Toggles a connected state after a fake delay and saves it locally. No device or vendor integration. | OAuth and sync with wearable vendors |
| Records upload | The Upload dialog closes without storing the file. | File storage, virus scanning, retention policy |
| Coach dashboard scores | Readiness scores are random numbers generated on each load (`Math.random`, around line 2288 of `health-buddy.jsx`). | Calculated values from real check-ins |
| Progress "targets" | Some Athlete progress figures are sample data until a coach logs results (the screen says so). | Coach-entered test results |
| Notifications, reminders, calendar sync, email and SMS | Not implemented. | Notification service and calendar integrations |
| Compliance | No audit log, consent flow or encryption. Treat all health data as requiring privacy review before real use. | Privacy and compliance work (for example HIPAA or GDPR, as applicable) |

`localStorage` keys used: `flo_desktop_role`, `flo_desktop_athlete` (selected role and athlete), `flo_checkins_v1` (check-ins), `flo_plays_*` (recorded plays), `flo_anat_me` (sore areas), `flo_dev_conn` (connected devices), `flo_mot_*` (motivation).

## Known issues

- React logs one development warning, "Encountered two children with the same key", from the `AthleteTeam` component (Athlete > My Team). It also occurs in the original source and does not break the screen. Fix by making the list keys unique.
- The logo file keeps its original name, `flobrain-hand.png`, because the source references it. It is only the shared hand logo image.

## Licenses

- React, ReactDOM, @babel/standalone and three.js: MIT (see `vendor/licenses/`).
- Inter font: SIL Open Font License 1.1.
- **3D muscle model (`assets/models/muscles.glb`): CC BY-SA 4.0.** It is adapted from Z-Anatomy and BodyParts3D. Redistribution is permitted if the credits, licence link and modification notice are kept (see `assets/models/MODEL-LICENSE.md`), and adaptations of the model must be shared under the same licence. The app already shows the credit line under the model. Keep it. The licence applies to the model, not to the app code.
- App source code: your own project licence. None was specified in the source.

## How this package was tested

Tested from a freshly extracted copy of the zip, served locally with all outside network access blocked.

- All three user types: picker, continue, Change role, and role restored after reload.
- Every left-menu item for each user type opens and highlights.
- Anatomy View for each user type: the 3D model loads from `assets/models/muscles.glb`, with no fallback to the simplified body.
- Coach: team selector (Endurance team, Riley Cooper's profile and training notes), Field & Scoresheet pop-up, athlete selector in Anatomy View.
- Athlete: Daily Check-in controls.
- Network: no external requests, no HTTP errors, every asset and vendor file served from the package.
- Parity: 21 screens compared against the original source, 20 pixel-identical, 1 differing only in random sample numbers.
