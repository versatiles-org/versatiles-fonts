#!/usr/bin/env node
/**
 * Check which fonts the built archives contain, so a renamed, merged or lost font face fails the
 * build instead of silently breaking every map style that names it (e.g. "noto_sans_regular").
 *
 * For every dist/*.tar.gz it checks that index.json, the font folders and font_families.json list
 * the same fonts, that no font ID appears twice, and that every font has all 256 ranges of the
 * Basic Multilingual Plane. Then it compares each font's ID, family, style, weight and width with
 * archives.expected.json. Glyph coverage is not compared: review it with `npm run glyph-diff`.
 *
 * `npm run build` runs this check after building. To check an existing dist/ or to accept an
 * intended change without building again:
 *   npm run check-archives
 *   npm run check-archives -- --update    # write archives.expected.json from dist/
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../fonts.config.ts';

export const EXPECTED_FILE = 'archives.expected.json';
const MAX_BUFFER = 256 * 1024 * 1024;
const BMP_RANGES = Array.from({ length: 256 }, (_, i) => `${i * 256}-${i * 256 + 255}.pbf`);

interface FontFamily {
	name: string;
	faces: { id: string; style: string; weight: number; width: string }[];
}

/** Font ID -> "Family, style, weight, width", sorted by font ID. */
type ArchiveFonts = Record<string, string>;

const tar = (...args: string[]) => execFileSync('tar', args, { encoding: 'utf8', maxBuffer: MAX_BUFFER });
const sameList = (a: string[], b: string[]) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());

/** Check the structure of one .tar.gz archive and return its fonts. Throws on any problem. */
function readArchive(file: string): ArchiveFonts {
	const problems: string[] = [];
	const ranges = new Map<string, Set<string>>();
	for (const entry of tar('-tzf', file).split('\n')) {
		const match = entry.match(/^([^/]+)\/([^/]+\.pbf)$/);
		if (!match) continue;
		if (!ranges.has(match[1])) ranges.set(match[1], new Set());
		ranges.get(match[1])!.add(match[2]);
	}
	const index: string[] = JSON.parse(tar('-xzOf', file, 'index.json'));
	const families: FontFamily[] = JSON.parse(tar('-xzOf', file, 'font_families.json'));

	const fonts: ArchiveFonts = {};
	for (const family of families) {
		for (const { id, style, weight, width } of family.faces) {
			if (id in fonts) problems.push(`font_families.json lists "${id}" twice`);
			fonts[id] = `${family.name}, ${style}, ${weight}, ${width}`;
		}
	}
	const ids = Object.keys(fonts);
	if (!sameList(index, ids)) problems.push('index.json and font_families.json list different fonts');
	if (!sameList([...ranges.keys()], ids)) problems.push('the font folders differ from font_families.json');
	for (const [id, files] of ranges) {
		const missing = BMP_RANGES.filter((range) => !files.has(range));
		if (missing.length) problems.push(`${id} lacks ${missing.length} of the 256 BMP ranges, e.g. ${missing[0]}`);
	}
	if (problems.length) throw new Error(`${file}:\n  ${problems.join('\n  ')}`);
	return Object.fromEntries(ids.sort().map((id) => [id, fonts[id]]));
}

/** Lines describing how `actual` differs from `expected`: "-" expected only, "+" built only. */
function diff(expected: Record<string, ArchiveFonts>, actual: Record<string, ArchiveFonts>): string[] {
	const lines: string[] = [];
	const archives = [...new Set([...Object.keys(expected), ...Object.keys(actual)])].sort();
	for (const archive of archives) {
		if (!actual[archive]) lines.push(`- ${archive}  (archive not built)`);
		else if (!expected[archive]) lines.push(`+ ${archive}  (new archive)`);
		if (!actual[archive] || !expected[archive]) continue;
		const ids = [...new Set([...Object.keys(expected[archive]), ...Object.keys(actual[archive])])].sort();
		for (const id of ids) {
			const [want, got] = [expected[archive][id], actual[archive][id]];
			if (want === got) continue;
			if (want !== undefined) lines.push(`- ${archive}: ${id}  (${want})`);
			if (got !== undefined) lines.push(`+ ${archive}: ${id}  (${got})`);
		}
	}
	return lines;
}

/**
 * Check every .tar.gz in outputDir and compare its fonts with archives.expected.json, or write that
 * file instead if `update` is set. Throws if anything is wrong.
 */
export function checkArchives(outputDir: string, update = false): void {
	const files = readdirSync(outputDir)
		.filter((name) => name.endsWith('.tar.gz'))
		.sort();
	if (!files.length) throw new Error(`no .tar.gz archives in ${outputDir}/, run \`npm run build\` first`);
	const actual: Record<string, ArchiveFonts> = {};
	for (const name of files) actual[name.slice(0, -'.tar.gz'.length)] = readArchive(join(outputDir, name));
	const count = Object.values(actual).reduce((n, fonts) => n + Object.keys(fonts).length, 0);

	if (update) {
		writeFileSync(EXPECTED_FILE, JSON.stringify(actual, null, '\t') + '\n');
		console.log(`Wrote ${EXPECTED_FILE}: ${files.length} archives, ${count} fonts. Review the diff and commit it.`);
		return;
	}
	if (!existsSync(EXPECTED_FILE)) {
		throw new Error(`${EXPECTED_FILE} is missing. Create it with: npm run check-archives -- --update`);
	}
	const lines = diff(JSON.parse(readFileSync(EXPECTED_FILE, 'utf8')), actual);
	if (lines.length) {
		throw new Error(
			`The fonts in the archives differ from ${EXPECTED_FILE} (- expected, + built):\n  ${lines.join('\n  ')}\n` +
				`Map styles find fonts by these IDs, so a change can break them. If the change is intended, ` +
				`run \`npm run check-archives -- --update\` and commit ${EXPECTED_FILE}.`,
		);
	}
	console.log(`Checked ${files.length} archives against ${EXPECTED_FILE}: ${count} fonts as expected.`);
}

if (import.meta.main) {
	try {
		checkArchives(build.outputDir ?? 'dist', process.argv.slice(2).includes('--update'));
	} catch (err) {
		console.error((err as Error).message);
		process.exit(1);
	}
}
