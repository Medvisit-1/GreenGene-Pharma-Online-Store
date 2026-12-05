# Claude skills (project copy)

These skills are committed here so Claude Code cloud / phone sessions can use them.
The same set lives in the greengene-stock, hearth and mailhub repos.

- Paths inside a skill (`references/...`, `scripts/...`, `assets/...`) are relative to that skill's folder.
- Laptop-only paths such as `C:\Users\adham\...` or `G:\My Drive\...` do not exist in cloud sessions;
  use the Google Drive connector for Drive files instead.
- No keys, passwords or personal contact details belong in these files. Secrets stay in
  Cloudflare / Railway / GitHub secrets.
- Nothing here is part of the app build or deploy (it sits outside `public/` and `dist/`).
