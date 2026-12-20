# Development - Sunnah Caption

Sunnah Caption is a Tauri + Svelte 5 desktop app (Rust + TypeScript + Python sidecars).

## Stack

- Frontend: Svelte 5, TypeScript, Tailwind CSS v4
- Desktop: Tauri 2, Rust
- AI/media sidecars: Python, FFmpeg/ffprobe, yt-dlp

## Setup

```bash
git clone https://github.com/hot-hilux21/SunnahCaption.git
cd SunnahCaption
npm install
```

Add `ffmpeg`, `ffprobe`, and `yt-dlp` to `src-tauri/binaries/` (see `src-tauri/binaries/README.md`).

Optional Python env (AI features):

```bash
cd src-tauri/python
python -m venv venv
# Windows: venv\Scripts\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```

## Commands

- `npm run tauri dev` - run desktop app
- `npm run dev` - frontend only
- `npm run check` - Svelte/TS checks
- `npm run lint` - lint/format checks
- `npm run test:unit` - unit tests
- `npm run tauri build` - production build

## Notes

- Use Svelte 5 runes (`$state`, `$derived`, `$effect`); avoid writable stores.
- Keep diff small; reuse existing patterns.
- Preserve upstream QuranCaption license/attribution requirements.
