import { App, MarkdownView, parseFrontMatterStringArray } from 'obsidian';
import type { ScriptureSettings } from './types';
import { isBibleNoteFile } from './bible-note-utils';

const displayClasses = ['bible-numbers-none', 'bible-numbers-first', 'bible-numbers-all'];

export class BibleVerseDisplayManager {
	private readonly applied = new WeakMap<HTMLElement, string>();
	private app: App;
	private settings: ScriptureSettings;

	constructor(app: App, settings: ScriptureSettings) {
		this.app = app;
		this.settings = settings;
	}

	updateSettings(settings: ScriptureSettings): void {
		this.settings = settings;
	}

	applyVerseDisplayToOpenFiles(): void {
		for (const { view } of this.app.workspace.getLeavesOfType('markdown')) {
			if (!(view instanceof MarkdownView)) continue;
			if (!view.file || !isBibleNoteFile(this.settings, view.file)) {
				this.restoreView(view);
				continue;
			}

			// Frontmatter may specify a conflicting mode on the source or preview element.
			const mode = this.getCurrentDisplayClass();
			for (const element of this.displayElements(view)) {
				for (const name of displayClasses) element.classList.toggle(name, name === mode);
				this.applied.set(element, mode);
			}
		}
	}

	restoreOpenFiles(): void {
		for (const { view } of this.app.workspace.getLeavesOfType('markdown')) {
			if (view instanceof MarkdownView) this.restoreView(view);
		}
	}

	private displayElements(view: MarkdownView): HTMLElement[] {
		const root = view.containerEl;
		// The persistent root covers mode changes until Obsidian mounts the new editor.
		const elements = [root];
		for (const selector of ['.markdown-source-view', '.cm-editor', '.markdown-preview-view']) {
			const element = root.querySelector<HTMLElement>(selector);
			if (element) elements.push(element);
		}
		return elements;
	}

	private restoreView(view: MarkdownView): void {
		if (!this.applied.has(view.containerEl)) return;
		// A reused tab may now belong to a different file. Respect its own CSS classes.
		const frontmatter = view.file && this.app.metadataCache.getFileCache(view.file)?.frontmatter;
		const classes = parseFrontMatterStringArray(frontmatter, /^cssclass(es)?$/i) ?? [];
		for (const element of this.displayElements(view)) {
			const mode = this.applied.get(element);
			if (!mode) continue;
			element.classList.remove(mode);
			if (element.matches('.markdown-source-view, .markdown-preview-view')) {
				for (const name of displayClasses) {
					if (classes.includes(name)) element.classList.add(name);
				}
			}
			this.applied.delete(element);
		}
	}

	// Get the current CSS class based on settings
	private getCurrentDisplayClass(): string {
		if (!this.settings.verseNumbersVisible) {
			return 'bible-numbers-none';
		}
		
		return this.settings.verseNumberDisplayMode === 'first' 
			? 'bible-numbers-first' 
			: 'bible-numbers-all';
	}

	// Toggle verse number visibility
	toggleVerseNumbers(): string {
		this.settings.verseNumbersVisible = !this.settings.verseNumbersVisible;
		this.applyVerseDisplayToOpenFiles();
		return this.settings.verseNumbersVisible ? 'Visible' : 'Hidden';
	}

	// Set display mode to 'first' and make visible
	showFirstVerseOnly(): string {
		this.settings.verseNumbersVisible = true;
		this.settings.verseNumberDisplayMode = 'first';
		this.applyVerseDisplayToOpenFiles();
		return 'First verse only';
	}

	// Set display mode to 'all' and make visible
	showAllVerseNumbers(): string {
		this.settings.verseNumbersVisible = true;
		this.settings.verseNumberDisplayMode = 'all';
		this.applyVerseDisplayToOpenFiles();
		return 'All verses';
	}
}
