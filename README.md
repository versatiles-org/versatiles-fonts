[![GitHub release](https://img.shields.io/github/v/release/versatiles-org/versatiles-fonts)](https://github.com/versatiles-org/versatiles-fonts/releases/latest)
[![GitHub downloads](https://img.shields.io/github/downloads/versatiles-org/versatiles-fonts/total)](https://github.com/versatiles-org/versatiles-fonts/releases/latest)
[![CI status](https://img.shields.io/github/actions/workflow/status/versatiles-org/versatiles-fonts/ci.yml)](https://github.com/versatiles-org/versatiles-fonts/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

# VersaTiles Fonts

**VersaTiles Fonts** provides free font glyphs tailored for map rendering.

## Installation

Clone the repository:

```bash
git clone git@github.com:versatiles-org/versatiles-fonts.git
cd versatiles-fonts
```

Building requires the [`versatiles_glyphs`](https://github.com/versatiles-org/versatiles-glyphs-rs) binary, at least the version pinned in `package.json` (`config.versatilesGlyphs.version`). Install or update it with:

```bash
curl -Ls "https://github.com/versatiles-org/versatiles-glyphs-rs/raw/refs/heads/main/scripts/install.sh" | sh
```

This installs the latest release. If it is newer than the pinned version, the build warns, because releases are built with the pinned one and your archives may differ from them.

## Building

To generate the font files, run:

```bash
npm run build
```

This will create:

- A `dist/fonts.tar.gz` archive containing all glyphs.
- Separate archives `dist/{font_family}.tar.gz` for each individual font family.
- The same archives as `dist/*.tar.zst`, compressed with zstd level 22 and a 128 MiB long-distance window. They are roughly 40% smaller than the `.tar.gz` archives, and less than half the size for `fonts` and `noto_sans`, because identical glyph ranges shared between faces (e.g. the CJK fallback of Noto Sans Regular and Regular Italic) are compressed only once. Extract them with `tar --zstd -xf fonts.tar.zst` (GNU tar) or `tar -xf fonts.tar.zst` (bsdtar/macOS); no `--long` flag is needed.

Which families are packaged is driven by `fonts.config.ts` (the `build` section), so no font list is hardcoded in the build script.

### Checking the archives

Map styles find fonts by their IDs, e.g. `noto_sans_regular`, so a renamed or lost font face breaks every style that uses it. After building, `npm run build` therefore checks each archive: `index.json`, the font folders and `font_families.json` must list the same fonts, and every font must have all 256 ranges of the Basic Multilingual Plane. It then compares each font's ID, family, style, weight and width with `archives.expected.json`, and fails on any difference. The release workflow runs the same build, so such a change can't be released unnoticed.

If a change is intended, e.g. after adding a font, accept it without building again:

```bash
npm run check-archives -- --update   # write archives.expected.json from dist/
```

Review the diff of `archives.expected.json` and commit it. `npm run check-archives` without `--update` checks an existing `dist/`. Glyph coverage is not compared; review it with `npm run glyph-diff`.

### Glyph precision

The glyphs are signed distance fields (SDF). To keep the archives small, the build rounds the distance values to a precision of 1/8 px (`sdfStep: 4` in `fonts.config.ts`, passed to `versatiles_glyphs --sdf-step`). This makes the archives about 35% smaller, and the difference is not visible in normal map rendering. If you need full precision (1/32 px), set `sdfStep: 1` and rebuild. You can compare the steps on the [SDF step comparison page](https://versatiles.org/versatiles-glyphs-rs/sdf-step.html).

### Hardlinks for duplicate ranges

Some faces share glyph ranges byte for byte, e.g. Noto Sans Italic uses the same CJK fallback as Noto Sans Regular. With `linkDuplicates: true` in `fonts.config.ts` (the default here), the build writes such ranges as tar hardlinks (`versatiles_glyphs --link-duplicates`), which makes the `.tar.gz` archives much smaller (e.g. `noto_sans.tar.gz` 59 → 31 MB).

**Readers of the archives must support hardlink entries.** Plain `tar -x` (GNU tar, bsdtar/macOS) does. To serve the archives directly, use [VersaTiles](https://github.com/versatiles-org/versatiles-rs) 4.14.0 or newer: older versions skip hardlink entries and return 404 for the linked ranges (e.g. the CJK ranges of the Noto Sans italic faces).

To check that archives with hardlinks extract to exactly the same files as archives without, run:

```bash
npm run verify-links                       # the whole fonts/ tree
npm run verify-links -- "fonts/Noto Sans"  # a single family (faster)
npm run verify-links -- --sample           # a small sample, takes seconds
```

## Available Fonts

VersaTiles Fonts includes the following font families:

- **[Fira Sans](https://fonts.google.com/specimen/Fira+Sans)** by Chris Apostrophe - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Lato](https://fonts.google.com/specimen/Lato)** by Łukasz Dziedzic - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Libre Baskerville](https://fonts.google.com/specimen/Libre+Baskerville)** by Impallari Type - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Merriweather Sans](https://fonts.google.com/specimen/Merriweather+Sans)** by Sorkin Type - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Noto Sans](https://fonts.google.com/noto/specimen/Noto+Sans)** by Google - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Nunito](https://fonts.google.com/specimen/Nunito)** by Vernon Adams, Cyreal, and Jacques Le Bailly - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Open Sans](https://www.opensans.com)** by Steve Matteson - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[PT Sans](https://fonts.google.com/specimen/PT+Sans)** by ParaType - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Roboto](https://fonts.google.com/specimen/Roboto)** by Christian Robertson - [Apache 2.0 License](https://www.apache.org/licenses/LICENSE-2.0)
- **[Roboto Condensed](https://fonts.google.com/specimen/Roboto+Condensed)** by Christian Robertson - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)
- **[Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3)** by Paul D. Hunt - [OFL](https://en.wikipedia.org/wiki/SIL_Open_Font_License)

## Updating the Fonts

`npm run update-fonts` makes the files in `fonts/` from [google/fonts](https://github.com/google/fonts), as declared in `fonts.config.ts`. It uses the google/fonts commit pinned in `package.json` (`config.googleFonts.commit`), so running it again changes files only when `fonts.config.ts`, the script or its npm dependencies (such as `subset-font`) have changed.

To take newer upstream fonts, run `npm run upgrade:fonts` (or `npm run upgrade:fonts -- <commit>` for a specific commit). It moves the pin and runs `update-fonts`. Review the diff, and commit `package.json` together with `fonts/`, so the pin always names the commit the fonts were made from. `npm run upgrade` does this too, after upgrading the npm dependencies and `versatiles_glyphs`.

## Adding Custom Fonts

To add your own fonts:

1. Create a folder within `fonts` containing the `*.ttf` or `*.otf` files of the desired font.
2. Ensure that the font files adhere to the following naming convention:
   - `$family`: The font family name, including any variations (e.g., "Condensed", "Extra Condensed", "Narrow", ...).
   - `$style`: The font style, such as "Thin", "Extra Light", "Light", "Medium", "Regular", "Semi Bold", "Bold", "Extra Bold", or "Black", optionally followed by "Italic".
   - File naming format: `fonts/$family/$family - $style.ttf`.
3. If you need custom file names or want to merge multiple `*.ttf`/`*.otf` files (e.g., when combining character sets exceeding 64K chars), create a `fonts.json` file in the folder. It is a list with two kinds of entries:
   - `{ "family": "Noto Sans", "fallbacks": ["Noto Sans Arabic", "Noto Sans JP"] }` makes a font of every face of the family, and fills in missing characters from the closest face of each fallback family. See `fonts/Noto Sans/fonts.json` for an example.
   - `{ "name": "Fira Sans Regular", "sources": ["Fira Sans - Regular.ttf", "Noto Sans Arabic - Regular.ttf"] }` makes one font of exactly the files listed. Earlier files win.

   Once a folder has a `fonts.json`, only the fonts it declares are rendered. The [`versatiles_glyphs` README](https://github.com/versatiles-org/versatiles-glyphs-rs#subcommand-recurse) describes the format in detail.

4. Check how the files are grouped into fonts, without rendering anything: `versatiles_glyphs recurse fonts --dry-run`.

## Releasing

Run `npm run release` on a clean, pushed `main` whose CI has passed. It runs [`vrt release`](https://github.com/versatiles-org/node-release-tool#release-workflow): it raises the version, updates `CHANGELOG.md`, and pushes the commit and its tag. The tag starts the release workflow, which renders the archives with the pinned `versatiles_glyphs` release, attaches them to a draft release, and publishes it. The release notes name the `versatiles_glyphs` version, so it shows when a newer one means the fonts need a new release.

### Updating `versatiles_glyphs`

CI and the release workflow install exactly the `versatiles_glyphs` version pinned in `package.json` and check the download against the SHA-256 recorded next to it. To move to a newer release, run `npm run upgrade:glyphs` (or `npm run upgrade:glyphs -- 0.11.0` for a specific one). It takes the version and the checksum from the GitHub API and writes both. Commit the change, let CI verify the hardlinked archives with the new binary, and then release the fonts.
