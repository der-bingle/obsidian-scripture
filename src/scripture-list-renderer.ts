import { App, Notice, setIcon } from 'obsidian';
import type { BibleVerse, ProcessedReference, ScriptureSettings } from './types';
import { BibleDataLoader } from './bible-data-loader';
import { CalloutFormatter } from './callout-formatter';
import {
	compareReferencesByBookOrder,
	normalizeScriptureListSource,
} from './scripture-list-normalization';
import { resolveExistingScriptureTarget, resolveScriptureLink } from './scripture-link';
import { openListEditor, replaceListSource } from './scripture-list-editor';
import type { ScriptureListRenderContext } from './scripture-list-editor';
import { copyListCallout, pasteListReferences } from './scripture-list-clipboard';
import type { ScriptureSidebarNavigationTarget } from './scripture-sidebar-state';

type ScriptureListButtonPosition = 'top' | 'bottom' | 'inline';
type ScriptureListAction = 'edit' | 'add' | 'paste';
export interface ScriptureListRendererCallbacks {
	onOpenInSidebar?: (target: ScriptureSidebarNavigationTarget) => Promise<void>;
}

export class ScriptureListRenderer {
	private static readonly FOLD_STATE_KEY = 'scripture-plugin:scripture-list-fold-state';
	private app: App;
	private dataLoader: BibleDataLoader;
	private calloutFormatter: CalloutFormatter;
	private settings: ScriptureSettings;
	private readonly defaultTranslation: string;
	private callbacks: ScriptureListRendererCallbacks;

	constructor(
		app: App,
		dataLoader: BibleDataLoader,
		calloutFormatter: CalloutFormatter,
		settings: ScriptureSettings,
		callbacks: ScriptureListRendererCallbacks = {},
	) {
		this.app = app;
		this.dataLoader = dataLoader;
		this.calloutFormatter = calloutFormatter;
		this.settings = settings;
		// Paste resolves implicit references with the default used to render this list.
		this.defaultTranslation = settings.defaultTranslation;
		this.callbacks = callbacks;
	}

	async normalizeCodeBlockSource(
		source: string,
		processedReferences: ProcessedReference[],
		renderContext?: ScriptureListRenderContext
	): Promise<void> {
		if (!renderContext) {
			return;
		}

		const normalizedSource = normalizeScriptureListSource(source, processedReferences, this.settings);
		if (normalizedSource === source) {
			return;
		}

		try {
			const didNormalize = await replaceListSource(this.app, renderContext, source, normalizedSource);
			if (didNormalize) {
				renderContext.source = normalizedSource;
			}
		} catch (error) {
			console.error('Failed to normalize scriptureList source:', error);
		}
	}

	/**
	 * Generate HTML table from processed references
	 */
	async renderTable(container: HTMLElement, processedReferences: ProcessedReference[], renderContext?: ScriptureListRenderContext): Promise<void> {
		// Add wrapper for positioning
		const wrapper = container.createDiv({ cls: 'scripture-list-wrapper' });

		// Add edit button at the top right
		if (renderContext) {
			this.renderListActionButtons(wrapper, renderContext, 'top');
		}

		// Group by testament
		const oldTestament = processedReferences.filter(r => r.testament === 'OLD');
		const newTestament = processedReferences.filter(r => r.testament === 'NEW');
		const unknownTestament = processedReferences.filter(r => !r.testament);

		// Sort each testament group by book order, then chapter, then verse
		oldTestament.sort(compareReferencesByBookOrder);
		newTestament.sort(compareReferencesByBookOrder);
		unknownTestament.sort(compareReferencesByBookOrder);

		// Render Old Testament section
		if (oldTestament.length > 0) {
			this.renderTestamentSection(wrapper, 'Old Testament', oldTestament, renderContext);
		}

		// Render New Testament section
		if (newTestament.length > 0) {
			this.renderTestamentSection(wrapper, 'New Testament', newTestament, renderContext);
		}

		// Render unknown testament section
		if (unknownTestament.length > 0) {
			this.renderTestamentSection(wrapper, 'Other', unknownTestament, renderContext);
		}

		// Add edit button at the bottom right
		if (renderContext) {
			this.renderListActionButtons(wrapper, renderContext, 'bottom');
		}
	}

	/**
	 * Render a collapsible testament section with h6 header
	 */
	private renderTestamentSection(container: HTMLElement, testamentName: string, references: ProcessedReference[], renderContext?: ScriptureListRenderContext): void {
		const section = container.createDiv({ cls: 'scripture-list-testament-section' });

		// Create h6 header
		const header = section.createEl('h6', { cls: 'scripture-list-testament-header' });

		// Add testament name
		header.createSpan({ text: testamentName });

		// Add collapse indicator icon right after the text
		const indicator = header.createSpan({ cls: 'collapse-indicator' });

		// Create table
		const table = section.createEl('table', { cls: 'scripture-list-table' });

		const foldStateKey = this.getFoldStateKey(renderContext, testamentName);
		let isExpanded = this.getStoredFoldState(foldStateKey);
		table.toggleClass('scripture-list-collapsed', !isExpanded);
		setIcon(indicator, isExpanded ? 'chevron-down' : 'chevron-right');

		const tbody = table.createEl('tbody');

		// Render reference rows
		for (const ref of references) {
			const rowClasses = ['scripture-list-row'];
			if (ref.highlighted) {
				rowClasses.push('scripture-list-row-highlighted');
			}

			const row = tbody.createEl('tr', { cls: rowClasses.join(' ') });

			// Reference column
			const refCell = row.createEl('td', { cls: 'scripture-list-reference-cell' });

			if (!ref.error && ref.verses) {
				this.renderReferenceLink(refCell, ref, renderContext?.sourcePath || '');
			} else {
				refCell.textContent = ref.parsedReference;
			}

			// Text column
			const textCell = row.createEl('td', { cls: 'scripture-list-text-cell' });

			if (ref.error) {
				textCell.createSpan({ cls: 'scripture-list-error', text: `❌ ${ref.error}` });
			} else if (ref.verses) {
				textCell.textContent = this.formatVerseText(ref.verses);
			}

			// Copy button column
			const copyCell = row.createEl('td', { cls: 'scripture-list-copy-cell' });

			if (!ref.error && ref.verses) {
				this.renderCopyButton(copyCell, ref);
			}
		}

		// Add collapse/expand functionality
		header.addEventListener('click', () => {
			isExpanded = !isExpanded;
			table.toggleClass('scripture-list-collapsed', !isExpanded);
			indicator.empty();
			setIcon(indicator, isExpanded ? 'chevron-down' : 'chevron-right');
			this.storeFoldState(foldStateKey, isExpanded);
		});
	}

	/**
	 * Render reference as a clickable link to chapter note
	 */
	private renderReferenceLink(cell: HTMLElement, ref: ProcessedReference, sourcePath: string): void {
		if (!ref.verses || ref.verses.length === 0) {
			cell.textContent = ref.parsedReference;
			return;
		}

		const firstVerse = ref.verses[0];
		if (!firstVerse) return;
		const bookName = firstVerse.book;
		const chapter = firstVerse.chapter;
		const verse = firstVerse.verse;

		const resolution = resolveScriptureLink(
			this.settings,
			ref.translation,
			bookName,
			chapter,
			ref.isChapterReference ? undefined : verse,
		);
		const sidebarTarget = ref.bookId ? {
			bookId: ref.bookId,
			chapter,
			anchorVerse: verse,
		} : null;
		const openInSidebar = this.callbacks.onOpenInSidebar;
		const canOpenInSidebar = this.settings.scriptureListReferenceAction === 'sidebar'
			&& !!openInSidebar
			&& !!sidebarTarget;
		if (!resolution.target && !canOpenInSidebar) {
			cell.textContent = ref.parsedReference;
			return;
		}
		const linkTarget = resolution.target;
		// Sidebar links must not look like Obsidian internal links: its delegated
		// handler can open the chapter note before this link's click handler runs.
		const attributes: Record<string, string> = {
			href: canOpenInSidebar ? '#' : linkTarget || '#',
			title: canOpenInSidebar ? 'Open in Scripture sidebar' : 'Open Scripture note',
		};
		if (linkTarget && !canOpenInSidebar) {
			attributes['data-href'] = linkTarget;
			attributes.target = '_blank';
			attributes.rel = 'noopener';
		}

		// Create clickable link
		const link = cell.createEl('a', {
			cls: canOpenInSidebar ? 'scripture-list-sidebar-link' : 'internal-link',
			attr: attributes,
		});
		link.textContent = ref.parsedReference;
		if (canOpenInSidebar) {
			const consumeSidebarPointerEvent = (event: MouseEvent | PointerEvent) => {
				event.preventDefault();
				event.stopPropagation();
				event.stopImmediatePropagation();
			};
			link.addEventListener('pointerdown', consumeSidebarPointerEvent);
			link.addEventListener('mousedown', consumeSidebarPointerEvent);
		}

		// Handle click to navigate within Obsidian
		link.addEventListener('click', (e) => {
			const openInNewLeaf = e.metaKey || e.ctrlKey;
			if (canOpenInSidebar) {
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
				if (!openInNewLeaf || !linkTarget) {
					if (openInSidebar && sidebarTarget) {
						void openInSidebar(sidebarTarget).catch(error => {
							console.error('Failed to open Scripture list reference in sidebar:', error);
							new Notice('Unable to open this reference in the Scripture sidebar');
						});
					}
					return;
				}
			}
			if (!linkTarget) return;
			e.preventDefault();
			const existingTarget = resolveExistingScriptureTarget(
				linkTarget,
				sourcePath,
				(linkpath, linkSourcePath) => this.app.metadataCache.getFirstLinkpathDest(linkpath, linkSourcePath),
			);
			if (!existingTarget) {
				new Notice(`Scripture note not found: ${linkTarget}`);
				return;
			}
			void this.app.workspace.openLinkText(existingTarget, sourcePath, openInNewLeaf, { active: true });
		});
	}

	/**
	 * Format verse text for display in table
	 */
	private formatVerseText(verses: BibleVerse[]): string {
		let formattedText = '';

		for (let i = 0; i < verses.length; i++) {
			const verse = verses[i];
			if (!verse) continue;
			const verseText = verse.content.join('\n');

			if (i === 0) {
				formattedText = verseText;
				continue;
			}

			if (verse.newParagraph) {
				formattedText += `\n\n${verseText}`;
				continue;
			}

			if (verse.poetry || verses[i - 1]?.poetry) {
				formattedText += `\n${verseText}`;
				continue;
			}

			formattedText += ` ${verseText}`;
		}

		return formattedText;
	}

	private getFoldStateKey(renderContext: ScriptureListRenderContext | undefined, testamentName: string): string {
		const sourcePath = renderContext?.sourcePath ?? 'unknown-source';
		const lineStart = renderContext?.getSectionInfo()?.lineStart ?? -1;
		return `${sourcePath}:${lineStart}:${testamentName}`;
	}

	private getStoredFoldState(foldStateKey: string): boolean {
		try {
			const rawState = this.getLocalStorage()?.getItem(ScriptureListRenderer.FOLD_STATE_KEY);
			if (!rawState) {
				return true;
			}

			const parsedState = JSON.parse(rawState) as Record<string, boolean>;
			return parsedState[foldStateKey] ?? true;
		} catch (error) {
			console.error('Failed to read scripture list fold state:', error);
			return true;
		}
	}

	private storeFoldState(foldStateKey: string, isExpanded: boolean): void {
		try {
			const storage = this.getLocalStorage();
			if (!storage) return;
			const rawState = storage.getItem(ScriptureListRenderer.FOLD_STATE_KEY);
			const parsedState = rawState ? JSON.parse(rawState) as Record<string, boolean> : {};
			parsedState[foldStateKey] = isExpanded;
			storage.setItem(
				ScriptureListRenderer.FOLD_STATE_KEY,
				JSON.stringify(parsedState)
			);
		} catch (error) {
			console.error('Failed to save scripture list fold state:', error);
		}
	}

	/**
	 * Render edit button to switch to source mode
	 */
	public renderEmptyState(container: HTMLElement, renderContext?: ScriptureListRenderContext): void {
		const wrapper = container.createDiv({ cls: 'scripture-list-wrapper' });
		const emptyMessage = wrapper.createDiv({ cls: 'scripture-list-empty' });
		emptyMessage.textContent = 'No references provided';

		if (renderContext) {
			this.renderListActionButtons(wrapper, renderContext, 'inline');
		}
	}

	private renderListActionButtons(
		container: HTMLElement,
		renderContext: ScriptureListRenderContext,
		position: ScriptureListButtonPosition
	): void {
		const buttonContainer = container.createEl('div', {
			cls: `scripture-list-edit-container scripture-list-edit-${position}`
		});

		this.renderListActionButton(buttonContainer, renderContext, 'edit');
		this.renderListActionButton(buttonContainer, renderContext, 'add');
		this.renderListActionButton(buttonContainer, renderContext, 'paste');
	}

	private renderListActionButton(
		container: HTMLElement,
		renderContext: ScriptureListRenderContext,
		action: ScriptureListAction
	): void {
		const actionConfig = {
			add: {
				ariaLabel: 'Add scripture to list',
				icon: 'plus',
				text: 'Add scripture'
			},
			edit: {
				ariaLabel: 'Edit scripture list',
				icon: 'edit',
				text: 'Edit list'
			},
			paste: {
				ariaLabel: 'Paste scripture from clipboard',
				icon: 'clipboard-paste',
				text: 'Paste scripture'
			}
		}[action];

		const button = container.createEl('button', {
			cls: 'scripture-edit-button',
			attr: {
				'aria-label': actionConfig.ariaLabel
			}
		});

		// Add Lucide icon
		const iconSpan = button.createSpan({ cls: 'scripture-edit-icon' });
		setIcon(iconSpan, actionConfig.icon);

		// Add button text
		button.createSpan({
			text: actionConfig.text,
			cls: 'scripture-edit-text'
		});

		const consumeEditorMouseEvent = (e: MouseEvent | PointerEvent) => {
			e.preventDefault();
			e.stopPropagation();
			e.stopImmediatePropagation();
		};

		button.addEventListener('pointerdown', consumeEditorMouseEvent);
		button.addEventListener('mousedown', consumeEditorMouseEvent);

		button.addEventListener('click', (e) => {
			consumeEditorMouseEvent(e);

			if (action === 'paste') {
				void pasteListReferences(this.app, renderContext, this.settings, this.defaultTranslation, this.dataLoader);
				return;
			}

			window.setTimeout(() => {
				void openListEditor(this.app, renderContext, action);
			}, 0);
		});

	}

	/**
	 * Render copy button
	 */
	private renderCopyButton(cell: HTMLElement, ref: ProcessedReference): void {
		const button = cell.createEl('button', {
			cls: 'scripture-copy-button',
			attr: {
				'aria-label': 'Copy Scripture callout'
			}
		});

		// Add Lucide copy icon
		setIcon(button, 'copy');

		// Handle click
		button.addEventListener('click', () => {
			void copyListCallout(this.calloutFormatter, button, ref);
		});
	}

	private getLocalStorage(): Storage | null {
		return this.app.workspace.containerEl.ownerDocument.defaultView?.localStorage ?? null;
	}
}
