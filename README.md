# Sunnah Caption

Independent fork of Quran Caption for making captioned Quran and Hadith videos.

## Status

- Fork: `hot-hilux21/SunnahCaption`
- Branch: `feat/sunnahcaption-bootstrap`
- Base upstream: `zonetecde/QuranCaption`

## What it includes

- Quran captioning workflow from upstream Quran Caption
- Hadith provider groundwork (`fawazahmed0/hadith-api`)
- Voice generation (ElevenLabs + free Arabic fallback)
- Curated nasheed/naat suggestion links (no bundled copyrighted audio)

## Independent fork notice

Sunnah Caption is an independent fork of Quran Caption. It is not affiliated with, endorsed by, or maintained by the original Quran Caption project.

Quran Caption name, logo, and branding are not licensed under the project open-source license. This fork remains subject to the original CC BY-NC 4.0 license and attribution requirements.

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md).

Quick start:

```bash
npm install
npm run tauri dev
```

Required binaries (`ffmpeg`, `ffprobe`, `yt-dlp`) go in `src-tauri/binaries/`.
See [`src-tauri/binaries/README.md`](src-tauri/binaries/README.md).

## License / attribution

- License: CC BY-NC 4.0 (see [LICENCE](LICENCE))
- Keep upstream attribution intact when redistributing or publishing builds.
