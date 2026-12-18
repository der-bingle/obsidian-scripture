import { expect, it, vi } from 'vitest';
import { Text } from '@codemirror/state';
import type { App, Component, WorkspaceLeaf } from 'obsidian';
import { MarkdownView, Notice, setTooltip } from 'obsidian';
import { registerSidebarAdd } from '../sidebar-add';

vi.mock('obsidian', () => ({ MarkdownView: vi.fn(), Notice: vi.fn(), setTooltip: vi.fn(), editorInfoField: 'info' }));
vi.mock('@codemirror/view', () => ({ EditorView: { findFromDOM: (root: unknown) => root } }));

// Drive button events with an editable pane and record exactly what reaches the editor.
const setup = (reference = 'John 3:', canFocus = true, loading = false) => {
	const ownerDocument = {};
	const button = Object.assign(new EventTarget(), { ownerDocument, win: { setTimeout, clearTimeout }, disabled: false, title: '', setAttribute: vi.fn() });
	const owner = {
		register: vi.fn(),
		registerEvent: vi.fn(),
		registerDomEvent: (el: EventTarget, type: string, handler: EventListener) => el.addEventListener(type, handler),
	} as unknown as Component;
	let focused = false;
	const editor = {
		getValue: () => '```scriptureList\nRomans 8:28\n```',
		hasFocus: () => focused,
		focus: () => { focused = canFocus; },
		blur: () => { focused = false; },
		transaction: vi.fn(),
		scrollIntoView: vi.fn(),
	};
	const initialDoc = Text.of(editor.getValue().split('\n'));
	const cm = { state: {
		get doc() {
			const value = editor.getValue();
			return value === initialDoc.toString() ? initialDoc : Text.of(value.split('\n'));
		},
		readOnly: false, facet: () => true, field: () => ({ editor }),
	} };
	const file = { path: 'Notes/Book digest.md', basename: 'Book digest' };
	const view = Object.assign(new MarkdownView({} as WorkspaceLeaf), {
		file, editor, getMode: () => 'source',
		containerEl: { ownerDocument, isConnected: true },
		contentEl: { querySelector: () => cm },
	});
	const events = new Map<string, (...args: unknown[]) => void>();
	const on = (name: string, fn: (...args: unknown[]) => void) => events.set(name, fn);
	const workspace = {
		on, getMostRecentLeaf: () => ({ view }), getActiveViewOfType: () => view,
		getActiveFile: () => file, setActiveLeaf: vi.fn(),
	};
	const cache = { sections: [{ type: 'code', position: { start: { line: 0 }, end: { line: 2 } } }] };
	const metadataCache = { on, getFileCache: vi.fn(() => cache) };
	const vault = { cachedRead: vi.fn(async () => editor.getValue()) };
	const { refresh } = registerSidebarAdd(owner, { workspace, metadataCache, vault } as unknown as App,
		button as unknown as HTMLButtonElement, () => ({ entry: reference, label: 'Jhn 3:16' }));
	if (!loading) refresh();
	button.dispatchEvent(new Event('pointerdown'));
	return {
		editor, file, refresh, button, cache, events,
		click: (current = reference) => {
			reference = current;
			button.dispatchEvent(Object.assign(new Event('click'), { detail: 1 }));
		},
	};
};

it('disables Add when Obsidian has not identified the visible text as a code section', () => {
	const { click, editor, cache, refresh, button } = setup();
	cache.sections[0]!.type = 'html';
	refresh();
	expect(button.disabled).toBe(true);
	expect(setTooltip).toHaveBeenLastCalledWith(button, expect.stringMatching(/list/i), expect.anything());
	click();
	expect(editor.transaction).not.toHaveBeenCalled();
});

it('waits for Obsidian to index the current editor text before enabling Add again', () => {
	const { editor, file, events, button } = setup();
	events.get('editor-change')?.(editor, { file });
	expect(button.disabled).toBe(true);
	events.get('changed')?.(file, 'Old note');
	expect(button.disabled).toBe(true);
	events.get('changed')?.(file, editor.getValue());
	expect(button.disabled).toBe(false);
});

it('refuses a stale section at the point of insertion', () => {
	const { editor, click, cache } = setup();
	cache.sections[0]!.position.end.line = 1;
	click();
	expect(editor.transaction).not.toHaveBeenCalled();
});

it('does not switch to a different indexed list during a press', () => {
	const { editor, click, refresh, cache } = setup();
	const note = editor.getValue();
	editor.getValue = () => note + '\n' + note;
	cache.sections[0]!.position = { start: { line: 3 }, end: { line: 5 } };
	refresh();
	click();
	expect(editor.transaction).not.toHaveBeenCalled();
});

it('requires actual editor focus before writing an unfinished reference', () => {
	const { click, editor } = setup('John 3:', false);
	click();
	expect(editor.transaction).not.toHaveBeenCalled();
});

it('inserts and positions the caret in one focused transaction', () => {
	const { click, editor } = setup();
	click();
	expect(editor.hasFocus()).toBe(true);
	expect(editor.transaction).toHaveBeenCalledExactlyOnceWith({
		changes: [{ from: { line: 2, ch: 0 }, text: 'John 3:\n' }],
		selection: { from: { line: 2, ch: 7 } },
	});
});

it('keeps a selected Add out of the editor focus path', () => {
	const { click, editor } = setup('John 3:16');
	click();
	expect(editor.hasFocus()).toBe(false);
	expect(Notice).toHaveBeenLastCalledWith('Added Jhn 3:16 to Book digest');
	expect(editor.transaction).toHaveBeenCalledExactlyOnceWith({
		changes: [{ from: { line: 2, ch: 0 }, text: 'John 3:16\n' }],
	});
});

it.each(['John 3:', 'John 3:17', 'James 5:'])('cancels Add when the selection changes to %s mid-press', current => {
	const { click, editor } = setup('John 3:16');
	click(current);
	expect(editor.transaction).not.toHaveBeenCalled();
});

it('refuses a mid-press note switch even when the button has refreshed', () => {
	const { click, editor, file, refresh } = setup('John 3:16');
	file.path = 'Other.md';
	refresh();
	click();
	expect(editor.transaction).not.toHaveBeenCalled();
});

it.each([true, false])('recovers on opening an already indexed note (loading: %s)', async loading => {
	const { editor, events, file, button, refresh } = setup('John 3:', true, loading);
	events.get('editor-change')?.(editor, { file });
	refresh();
	await Promise.resolve();
	expect(button.disabled).toBe(false);
});

it('ignores a startup read after another edit while metadata is pending', async () => {
	const { editor, events, file, button, refresh } = setup('John 3:', true, true);
	events.get('editor-change')?.(editor, { file });
	events.get('editor-change')?.(editor, { file });
	refresh();
	await Promise.resolve();
	expect(button.disabled).toBe(true);
});

it('recovers when undo restores the indexed text before Obsidian saves an edit', async ({ onTestFinished }) => {
	vi.useFakeTimers();
	onTestFinished(() => { vi.useRealTimers(); });
	const { editor, events, file, button } = setup();
	const indexed = editor.getValue();
	events.get('editor-change')?.(editor, { file });
	events.get('changed')?.(file, indexed);
	editor.getValue = () => indexed + ' edited';
	events.get('editor-change')?.(editor, { file });
	await vi.runAllTimersAsync();
	expect(button.disabled).toBe(true);
	editor.getValue = () => indexed;
	events.get('editor-change')?.(editor, { file });
	await vi.runAllTimersAsync();
	expect(button.disabled).toBe(false);
});
