import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { DEFAULT_SETTINGS } from '../types';
import type { ScriptureSettings } from '../types';

vi.mock('obsidian', () => ({ normalizePath: (path: string) => path }));

const { buildSettingDefinitions } = await import('../settings-definitions');

beforeAll(() => {
	(globalThis as Record<string, unknown>).createFragment = () => ({});
});

const settings: ScriptureSettings = {
	...DEFAULT_SETTINGS,
	translations: [
		{ name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'Data/csb.json', availableAsNotes: true, notesDirectory: 'Bible/CSB' },
		{ name: 'ESV', fullName: 'English Standard Version', filePath: 'Data/esv.json' },
	],
	defaultTranslation: 'CSB',
	sidebarDefaultTranslation: 'CSB',
	listSourceFormatting: true,
};

const context = {
	problems: () => null,
	hasStyleSettings: true,
	modifierKey: 'Cmd' as const,
	editTranslation: vi.fn(),
	checkTranslations: vi.fn(),
	openStyleSettings: vi.fn(),
};

type Loose = { type?: string; heading?: string; name?: string; items?: Loose[]; visible?: boolean | (() => boolean) };

// Takes the definitions, returns heading and row names in tab order
const collect = (definitions: Loose[]): { heading: string; rows: string[] }[] =>
	definitions
		.filter(item => item.type === 'group')
		.map(group => ({
			heading: group.heading ?? '',
			rows: (group.items ?? [])
				.filter(item => typeof item.visible === 'function' ? item.visible() : item.visible !== false)
				.map(item => item.name ?? ''),
		}));

describe('README settings reference', () => {
	it('lists every section and row in tab order', () => {
		const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
		const start = readme.indexOf('## Settings reference');
		const end = readme.indexOf('### Renamed settings');
		expect(start).toBeGreaterThan(-1);
		expect(end).toBeGreaterThan(start);
		const section = readme.slice(start, end);

		const groups = collect(buildSettingDefinitions(settings, context));
		let cursor = 0;
		const find = (needle: string): void => {
			const index = section.indexOf(needle, cursor);
			expect(index, `${needle} missing or out of order`).toBeGreaterThanOrEqual(cursor);
			cursor = index + needle.length;
		};
		for (const { heading, rows } of groups) {
			find(`### ${heading}\n`);
			for (const row of rows) find(`| **${row}** |`);
		}
	});
});
