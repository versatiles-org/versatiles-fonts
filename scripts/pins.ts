/**
 * The pinned upstream sources in package.json (`config`): read by the build scripts, written by the
 * upgrade scripts.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const PACKAGE_JSON = new URL('../package.json', import.meta.url);

export const GOOGLE_FONTS_REPO = 'https://github.com/google/fonts';

/** `config.googleFonts`: the google/fonts commit that fonts/ is made from. */
export interface GoogleFontsPin {
	commit: string;
}

/** `config.versatilesGlyphs`: the versatiles_glyphs release, with the SHA-256 per target. */
export interface GlyphsPin {
	version: string;
	sha256: Record<string, string>;
}

/** The value of `config[key]` in package.json, or undefined. */
export function readConfig<T>(key: string): T | undefined {
	return JSON.parse(readFileSync(PACKAGE_JSON, 'utf8')).config?.[key];
}

/** Set `config[key]` in package.json, keeping the file's indentation and final newline. */
export function writeConfig(key: string, value: unknown): void {
	const text = readFileSync(PACKAGE_JSON, 'utf8');
	const pkg = JSON.parse(text);
	pkg.config = { ...pkg.config, [key]: value };
	writeFileSync(PACKAGE_JSON, JSON.stringify(pkg, null, '\t') + (text.endsWith('\n') ? '\n' : ''));
}
