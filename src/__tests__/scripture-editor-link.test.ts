import { describe, expect, it, vi } from 'vitest';
import type { App } from 'obsidian';
import { getHoverLink } from '../scripture-editor-link';

vi.mock('obsidian', () => ({ editorInfoField: 'info', editorLivePreviewField: 'preview' }));
const findFromDOM = vi.hoisted(() => vi.fn());
vi.mock('@codemirror/view', () => ({ EditorView: { findFromDOM } }));

const file = { path: 'Advent.md' };
const links = [
	{ link: 'Psalm 2', original: '[[Psalm 2\\|Psa 2]]' },
	{ link: 'Isaiah 9#6', original: '[[Isaiah 9#6\\|Isa 9:6–7]]' },
];
const app = {
	metadataCache: { getFileCache: () => ({ links }) },
	workspace: { getLeavesOfType: () => [{
		view: { containerEl: { contains: () => true } },
		getViewState: () => ({ state: { file: file.path } }),
	}] },
} as unknown as App;

describe('Live Preview table hovers', () => {
	it('uses each rendered destination even when all links share one widget position', () => {
		findFromDOM.mockReset();
		for (const { link } of [...links, ...links].reverse()) {
			const anchor = {
				matches: (selector: string) => selector === '.is-live-preview .cm-table-widget a.internal-link',
				closest: () => null,
				getAttribute: (key: string) => key === 'data-href' ? link : null,
			} as unknown as HTMLElement;
			expect(getHoverLink(app, anchor)).toEqual({ linktext: link, sourcePath: file.path });
		}
		expect(findFromDOM).not.toHaveBeenCalled();
	});

	it('matches the second alias by its local position in an active cell', () => {
		const doc = '[[Psalm 2|Psa 2]]<br>[[Isaiah 9#6|Isa 9:6–7]]';
		findFromDOM.mockReturnValue({
			state: { doc, field: (key: string) => key === 'preview' ? true : { file } },
			dom: { closest: () => ({}) },
			posAtDOM: () => doc.indexOf('Isa 9:'),
		});
		const alias = { matches: () => false, closest: () => null } as unknown as HTMLElement;
		expect(getHoverLink(app, alias)).toEqual({ linktext: 'Isaiah 9#6', sourcePath: file.path });
	});
});
