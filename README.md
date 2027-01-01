# ArchiTinker

ArchiTinker is a suite for formative software architecture practice. Drivers Ed includes 16 approved classification questions with answer-specific feedback.

## Local development

Use Node **26.15.1** and pnpm **10.34.10**. With nvm, run the following from the repository root.

```sh
nvm install
nvm use
npm install --global pnpm@10.34.10
pnpm install --frozen-lockfile
pnpm dev
```

Open [the learner shell](http://localhost:5173/) and follow the Drivers Ed link. A [direct development link](http://localhost:5173/#/activities/drivers-ed) also works.

VS Code Dev Containers builds the pinned container and installs dependencies using the lockfile. Run `pnpm dev --host 0.0.0.0` inside it and open forwarded port 5173.

Native dependencies differ between macOS and the Linux devcontainer. When
switching environments in the same checkout, run `pnpm install --frozen-lockfile`
in the environment where you will run Vite. If Vite reports a missing Rolldown
native binding, use the pinned Node version (`nvm use`) and reinstall with
`CI=true pnpm install --frozen-lockfile` to recreate the dependency directory.
Keep `pnpm-lock.yaml`; dependency versions do not need to change for this repair.

## Checks

```sh
pnpm exec playwright install chromium
pnpm check
```

The development container includes Chromium’s system libraries. On a fresh Linux host, run `pnpm exec playwright install --with-deps chromium` to install the browser and its system libraries together.

`pnpm check` runs formatting, lint, TypeScript checking, architecture conformance, Drivers Ed content validation, automated tests, a production build, and Chromium navigation smoke tests in desktop and mobile emulation. Run `pnpm check:architecture` for the import boundaries and platform-neutral domain type check, `pnpm test` for the Node tests, or `pnpm format` to apply formatting.

For PDD Kit and LemmaScript, follow the [formal verification setup](docs/formal-verification-setup.md). `pnpm proof:setup` installs the pinned tools, `pnpm proof:spec` checks the outcome contract's examples and rejects false claims, and `pnpm proof:check` proves the classification-outcome function used by the activity. The [verification assessment](docs/verification.md) records coverage, assumptions, and remaining targets. Proof checks currently run separately from application CI.

## Drivers Ed content

Run `pnpm dev`, open Drivers Ed, choose your practice mode and length, and select **Start**. Each practice run shuffles the bank once and presents each question once. Swipe or use the arrows or answer buttons to classify a statement. From feedback, choose **Next** to advance or **Stop session** to see the summary. The summary offers more practice if questions remain. The default development server and learner build both use the approved bank. Run `pnpm dev --mode drivers-ed-preview` for the two synthetic questions used in interaction tests.

The top toolbar returns to ArchiTinker and opens app settings. The bottom icons
open the quality guide, progress details, and help. Toolbars and card frames stay
in view on mobile and desktop; long content scrolls inside the card or dialog.
Dialog close buttons stay in the top-right corner. After answering, use **View
statement** and **View answer**, or drag horizontally, to review either card face
without submitting again. Incorrect answers mark accepted categories green and
the selected incorrect category orange, with the accepted categories also named
in feedback. On long statements, vertical touch gestures scroll the text; use the
buttons for Business or Technical constraints. Arrow keys remain available.

Sessions and committed answers save in IndexedDB on this browser. Reload restores
the saved question, feedback, or summary, including contextual stages and session
extensions. Progress is device-local; wait for a completed save before closing
the page. The **?** help button opens answer guidance, the current adaptive
question’s selection reason, and saved-progress information. Reset is available
there from session selection and summaries. Failed saves show a warning and
retry action on the practice screen; practice remains available.

For offline practice, run `pnpm build` and `pnpm --filter @architinker/learner preview`.
Open **App & offline settings** on home or session selection and wait for
offline practice to be ready, then disconnect and reload. The Vite development server does not
register a service worker. New app versions wait while a session is active;
**Update app** appears on home or after stopping/finishing and saving a session.
See the [M3 review guide](docs/m3-review.md) for the demo and limitations.

The preview uses provisional swipe thresholds. A swipe needs at least 48 CSS pixels of travel along its primary axis, which must be at least 1.5 times the travel along the other axis.

Run `pnpm content:validate` to validate the default YAML bank. The [content authoring notes](content/drivers-ed/README.md) show how to build a bundle, export JSON Schema, and reproduce a validation failure.

## Instructor pilot feedback

Set `DRIVERS_ED_REPORT_FORM` on `pnpm dev` or `pnpm build` for the instructor pilot. Use a Google Forms prefilled responder link with `PILOT_QUESTION_REFERENCE` in the **Question wording and reference** paragraph field. Drivers Ed fills that field with the prompt, any context shown with that stage, and the question ID, revision, stage, bank version, and accepted classification. The feedback card shows **Report a classification issue** when the setting is present. Review responses in the form’s private linked spreadsheet.

The [GitHub Pages workflow](.github/workflows/pages.yml) sets this variable on
its build step using the pilot form's prefilled responder link. No GitHub secret,
repository variable, or app URL parameter is needed. To change the form, replace
that link and rebuild. Reporting is available to everyone using that build.
Installed apps receive it after accepting the app update; saved sessions retain
their original questions, so choose another session to use the new links.

## Static build

Run `pnpm build` to write `apps/learner/dist/`. A static host can serve that directory at its root or below a path prefix with a trailing slash. Relative assets and the `#/activities/drivers-ed` route work without server rewrites. For a local production preview, run `pnpm --filter @architinker/learner preview`. The GitHub Pages workflow builds and deploys this directory on pushes to `main` or manual runs. The learner has no backend requirement.

### Home-screen icons

Edit `apps/learner/public/icon.svg` to change the app artwork. Every build uses
the Vite PWA assets generator's `minimal-2023` preset to generate 192×192 and
512×512 PNG icons, a separate 512×512 maskable icon for Android, and a
180×180 Apple touch icon. The preset also generates browser favicons. All icon
variants override the preset's padding to zero so the artwork fills the image
without an added border. Android launchers apply their own mask and may crop
the outer artwork. Apple and maskable icons retain an opaque white background
behind any transparent parts of the source SVG.

The build injects the manifest icons and HTML icon links and includes the generated
assets in the offline cache. PNGs are build output; do not maintain or commit them
separately. Publishing the full `apps/learner/dist/` directory includes everything
needed, with no additional generation step on the host.

On an HTTPS site, install from Chrome's menu on Android or use Safari's
**Share → Add to Home Screen** on iPhone/iPad. Existing installations may need
removal and re-adding to refresh a cached icon. Automated checks cover the served
icons, including offline use and hosting below a path prefix; check the final
home-screen appearance on physical Android and iOS devices after deployment.

## Project plans

The authoritative plans are the [suite plan](docs/plans/ARCHITINKER-PLAN.md) and the [Drivers Ed plan](docs/plans/DRIVERS-ED-PLAN.md). See [milestone status](docs/milestones.md) and [architecture decisions](docs/adr/).

See the [contributor workflow](docs/contributing.md) for test-driven changes, architecture review, project hooks, and stacked pull requests.
