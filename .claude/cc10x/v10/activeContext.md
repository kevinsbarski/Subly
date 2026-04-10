# Active Context
<!-- CC10X: Do not rename headings. Used as Edit anchors. -->

## Current Focus
SubVocab design finalized (personal v1). Ready for planner.

## Recent Changes
- [2026-04-08] Design simplified to personal-only: removed Supabase/auth/backend, using expo-sqlite
- [2026-04-07] Brainstorm complete — design saved to docs/plans/2026-04-07-subtitlevocab-design.md

## Next Steps
1. [BRAINSTORM-DONE] Planner agent pending — design at docs/plans/2026-04-07-subtitlevocab-design.md
2. Planner to produce phased implementation plan

## Decisions
- [Project]: Subly — personal vocabulary learning app from subtitle screenshots
- [Scope]: Personal use only, one device. No auth, no backend, no web app in v1.
- [Platform]: Mobile only (Expo Dev Build). Web deferred to v2.
- [OCR]: ML Kit on-device — free, instant, image never leaves phone
- [DB]: expo-sqlite on-device — no server, no cost, works offline
- [AI]: GPT-5.4 Nano called directly from app (.env key, never published)
- [No word_cache needed]: UNIQUE on words.word handles dedup naturally
- [No DB indexes needed]: personal DB has hundreds of rows, not millions
- [Quiz]: flashcard + multiple choice in v1
- [Language]: English subtitles → Hebrew translations
- [Cost]: ~$0.08/month (GPT only)
- [Upgrade path]: swap expo-sqlite → Supabase when going public. App logic unchanged.

## Learnings
- User watches anime/series with English subtitles, wants passive vocab capture without interrupting viewing
- Personal-only removes 80% of complexity: no auth, no backend, no RLS, no word_cache, no indexes
- Free dictionary APIs fail for slang — "ghost", "sick", "salty" return wrong meaning. GPT needed for context.
- Hebrew tokens cost ~4x more than English — but small portion of output so impact is minimal
- expo-sqlite replaces Supabase entirely for personal use. Same schema, swap later when going public.
- $1/month is too cheap for a public app — $2.99 with 10% freemium conversion is the sweet spot

## References
- Plan: N/A
- Design: `docs/plans/2026-04-07-subtitlevocab-design.md`

## Blockers
- [None]

## Session Settings
# AUTO_PROCEED: false

## Last Updated
2026-04-07
