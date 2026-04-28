# Squad Decisions

## Active Decisions

- 2026-04-28: Use the provided workshop brand palette as the shared color source for both the static guide and kickoff deck. The palette is represented through CSS variables in `site/styles.css` and `presentation/theme.css`, with deck agenda rows mapping to approved tones in `presentation/index.html`.
- 2026-04-28: Treat bright brand colors as structural accents, not default body text colors. For deck agenda rows, keep bright tones on borders, outlines, gradients, and tint fills while rendering time-label text with `--deck-ink` for accessible contrast on light surfaces.
- 2026-04-28: Reserve red (`#e04232`) for alerts and avoid using it as a dominant surface or background in the current guide and deck.

## Governance

- All meaningful changes require team consensus
- Document architectural decisions here
- Keep history focused on work, decisions focused on direction
