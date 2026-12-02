import { describe, expect, it, vi } from 'vitest';

vi.mock('obsidian', () => ({
	App: class {},
	MarkdownView: class {},
	Notice: class {},
	setIcon: () => undefined,
}));

import { ScriptureListRenderer } from '../scripture-list-renderer';

describe('scripture list source normalization', () => {
	it('keeps the line opened by Add scripture when source reordering is enabled', () => {
		const renderer = Object.create(ScriptureListRenderer.prototype) as ScriptureListRenderer;
		const internals = renderer as unknown as {
			settings: { scriptureListReorderSourceByBook: boolean };
			buildNormalizedSource: (source: string, references: []) => string;
		};
		internals.settings = { scriptureListReorderSourceByBook: true };

		expect(internals.buildNormalizedSource('John 3:16\n', [])).toBe('John 3:16\n');
	});
});
