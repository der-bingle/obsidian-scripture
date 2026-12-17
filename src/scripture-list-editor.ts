import { MarkdownView, Notice } from 'obsidian';
import type { App, MarkdownPostProcessorContext, MarkdownSectionInformation } from 'obsidian';
import { planScriptureListEdit, planScriptureListReplacement, updateScriptureListSource } from './scripture-list-source';

export interface ScriptureListRenderContext {
	sourcePath: string;
	source: string;
	containerEl: HTMLElement;
	getSectionInfo: () => MarkdownSectionInformation | null;
}

export const createScriptureListRenderContext = (
	containerEl: HTMLElement,
	ctx: MarkdownPostProcessorContext,
	source: string,
): ScriptureListRenderContext => ({
	sourcePath: ctx.sourcePath,
	source,
	containerEl,
	getSectionInfo: () => ctx.getSectionInfo(containerEl)
});

const getListSection = (app: App, context: ScriptureListRenderContext) => ({
	...context.getSectionInfo(),
	sections: app.metadataCache.getCache(context.sourcePath)?.sections,
});

const findView = (app: App, context: ScriptureListRenderContext) => {
	const views = app.workspace.getLeavesOfType('markdown').map(leaf => leaf.view)
		.filter((view): view is MarkdownView => view instanceof MarkdownView && view.file?.path === context.sourcePath);
	return views.find(view => view.containerEl.contains(context.containerEl)) ?? views[0];
};

// Only the rendered list's own Edit and Add actions may switch out of Reading view.
export const openListEditor = async (app: App, context: ScriptureListRenderContext, action: 'edit' | 'add') => {
	const view = findView(app, context);
	if (!view || !context.containerEl.isConnected) return;
	const { leaf } = view;
	const section = getListSection(app, context);
	try {
		if (view.getMode() !== 'source') {
			const state = leaf.getViewState();
			await leaf.setViewState({ ...state, state: { ...state.state, mode: 'source' } });
		}
		const current = leaf.view;
		if (!(current instanceof MarkdownView) || current.file?.path !== context.sourcePath || current.getMode() !== 'source') return;
		const { editor } = current;
		const edit = planScriptureListEdit(editor.getValue(), context.source, action, section);
		if (!edit) {
			new Notice('Unable to confirm the Scripture list. Try again after the note finishes updating.');
			return;
		}
		editor.focus();
		const { cursor, insert } = edit;
		editor.transaction({
			changes: insert ? [{ from: { line: cursor.line, ch: 0 }, text: insert }] : [],
			selection: { from: cursor },
		});
		editor.scrollIntoView({ from: cursor, to: cursor });
	} catch (error) {
		console.error('Failed to open Scripture list for editing:', error);
		new Notice('Unable to open the Scripture list for editing.');
	}
};

export const replaceListSource = async (
	app: App,
	renderContext: ScriptureListRenderContext,
	expectedSource: string,
	replacementSource: string,
): Promise<boolean> => {
	const sectionInfo = getListSection(app, renderContext);
	const markdownView = findView(app, renderContext);

	if (markdownView?.getMode() === 'source') {
		const editor = markdownView.editor;
		const change = planScriptureListReplacement(
			editor.getValue(),
			expectedSource,
			replacementSource,
			sectionInfo,
		);
		if (!change) return false;

		editor.transaction({ changes: [change] });
		return true;
	}

	const file = app.vault.getFileByPath(renderContext.sourcePath);
	if (!file) return false;

	let didUpdate = false;
	await app.vault.process(file, content => {
		const update = updateScriptureListSource(
			content,
			expectedSource,
			replacementSource,
			sectionInfo,
		);
		didUpdate = update.changed;
		return update.content;
	});

	return didUpdate;
};
