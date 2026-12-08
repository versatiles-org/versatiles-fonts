/**
 * Shared helpers for running the `versatiles_glyphs` binary, used by
 * scripts/build.ts and scripts/verify-links.ts.
 */
import { execFileSync } from 'node:child_process';
import type { BuildConfig } from '../fonts.config.ts';
import pkg from '../package.json' with { type: 'json' };

export const GLYPHS_BIN = 'versatiles_glyphs';
/**
 * The `versatiles_glyphs` release that CI and the release workflow install, pinned in package.json
 * (`config.versatilesGlyphs`). Update it with `npm run upgrade-glyphs`.
 */
export const GLYPHS_VERSION: string = pkg.config.versatilesGlyphs.version;
const SDF_STEPS = [1, 2, 4, 8, 16, 32, 64];

export interface GlyphOptions {
	sdfStep: number;
	linkDuplicates: boolean;
}

/** Resolve the glyph rendering options from the build config, applying defaults. */
export function glyphOptions(build: BuildConfig): GlyphOptions {
	const sdfStep = build.sdfStep ?? 4;
	if (!SDF_STEPS.includes(sdfStep)) throw new Error(`build.sdfStep must be one of ${SDF_STEPS.join(', ')}`);
	return { sdfStep, linkDuplicates: build.linkDuplicates ?? false };
}

/** Arguments for `versatiles_glyphs recurse <sourceDir> --tar` with the given options. */
export function recurseArgs(sourceDir: string, { sdfStep, linkDuplicates }: GlyphOptions): string[] {
	const args = ['recurse', sourceDir, '--tar', '--sdf-step', String(sdfStep)];
	if (linkDuplicates) args.push('--link-duplicates');
	return args;
}

/** Short description of the options for log output, e.g. "--sdf-step 4 --link-duplicates". */
export function describeOptions({ sdfStep, linkDuplicates }: GlyphOptions): string {
	return `--sdf-step ${sdfStep}${linkDuplicates ? ' --link-duplicates' : ''}`;
}

/**
 * Exit with an install hint unless `versatiles_glyphs` is on PATH and at least GLYPHS_VERSION.
 * A newer version only warns: it works, but its archives may differ from the released ones.
 */
export function requireGlyphsBinary(): void {
	const install =
		'  curl -Ls "https://github.com/versatiles-org/versatiles-glyphs-rs/raw/refs/heads/main/scripts/install.sh" | sh';
	let output: string;
	try {
		output = execFileSync(GLYPHS_BIN, ['--version'], { encoding: 'utf8' });
	} catch {
		console.error(`error: '${GLYPHS_BIN}' not found on PATH. Install it with:\n${install}`);
		process.exit(1);
	}
	const match = output.match(/(\d+)\.(\d+)\.(\d+)/);
	const version = match ? match.slice(1).map(Number) : null;
	const pinned = GLYPHS_VERSION.split('.').map(Number);
	const cmp = version ? version.reduce((c, v, i) => c || v - pinned[i], 0) : -1;
	if (cmp < 0) {
		console.error(
			`error: '${GLYPHS_BIN}' ${GLYPHS_VERSION} or newer is required, found "${output.trim()}". Update it with:\n${install}`,
		);
		process.exit(1);
	}
	if (cmp > 0) {
		console.warn(
			`warning: found "${output.trim()}", but releases are built with ${GLYPHS_VERSION} (package.json). ` +
				`The archives may differ from the released ones. To build releases with it, run: npm run upgrade-glyphs`,
		);
	}
}
