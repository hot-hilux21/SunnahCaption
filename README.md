# SunnahCaption

Hadith-first and Quran-compatible captioned video editor with AI subtitles, translations, and voice generation.

## Download

[Windows x64 setup](https://github.com/hot-hilux21/SunnahCaption/releases/download/QC-3.8.73/SunnahCaption.Windows.exe)

## What it includes

- Quran captioning workflow from upstream Quran Caption
- Hadith provider groundwork (`fawazahmed0/hadith-api`)
- Voice generation (ElevenLabs + free Arabic fallback)
- Curated nasheed/naat suggestion links (no bundled copyrighted audio)

## Development

See [DEVELOPMENT.md](DEVELOPMENT.md).

Quick start:

```bash
npm install
npm run tauri dev
```

Required binaries (`ffmpeg`, `ffprobe`, `yt-dlp`) go in `src-tauri/binaries/`.
See [`src-tauri/binaries/README.md`](src-tauri/binaries/README.md).

## Attribution

SunnahCaption is an independent fork of Quran Caption. It is not affiliated with, endorsed by, or maintained by the original Quran Caption project.

Quran Caption name, logo, and branding are not licensed under the project open-source license. This fork remains subject to the original CC BY-NC 4.0 license and attribution requirements.

## License

CC BY-NC 4.0 (see [LICENCE](LICENCE)).
