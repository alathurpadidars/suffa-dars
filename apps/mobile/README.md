# SUFFA mobile app

Owner: Ramshad (lane 5). Backup/review partner: Atheeq.

Android and iOS share one Flutter project. The application ID is
`in.alathurpadidars.suffa`. Use the FVM version in `.fvmrc`.

Run from this folder:

```sh
fvm install
fvm flutter pub get
fvm flutter run
fvm flutter analyze
fvm flutter test
```

The foundation is a localized navigation shell using the V12 design tokens, Riverpod
and go_router. The feature pages are placeholders until their issues are implemented.
The system controls light and dark mode. The default language is Malayalam.
Font assets are bundled with their SIL Open Font License files.
Mobile strings mirror `packages/i18n/messages/{en,ml}/mobile.json`.

On macOS, `fvm flutter build ios --no-codesign` checks iPhone compatibility.
Signing and store release are handled separately (D-26).
