#!/usr/bin/env node
/**
 * Pin the github.com/google/fonts commit in package.json (`config.googleFonts.commit`).
 *
 * `npm run update-fonts` takes the upstream fonts from exactly this commit, so a rerun after a change
 * to scripts/update-fonts.ts shows only the effect of that change. When this script moves the pin,
 * it runs update-fonts, so fonts/ always matches the pin: review the diff and commit them together.
 *
 * Usage:
 *   npm run upgrade:fonts               # pin the latest commit on google/fonts' default branch
 *   npm run upgrade:fonts -- <commit>   # pin a specific commit (full 40-character hash)
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GOOGLE_FONTS_REPO, readConfig, writeConfig, type GoogleFontsPin } from './pins.ts';

function latestCommit(): string {
	const output = execFileSync('git', ['ls-remote', GOOGLE_FONTS_REPO, 'HEAD'], { encoding: 'utf8' });
	const commit = output.split(/\s/)[0];
	if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`unexpected git ls-remote output: ${output}`);
	return commit;
}

function main(): void {
	const arg = process.argv[2];
	if (arg !== undefined && !/^[0-9a-f]{40}$/.test(arg)) throw new Error(`not a full commit hash: ${arg}`);
	const commit = arg ?? latestCommit();

	const old = readConfig<GoogleFontsPin>('googleFonts')?.commit;
	if (old === commit) {
		console.log(`google/fonts is already pinned to ${commit}.`);
		return;
	}
	writeConfig('googleFonts', { commit } satisfies GoogleFontsPin);
	console.log(`Pinned google/fonts ${old ?? '(none)'} -> ${commit} in package.json. Updating fonts/...`);
	execFileSync(process.execPath, [fileURLToPath(new URL('update-fonts.ts', import.meta.url))], { stdio: 'inherit' });
}

main();
