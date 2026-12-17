import { Notice } from 'obsidian';
import type { App } from 'obsidian';
import type { BibleDataLoader } from './bible-data-loader';
import type { CalloutFormatter } from './callout-formatter';
import type { ProcessedReference, ScriptureSettings } from './types';
import { replaceListSource } from './scripture-list-editor';
import type { ScriptureListRenderContext } from './scripture-list-editor';
import { lookupScriptureList } from './scripture-list-lookup';
import { planScriptureListPaste } from './scripture-list-normalization';
import { parseScriptureListPaste } from './scripture-list-parser';

export const pasteListReferences = async (
	app: App, renderContext: ScriptureListRenderContext, settings: ScriptureSettings,
	defaultTranslation: string, loader: BibleDataLoader,
) => {
	const source = renderContext.source;
	let clipboardText: string;
	try {
		clipboardText = await navigator.clipboard.readText();
	} catch (error) {
		console.error('Clipboard read failed:', error);
		new Notice('Unable to read clipboard in this environment');
		return;
	}

	if (!clipboardText.trim()) {
		new Notice('Clipboard is empty');
		return;
	}

	const references = parseScriptureListPaste(clipboardText, settings.translations);
	const rows = await lookupScriptureList(references, {
		...settings, defaultTranslation,
	}, loader);
	if (!renderContext.containerEl.isConnected || renderContext.source !== source) {
		new Notice('The Scripture list changed. Try pasting again.');
		return;
	}
	const paste = planScriptureListPaste(source, rows, settings);
	if ('error' in paste) {
		new Notice(paste.error);
		return;
	}

	const { lines, replacementSource } = paste;
	let didAppend: boolean;

	try {
		didAppend = await replaceListSource(
			app,
			renderContext,
			source,
			replacementSource,
		);
	} catch (error) {
		console.error('Failed to append scripture list reference:', error);
		new Notice('Failed to update Scripture list');
		return;
	}

	if (didAppend) {
		renderContext.source = replacementSource;
		new Notice(lines.length === 1
			? `Added ${lines[0]} to scripture list`
			: `Added ${lines.length} references to scripture list`
		);
	} else {
		new Notice('Unable to locate Scripture list');
	}
};

export const copyListCallout = async (formatter: CalloutFormatter, button: HTMLButtonElement, ref: ProcessedReference) => {
	if (!ref.verses) return;
	try {
		const callout = formatter.formatCallout(
			ref.parsedReference,
			ref.verses,
			ref.translation,
			ref.verses.length > 1
		);
		await navigator.clipboard.writeText(callout);
		new Notice('Scripture callout copied to clipboard');
		button.addClass('is-copied');
		window.setTimeout(() => button.removeClass('is-copied'), 1000);
	} catch (error) {
		console.error('Error copying to clipboard:', error);
		new Notice('Failed to copy to clipboard');
	}
};
