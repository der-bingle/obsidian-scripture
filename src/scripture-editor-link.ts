import { editorInfoField, editorLivePreviewField } from 'obsidian';
import type { App, TFile } from 'obsidian';
import { EditorView } from '@codemirror/view';

// Match the current editor text before trusting a cached link for navigation or hover.
export const getEditorLinkAt = (app: App, file: TFile, view: EditorView, position: number) => {
	const links = app.metadataCache.getFileCache(file)?.links;
	if (view.dom.closest('.cm-table-widget')) {
		// The cell editor uses local offsets and displays escaped table pipes as ordinary pipes.
		const text = view.state.doc.toString();
		return links?.find(candidate => {
			const original = candidate.original.replace(/(\\+)\|/g, (match, escapes: string) => escapes.length % 2 ? match.slice(1) : match);
			const start = text.lastIndexOf(original, position);
			return start >= 0 && position < start + original.length;
		});
	}
	return links?.find(candidate =>
		position >= candidate.position.start.offset && position < candidate.position.end.offset
		&& candidate.position.end.offset <= view.state.doc.length
		&& view.state.sliceDoc(candidate.position.start.offset, candidate.position.end.offset) === candidate.original);
};

// Resolve rendered anchors and editor aliases against the containing note.
export const getHoverLink = (app: App, element: HTMLElement): { linktext: string; sourcePath: string } | null => {
	// Rendered table anchors share one widget position. Read them like Reading view links.
	if (element.closest('.markdown-preview-view') || element.matches('.is-live-preview .cm-table-widget a.internal-link')) {
		const leaf = app.workspace.getLeavesOfType('markdown').find(leaf => leaf.view.containerEl.contains(element));
		const sourcePath = leaf?.getViewState().state?.file;
		const linktext = element.getAttribute('data-href') || element.getAttribute('href');
		return linktext && typeof sourcePath === 'string' ? { linktext, sourcePath } : null;
	}
	const view = EditorView.findFromDOM(element);
	if (!view?.state.field(editorLivePreviewField, false)) return null;
	const info = view.state.field(editorInfoField, false);
	if (!info?.file) return null;
	const link = getEditorLinkAt(app, info.file, view, view.posAtDOM(element));
	if (link) return { linktext: link.link, sourcePath: info.file.path };
	return null;
};
