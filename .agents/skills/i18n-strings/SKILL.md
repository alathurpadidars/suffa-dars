---
name: i18n-strings
description: Add or change user-facing text in SUFFA in Malayalam, English and Arabic with correct RTL handling. Use whenever UI text is added or changed in web or mobile.
---

# UI strings (Malayalam / English / Arabic)

UI languages: **Malayalam (ml)** and **English (en)**; **Arabic (ar)** for kitab/academic labels and RTL content. See `docs/11-ui-ux.md`.

## Steps
1. Never hard-code UI text. Add a key to `packages/i18n/messages/en/<module>.json` and `messages/ml/<module>.json` (and `messages/ar/<module>.json` if shown in Arabic). There is **one file per module per language**, so developers working on different modules never edit the same file. Keys: `<module>.<screen>.<element>`, e.g. `learning.player.audioOnly`.
2. **Malayalam text:** if you are not sure of the wording, put the English text in the `ml` file and add the key to `packages/i18n/NEEDS_TRANSLATION.md` for a Malayalam reviewer. Do not machine-translate religious terms (e.g. നിസ്കാരം, വുളൂഅ്, സകാത്ത്) — use the academic team's glossary in `docs/glossary.md`.
3. Use ICU message format for plurals and variables: `"{count, plural, one {# lesson} other {# lessons}}"`.
4. Flutter: mirror keys in `apps/mobile/lib/l10n/app_<locale>.arb` (generated from the same JSON when the script exists).
5. **RTL:** wrap Arabic content in an element with `dir="rtl" lang="ar"`; use logical CSS (`ms-*`, `me-*`, `ps-*`, `text-start`) instead of left/right. Mixed Arabic + Malayalam lines need `dir="auto"` or explicit spans.
6. Fonts: Malayalam → Anek Malayalam; Arabic → Noto Naskh Arabic; Quran text → the approved Uthmani font only.
7. Check the screen in ml, en, and with Arabic content, on a narrow phone width and with large-text mode on.
