#!/usr/bin/env node
/**
 * Pin a `versatiles_glyphs` release in package.json (`config.versatilesGlyphs`).
 *
 * CI and the release workflow install exactly this version and check the download against the
 * recorded SHA-256 (see .github/actions/install-glyphs). This script reads the version and the
 * checksum from the GitHub API, so both always change together.
 *
 * Usage:
 *   npm run upgrade:glyphs              # pin the latest release
 *   npm run upgrade:glyphs -- 0.10.2    # pin a specific release
 */
import { readFileSync, writeFileSync } from 'node:fs';

const REPO = 'versatiles-org/versatiles-glyphs-rs';
/** The build that the GitHub runners (ubuntu-latest) use. */
const TARGET = 'x86_64-unknown-linux-gnu';
const PACKAGE_JSON = new URL('../package.json', import.meta.url);

interface Release {
	tag_name: string;
	assets: { name: string; digest: string | null }[];
}

async function fetchRelease(version?: string): Promise<Release> {
	const path = version ? `tags/v${version.replace(/^v/, '')}` : 'latest';
	const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
	if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
	const res = await fetch(`https://api.github.com/repos/${REPO}/releases/${path}`, { headers });
	if (!res.ok) throw new Error(`GitHub API: ${res.status} ${res.statusText} for release "${path}"`);
	return (await res.json()) as Release;
}

async function main(): Promise<void> {
	const release = await fetchRelease(process.argv[2]);
	const version = release.tag_name.replace(/^v/, '');
	const asset = release.assets.find((a) => a.name === `${TARGET}.tar.gz`);
	if (!asset) throw new Error(`release ${release.tag_name} has no ${TARGET}.tar.gz`);
	const sha256 = asset.digest?.match(/^sha256:([0-9a-f]{64})$/)?.[1];
	if (!sha256) throw new Error(`GitHub reports no SHA-256 for ${asset.name} in ${release.tag_name}`);

	const pkg = JSON.parse(readFileSync(PACKAGE_JSON, 'utf8'));
	const old = pkg.config?.versatilesGlyphs?.version;
	if (old === version) {
		const recorded = pkg.config.versatilesGlyphs.sha256?.[TARGET];
		if (recorded !== sha256) {
			// The same release with a different file: never accept that silently.
			throw new Error(
				`${asset.name} of ${release.tag_name} changed: recorded ${recorded}, GitHub now reports ${sha256}. ` +
					`Find out why before changing the checksum in package.json by hand.`,
			);
		}
		console.log(`versatiles_glyphs is already pinned to ${version}.`);
		return;
	}
	pkg.config = { ...pkg.config, versatilesGlyphs: { version, sha256: { [TARGET]: sha256 } } };
	writeFileSync(PACKAGE_JSON, JSON.stringify(pkg, null, '\t') + '\n');
	console.log(`Pinned versatiles_glyphs ${old ?? '(none)'} -> ${version} in package.json.`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
