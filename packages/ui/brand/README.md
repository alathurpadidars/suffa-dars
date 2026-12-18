# Logo: every size, in one place

The SUFFA logo in every size the apps need. Everything here is **made by a command** from one source file, so a new logo is swapped in one step (decision log D-17, issue #26).

Source: [`design/brand/demo-logo/Logo.svg`](../../../design/brand/demo-logo/Logo.svg), the project lead's demo logo (the mark on a blue square, no "SUFFA" words).

| File            | Size        | Used for                                                                |
| --------------- | ----------- | ----------------------------------------------------------------------- |
| `logo.svg`      | any         | Website header, super admin, app download section. Sharp at every size  |
| `logo-48.png`   | 48 × 48     | Favicon                                                                 |
| `logo-96.png`   | 96 × 96     | Email header (shown at 48 px; email apps don't show SVG)                |
| `logo-180.png`  | 180 × 180   | iPhone home screen icon (also copied to `apps/web/app/apple-icon.png`)  |
| `logo-192.png`  | 192 × 192   | Browser tab icon (also copied to `apps/web/app/icon.png`)               |
| `logo-256.png`  | 256 × 256   | Razorpay checkout (Razorpay asks for a square image of at least 256 px) |
| `logo-512.png`  | 512 × 512   | Android app icon and the Google Play listing                            |
| `logo-1024.png` | 1024 × 1024 | App icon source for the Flutter launcher-icon tool                      |

Use them from code as `@suffa/ui/brand/<file>`, for example `import logo from '@suffa/ui/brand/logo.svg'`. Never copy a logo file into an app: import it from here.

## Replace the logo

1. Put the new logo, as a square SVG, at `design/brand/demo-logo/Logo.svg` (keep the file name).
2. Run `pnpm brand:logo`. It remakes every file in this folder and the two website icons in `apps/web/app/`.
3. Open the website and check the header, the admin sidebar and the browser tab. Commit the changed files.

The script is [`packages/ui/scripts/logo-sizes.mts`](../scripts/logo-sizes.mts). To add a size, add it to the list there, run the command, and add a row to the table above.

TODO(lead): the final logo and brand guide (decision log D-17). The "SUFFA / ONLINE DARS" words beside the mark are text in the page (`apps/web/components/wordmark.tsx`), not part of the image.
