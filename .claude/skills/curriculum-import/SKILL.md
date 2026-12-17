---
name: curriculum-import
description: Convert a SUFFA module-distribution document (PDF, sheet or table from the academic team) into curriculum CSV/seed data with Arabic and Malayalam titles. Use when the academic team sends a new or revised subject syllabus.
---

# Curriculum import

The academic team publishes "Module Distribution" PDFs (kept privately outside this public repository; the extracted tables are in `docs/academics/`). Each row = one module: number, reference (hadith range / surah number / bab), Arabic title, Malayalam title.

## Important
- **Do not invent, translate, or correct** Arabic or Malayalam titles. Copy exactly. If text is unclear, write `TODO(academic): unclear` and list it in the PR for the academic team to fix.
- Text extracted from these PDFs can be **garbled**: some files contain hidden leftover text layers from other subjects, and Malayalam conjuncts may split. Always compare with the rendered page (convert the page to an image and look at it) — trust what is visible.
- Prefer asking the academic team for the **source sheet** over parsing PDFs.

## Steps
1. Render each PDF page to an image (`pdftoppm -r 100 -png file.pdf out`) and read the visible table.
2. Fill `docs/academics/data/<program>-<year>-<subject>.csv` with columns:
   `module_no,kind,reference_type,reference_value,title_ar,title_ml,title_en`
   - `kind`: `teaching` | `revision` | `special`
   - `reference_type`: `hadith` | `surah` | `bab` | empty
   - `title_en`: leave empty unless the academic team provided it.
3. Update the matching human-readable page in `docs/academics/` (table) so non-developers can review.
4. Validate: module numbers continuous, counts match the header (e.g. "Modules: 28 | Revision: 02" → 30 rows), every row has `title_ar` and `title_ml`.
5. Name the file as the subject's `lessonsFile` in `packages/db/src/seed/courses.ts`. `pnpm db:seed` reads it and stops with the file and row if a check fails (`packages/db/src/seed/curriculum.ts`). Then open the course page to check rendering (RTL Arabic, Malayalam font).
6. PR label `academic-content`; request review from the academic coordinator.
