# Lessons

## Legibility is non-negotiable — humans must read every glyph
- **Date:** 2026-06-17
- **Trigger:** Panel id labels rendered as `text-zinc-400` (light gray) on a white surface — ghosted, unreadable. User: "it doesn't look clean all text must be legible we're humans."
- **Rule:** Never ship text below ~7:1 contrast against its background. This applies to *all* UI text (panel ids, element text, control labels, hints), not only the drafting mode the spec calls out. Default label text to `zinc-700`/`zinc-200` or darker/lighter as needed; reserve faint styling for purely decorative, non-informational marks.
- **Also:** wide letter-spacing (`tracking-[0.4em]`) + tiny size (`text-[10px]`) compounds illegibility — keep informational text ≥11px with modest tracking.
- **Prevention:** when styling any text element, sanity-check contrast at rest (not just on hover) and on small panels where labels may be clipped.
