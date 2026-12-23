import { EditorView } from '@codemirror/view';
import { editorInfoField, MarkdownView, Notice, setTooltip } from 'obsidian';
import type { App, Component, Editor, Menu, TFile, Workspace, WorkspaceLeaf } from 'obsidian';
import { planSidebarListAddition } from './scripture-list-source';

interface EditorTarget {
	leaf: WorkspaceLeaf;
	editor: Editor;
	file: TFile;
	doc: EditorView['state']['doc'];
	path: string;
}

// Sidebar focus can clear activeEditor. Require the most recent pane and file to agree.
const currentEditor = (workspace: Workspace, doc: Document): EditorTarget | string => {
	const view = workspace.getMostRecentLeaf()?.view;
	if (!(view instanceof MarkdownView) || !view.file || view.containerEl.ownerDocument !== doc
		|| !view.containerEl.isConnected) return 'Open a Markdown note to add Scripture';
	const active = workspace.getActiveViewOfType(MarkdownView);
	if (workspace.getActiveFile() !== view.file || (active && active !== view)) {
		return 'Focus the intended Markdown note first';
	}
	if (view.getMode() !== 'source') return 'Add is unavailable in Reading view';
	const editor = view.editor;
	const root = view.contentEl.querySelector<HTMLElement>('.cm-editor');
	const cm = root && EditorView.findFromDOM(root);
	if (!editor || !cm || cm.state.readOnly || !cm.state.facet(EditorView.editable)
		|| cm.state.field(editorInfoField, false)?.editor !== editor) {
		return 'This note is not editable';
	}
	if (workspace.activeEditor && workspace.activeEditor.editor !== editor) {
		return 'Focus the intended Markdown editor first';
	}
	return { leaf: view.leaf, editor, file: view.file, doc: cm.state.doc, path: view.file.path };
};

const noList = 'This note has no scriptureList block';
const uncertainList = 'Obsidian could not verify which Scripture list to edit';
const indexing = 'Waiting for Obsidian to index the current note';

export const registerSidebarAdd = (
	owner: Component,
	app: App,
	button: HTMLButtonElement,
	getReference: () => { entry: string; label: string } | null,
) => {
	const { workspace, metadataCache } = app;
	const pending = new WeakMap<TFile, object>();
	const opened = new WeakMap<Editor, TFile>();
	let indexed: { file: TFile; doc: EditorTarget['doc'] } | null = null;
	const resolve = () => currentEditor(workspace, button.ownerDocument);
	const plan = (reference: string | null) => {
		const current = resolve();
		if (typeof current === 'string') return current;
		if (!reference) return 'Open a chapter recognized by Scripture lists';
		if (pending.has(current.file)) return indexing;
		const content = current.editor.getValue();
		if (!content.includes('```scriptureList')) return noList;
		const sections = metadataCache.getFileCache(current.file)?.sections;
		if (!sections) return indexing;
		const edit = planSidebarListAddition(content, reference, sections);
		if (!edit) return uncertainList;
		indexed = { file: current.file, doc: current.doc };
		return { ...current, edit };
	};

	type ListTarget = Exclude<ReturnType<typeof plan>, string>;
	let target: ListTarget | null = null;
	let pressed: { target: ListTarget | null; reference: string | null } | null = null;
	let reason = '';
	const updateLabel = () => {
		const passage = getReference();
		if (target && passage) setTooltip(button, `Add ${passage.label} to ${target.file.basename}`, { placement: 'top' });
	};
	const refresh = () => {
		const current = plan(getReference()?.entry ?? null);
		target = typeof current === 'string' ? null : current;
		button.disabled = !target;
		reason = typeof current === 'string' ? current : '';
		if (target) updateLabel();
		else setTooltip(button, reason, { placement: 'top' });
	};
	const changed = () => {
		refresh();
		new Notice('The note or list changed. Check the editor and try again.');
	};
	const recheck = (expected: ListTarget, reference: string) => {
		const current = plan(reference);
		if (typeof current === 'string' || current.editor !== expected.editor || current.path !== expected.path
			|| current.file !== expected.file || current.doc !== expected.doc
			|| current.edit.changes[0]?.from.line !== expected.edit.changes[0]?.from.line) return null;
		return current.edit;
	};

	let timer: number | undefined;
	const schedule = () => {
		button.win.clearTimeout(timer);
		timer = button.win.setTimeout(() => {
			// Undo before autosave can restore the indexed text without another metadata event.
			if (indexed && pending.has(indexed.file)) {
				const current = resolve();
				if (typeof current !== 'string' && current.file === indexed.file && current.doc.eq(indexed.doc)) {
					pending.delete(current.file);
				}
			}
			refresh();
		}, 120);
	};
	owner.register(() => button.win.clearTimeout(timer));
	// Cached positions belong to the previous revision until the metadata change arrives.
	owner.registerEvent(workspace.on('editor-change', (editor, info) => {
		const { file } = info;
		if (!file) return;
		const revision = {};
		// Opening an indexed file can fire editor-change without another metadata event.
		const loading = opened.get(editor) !== file;
		opened.set(editor, file);
		pending.set(file, revision);
		if (loading && editor.getValue().includes('```scriptureList')) {
			void app.vault.cachedRead(file).then(data => {
				if (pending.get(file) !== revision || data.replace(/\r\n/g, '\n') !== editor.getValue()) return;
				pending.delete(file);
				refresh();
			}).catch(() => { /* Wait for indexing if the file is unavailable. */ });
		}
		if (target?.editor === editor || target?.file === file) refresh();
		if (indexed?.file === file) schedule();
	}));
	owner.registerEvent(metadataCache.on('changed', (file, data) => {
		if (indexed?.file === file) indexed = null;
		if (workspace.getActiveFile() !== file) {
			pending.delete(file);
			return;
		}
		const current = resolve();
		if (typeof current === 'string' || current.file !== file) {
			pending.delete(file);
			return;
		}
		if (data.replace(/\r\n/g, '\n') === current.editor.getValue()) pending.delete(file);
		else pending.set(file, {});
		refresh();
	}));
	owner.registerEvent(workspace.on('layout-change', schedule));
	owner.registerEvent(workspace.on('file-open', refresh));
	owner.registerEvent(workspace.on('active-leaf-change', refresh));
	owner.registerDomEvent(button, 'pointerdown', () => {
		pressed = { target, reference: getReference()?.entry ?? null };
		if (button.disabled) new Notice(reason);
	});
	owner.registerDomEvent(button, 'pointercancel', () => { pressed = null; });
	const add = (press: typeof pressed) => {
		const passage = getReference();
		const reference = passage?.entry ?? null;
		if (press && press.reference !== reference) {
			new Notice('The passage changed. Check the selection and try again.');
			return;
		}
		const expected = press ? press.target : target;
		if (!passage || !reference || !expected || !recheck(expected, reference)) return changed();
		const { editor } = expected;
		// In Live Preview an unfocused transaction can render and sort the prompt as a chapter.
		// A focused editor can also reclaim a native sidebar selection when its text changes.
		if (reference.endsWith(':')) {
			// Activating the note dismisses the mobile drawer so the caret is visible.
			workspace.setActiveLeaf(expected.leaf, { focus: true });
			editor.focus();
			if (!editor.hasFocus()) {
				new Notice('Unable to focus the note. Try adding the reference again.');
				return;
			}
		} else if (editor.hasFocus()) {
			editor.blur();
		}
		const edit = recheck(expected, reference);
		if (!edit) return changed();

		editor.transaction(edit);
		if (edit.selection) {
			const cursor = edit.selection.from;
			editor.scrollIntoView({ from: cursor, to: cursor });
		} else {
			new Notice(`Added ${passage.label} to ${expected.file.basename}`);
		}
	};
	owner.registerDomEvent(button, 'click', event => {
		const press = event.detail ? pressed : null;
		pressed = null;
		add(press);
	});
	const addToMenu = (menu: Menu) => {
		refresh();
		const passage = getReference();
		const snapshot = { target, reference: passage?.entry ?? null };
		const title = target && passage ? `Add ${passage.label} to ${target.file.basename}` : `Add to Scripture list · ${reason}`;
		menu.addItem(item => item.setTitle(title).setIcon('list-plus').setDisabled(!target)
			.onClick(() => add(snapshot)));
	};
	return { refresh, updateLabel, addToMenu };
};
