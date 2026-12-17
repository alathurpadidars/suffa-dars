# Academics data

Human-readable curriculum pages and machine-readable CSVs, built from the academic team's module distribution PDFs. The PDFs are kept privately outside this public repository; ask the project lead for them.

> ⚠️ Transcribed from PDF page images on 11 Dec 2026. **The academic team must verify** before seeding production. Use the `curriculum-import` skill for new subjects.

## Course structure (from `COURSE STRUCTURE pdf.pdf`)

### للرجال — Men · 1 year

**1 Ramadan 1448 → 20 Sha'ban 1449** (≈ 8 Feb 2027 → 17 Jan 2028) · Class 20–30 minutes

| # | Subject | Day | Per month | Total | Special | Year total |
|---|---|---|---|---|---|---|
| 1 | علم الفقه — Fiqh | Mon 🟡 | 3 | 30 | | |
| 2 | علم التصوّف — Tasawwuf | Wed 🟡 | 3 | 30 | 10 | **100 classes** |
| 3 | تحسين القراءة — Tahseen al-Qira'ah | Sat 🟡 | 3 | 30 | | |

### للنساء — Women · 2 years

**1 Ramadan 1448 → 20 Sha'ban 1450** (≈ 8 Feb 2027 → 5 Jan 2029) · Class 20–30 minutes

**Year 1 (ഒന്നാം വർഷം)** — same as men: Fiqh, Tasawwuf, Tahseen al-Qira'ah (3 × 30 + 10 special = 100 classes)

**Year 2 (രണ്ടാം വർഷം)**

| # | Subject | Day | Per month | Total | Special | Year total |
|---|---|---|---|---|---|---|
| 1 | السور المختارات — Selected Surahs | Mon 🟡 | 3 | 30 | | |
| 2 | الأحاديث المختارات — Selected Hadiths | Wed 🟡 | 3 | 30 | 10 | **100 classes** |
| 3 | مسائل النساء — Masa'il al-Nisa | Sat 🟡 | 3 | 30 | | |

🟡 The DAY column is empty on the printed PDF; Mon/Wed/Sat come from a hidden text layer ([C3](../00-open-questions.md#c-academics-and-curriculum-from-your-pdfs)). "Per month = 3" and "Special = 10" meanings are assumptions ([C1](../00-open-questions.md#c-academics-and-curriculum-from-your-pdfs), [C2](../00-open-questions.md#c-academics-and-curriculum-from-your-pdfs)).

## Module distributions

| Year · Subject | Kitab | Page | CSV |
|---|---|---|---|
| Y1 · 01 Fiqh | كتاب المتفرد | [fiqh-kitab-al-mutafarrid.md](fiqh-kitab-al-mutafarrid.md) | [csv](data/year1-fiqh-al-mutafarrid.csv) |
| Y1 · 02 Tasawwuf | الأربعون النووية | [tasawwuf-arbaeen-nawawi.md](tasawwuf-arbaeen-nawawi.md) | [csv](data/year1-tasawwuf-arbaeen-nawawi.csv) |
| Y1 · 03 Tahseen al-Qira'ah | سورة الفاتحة وقصار السور | [tahseen-al-qiraah.md](tahseen-al-qiraah.md) | [csv](data/year1-tahseen-al-qiraah.csv) |
| Women Y2 · Selected Surahs | — | *pending from academic team* ([C4](../00-open-questions.md#c-academics-and-curriculum-from-your-pdfs)) | — |
| Women Y2 · Selected Hadiths | — | *pending* | — |
| Women Y2 · Masa'il al-Nisa | — | *pending* | — |

## CSV format

`module_no,kind,reference_type,reference_value,title_ar,title_ml,title_en`

- `kind`: `teaching` · `revision` · `special`
- `reference_type`: `hadith` · `surah` · `bab`
- UTF-8, comma-separated, quoted when a field contains a comma.

## Issues found in the source PDFs

1. **Hidden text layers:** the Fiqh and Tahseen PDFs contain invisible leftover text from the Arba'in file, so copying text out of them gives mixed, garbled results. Please share the source files (Illustrator / Sheets / Word).
2. **Malayalam text extraction** from all PDFs splits conjunct letters; only the visible page is reliable.
3. **DAY column** blank on the course structure page.
4. **Duration:** Fiqh says 20–30 min; Tasawwuf and Tahseen say 20 min.
5. Fiqh's revision block is titled *الدروس التكميلية*; the others *المراجعة*.
