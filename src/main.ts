import { Editor, MarkdownView, Plugin, Notice, WorkspaceLeaf, debounce, normalizePath } from 'obsidian';
import type { ObsidianProtocolData } from 'obsidian';
import { detectReferences } from 'scripture-references';
import { ScriptureModal } from './modal';
import { ScriptureSettingTab } from './settings';
import { CalloutFormatter } from './callout-formatter';
import { BibleDataLoader } from './bible-data-loader';
import { BibleVerseDisplayManager } from './bible-verse-display-manager';
import { BibleChapterNavigator } from './bible-chapter-navigator';
import { parseScriptureListInput } from './scripture-list-parser';
import { lookupScriptureList } from './scripture-list-lookup';
import { ScriptureListRenderer } from './scripture-list-renderer';
import { createScriptureListRenderContext } from './scripture-list-editor';
import { ScriptureNoteSwitcherModal } from './scripture-note-switcher';
import type { ScriptureSettings, BibleVerse, ScriptureAPI, BibleTranslation, ScriptureSidebarSide, ScriptureSidebarState } from './types';
import { resolveScriptureReference } from './verse-lookup';
import type { InsertionTarget } from './callout-formatter';
import { migrateStoredSettings } from './settings-migrations';
import { getBibleNoteChapterReference, getNoteEnabledTranslations } from './bible-note-utils';
import { resolveScriptureLink } from './scripture-link';
import { cloneScriptureSidebarState, createScriptureSidebarState, getScriptureSidebarNavigationTarget, getSidebarDefaultTranslation, parseScriptureSidebarState } from './scripture-sidebar-state';
import type { ScriptureSidebarNavigationTarget } from './scripture-sidebar-state';
import { SCRIPTURE_SIDEBAR_VIEW_TYPE, ScriptureSidebarView } from './scripture-sidebar-view';
import { parseScriptureSidebarUriRequest } from './scripture-sidebar-uri';
import { createScriptureAPI } from './scripture-api';
import { openResolvedScriptureNote } from './scripture-notes';
import { convertScriptureReferencesToLinks } from './scripture-reference-links';
import { registerScriptureLinkInterceptor } from './scripture-link-interceptor';
import { registerScriptureHover } from './scripture-hover';

const SIDEBAR_SEED_KEY = 'scripture-sidebar-seed';

interface SettingController {
	open: () => void;
	openTabById: (id: string) => void;
}

export default class Scripture extends Plugin {
	settings!: ScriptureSettings;
	private calloutFormatter!: CalloutFormatter;
	private dataLoader!: BibleDataLoader;
	private verseDisplayManager!: BibleVerseDisplayManager;
	private chapterNavigator!: BibleChapterNavigator;
	private lastUsedSidebarLeaf: WorkspaceLeaf | null = null;
	private translationConfigSignature = '';
	// Device-local seed for new sidebars; kept in app local storage, not data.json
	private lastSidebarState: ScriptureSidebarState | null = null;
	public api!: ScriptureAPI;

	async onload() {
		await this.loadSettings();
		
		// Initialize components
		this.calloutFormatter = new CalloutFormatter(this.settings);
		this.dataLoader = new BibleDataLoader(this.app);
		this.translationConfigSignature = this.getTranslationConfigSignature();
		this.verseDisplayManager = new BibleVerseDisplayManager(this.app, this.settings);
		this.chapterNavigator = new BibleChapterNavigator(this.app, this.settings);
		registerScriptureLinkInterceptor(this, this.app, () => this.settings,
			target => this.openSidebarNavigationTarget(target));

		registerScriptureHover(this, this.app, this.dataLoader, () => this.settings, () => this.getSidebarTranslation());

		this.registerView(SCRIPTURE_SIDEBAR_VIEW_TYPE, leaf => new ScriptureSidebarView(
			leaf,
			this.dataLoader,
			{
				getSettings: () => this.settings,
				onStateChange: state => this.persistSidebarState(state),
				onUsed: usedLeaf => this.markSidebarUsed(usedLeaf),
				onOpenFromClipboard: () => this.openScriptureSidebarFromClipboard(),
				onOpenSettings: () => this.openPluginSettings(),
			},
		));

		this.addRibbonIcon('book-open-text', 'Open Scripture sidebar', () => {
			void this.openScriptureSidebar();
		});

		this.addCommand({
			id: 'open-scripture-sidebar',
			name: 'Open sidebar',
			icon: 'book-open-text',
			callback: () => void this.openScriptureSidebar(),
		});

		this.addCommand({
			id: 'open-new-scripture-sidebar',
			name: 'Open new sidebar',
			icon: 'book-copy',
			callback: () => void this.openNewScriptureSidebar(),
		});

		this.addCommand({
			id: 'open-current-chapter-in-scripture-sidebar',
			name: 'Open current chapter in sidebar',
			icon: 'panel-right-open',
			checkCallback: checking => {
				const reference = this.getActiveBibleNoteReference();
				if (!reference) return false;
				if (!checking) void this.openCurrentChapterInSidebar(reference.bookId, reference.chapter);
				return true;
			},
		});

		// Register scriptureList codeblock processor
		this.registerMarkdownCodeBlockProcessor('scriptureList', async (source, el, ctx) => {
			const renderContext = createScriptureListRenderContext(el, ctx, source);
			const renderer = new ScriptureListRenderer(
				this.app,
				this.dataLoader,
				this.calloutFormatter,
				this.settings,
				{
					onOpenInSidebar: async target => {
						await this.openSidebarNavigationTarget(target);
					},
				},
			);

			// Parse input
			const references = parseScriptureListInput(source);

			if (references.length === 0) {
				// Empty codeblock - render empty state with edit option
				renderer.renderEmptyState(el, renderContext);
				return;
			}

			// Process references
			const processedReferences = await lookupScriptureList(references, this.settings, this.dataLoader);

			await renderer.normalizeCodeBlockSource(source, processedReferences, renderContext);

			// Render table with section info for edit button
			await renderer.renderTable(el, processedReferences, renderContext);
		});

		this.addCommand({
			id: 'insert-scripture',
			name: 'Insert',
			icon: 'book-plus',
			editorCallback: editor => this.openInsertionModal(editor, 'passage'),
		});

		this.addCommand({
			id: 'insert-scripture-link',
			name: 'Insert link',
			icon: 'link',
			editorCallback: editor => this.openInsertionModal(editor, 'link'),
		});

		this.addCommand({
			id: 'convert-scripture-references-to-wikilinks',
			name: 'Convert references to wikilinks',
			icon: 'links-coming-in',
			editorCallback: (editor: Editor) => {
				const hasSelection = editor.somethingSelected();
				const from = hasSelection ? editor.getCursor('from') : { line: 0, ch: 0 };
				const to = hasSelection ? editor.getCursor('to') : editor.offsetToPos(editor.getValue().length);
				const source = editor.getRange(from, to);
				const result = convertScriptureReferencesToLinks(source, this.settings);

				if (result.count === 0) {
					new Notice('No Scripture references to convert');
					return;
				}

				editor.transaction({ changes: [{ from, to, text: result.text }] });
				new Notice(`Converted ${result.count} Scripture ${result.count === 1 ? 'reference' : 'references'}`);
			},
		});

		// Add command to navigate between Bible chapter translations
		this.addCommand({
			id: 'open-chapter-in-translation',
			name: 'Open chapter in other translation',
			icon: 'book-open',
			checkCallback: (checking: boolean) => {
				// Only enable command when a Bible chapter note is open
				if (this.chapterNavigator.canNavigate()) {
					if (!checking) {
						this.chapterNavigator.openTranslationSelector();
					}
					return true;
				}
				return false;
			}
		});

		// Add command to open scripture notes (quick-switcher style)
		this.addCommand({
			id: 'open-scripture-note',
			name: 'Open note',
			icon: 'search',
			callback: () => {
				const noteTranslations = getNoteEnabledTranslations(this.settings);
				if (noteTranslations.length === 0) {
					new Notice('No translations configured with Scripture notes. Enable "available as notes" in settings.');
					return;
				}

				const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
				const selectedText = activeView?.editor?.getSelection().trim() || '';
				const initialInput = this.extractReferenceFromSelection(selectedText).reference;

				new ScriptureNoteSwitcherModal(
					this.app,
					noteTranslations,
					this.settings.defaultTranslation,
					async (input) => {
						const resolved = await this.api.resolveScriptureNote(input);
						if (!resolved) return null;
						const translationObj = this.settings.translations.find(t => t.name === resolved.translation);
						return {
							reference: resolved.reference,
							translation: resolved.translation,
							translationFullName: translationObj?.fullName || resolved.translation,
							path: resolved.path,
							anchor: resolved.anchor
						};
					},
					async (suggestion, evt) => {
						const newLeaf = evt instanceof KeyboardEvent && (evt.metaKey || evt.ctrlKey);
						await openResolvedScriptureNote(this.app, suggestion.path, suggestion.anchor, newLeaf);
					},
					initialInput
				).open();
			}
		});

		// Add command to open scripture note from clipboard
		this.addCommand({
			id: 'open-scripture-from-clipboard',
			name: 'Open from clipboard',
			icon: 'clipboard-paste',
			callback: async () => {
				const noteTranslations = getNoteEnabledTranslations(this.settings);
				if (noteTranslations.length === 0) {
					new Notice('No translations configured with Scripture notes. Enable "available as notes" in settings.');
					return;
				}

				let clipboardText: string;
				try {
					clipboardText = await navigator.clipboard.readText();
				} catch {
					new Notice('Unable to read clipboard');
					return;
				}

				if (!clipboardText.trim()) {
					new Notice('Clipboard is empty');
					return;
				}

				const success = await this.api.openScriptureNote(clipboardText.trim());
				if (!success) {
					new Notice('No valid Scripture reference found in clipboard');
				}
			}
		});

		this.addCommand({
			id: 'open-scripture-sidebar-from-clipboard',
			name: 'Open sidebar from clipboard',
			icon: 'clipboard-paste',
			callback: () => void this.openScriptureSidebarFromClipboard(),
		});

		// Add command to toggle verse number visibility
		this.addCommand({
			id: 'toggle-verse-numbers',
			name: 'Toggle verse numbers',
			callback: () => {
				const displayName = this.verseDisplayManager.toggleVerseNumbers();
				this.refreshSidebarVerseDisplay();
				void this.saveSettings();
				new Notice(`Verse numbers: ${displayName}`);
			}
		});

		// Add command to show first verse only
		this.addCommand({
			id: 'show-first-verse-only',
			name: 'Show first verse only',
			callback: () => {
				const displayName = this.verseDisplayManager.showFirstVerseOnly();
				this.refreshSidebarVerseDisplay();
				void this.saveSettings();
				new Notice(`Verse numbers: ${displayName}`);
			}
		});

		// Add command to show all verse numbers
		this.addCommand({
			id: 'show-all-verse-numbers',
			name: 'Show all verse numbers',
			callback: () => {
				const displayName = this.verseDisplayManager.showAllVerseNumbers();
				this.refreshSidebarVerseDisplay();
				void this.saveSettings();
				new Notice(`Verse numbers: ${displayName}`);
			}
		});

		// Wait for Obsidian to mount replacement views, and cancel pending work on unload.
		let verseTimer: number | undefined;
		const scheduleVerseDisplay = () => {
			window.clearTimeout(verseTimer);
			verseTimer = window.setTimeout(() => this.verseDisplayManager.applyVerseDisplayToOpenFiles(), 100);
		};
		this.register(() => window.clearTimeout(verseTimer));

		this.registerEvent(this.app.workspace.on('file-open', scheduleVerseDisplay));

		this.registerEvent(
			this.app.workspace.on('layout-change', () => {
				scheduleVerseDisplay();
				this.refreshSidebarSides();
			})
		);

		this.registerEvent(
			this.app.workspace.on('active-leaf-change', (leaf) => {
				if (leaf?.view instanceof ScriptureSidebarView) this.markSidebarUsed(leaf);
			})
		);

		// Add settings tab
		const settingTab = new ScriptureSettingTab(this.app, this);
		this.addSettingTab(settingTab);
		// Obsidian 1.15 builds the tab's rows when it is registered, before the vault is indexed,
		// and keeps them until update(). Refresh once files are known and when they change, so
		// translation problems such as a missing file stay accurate.
		const refreshSettingTab = debounce(() => settingTab.update(), 500, true);
		this.app.workspace.onLayoutReady(() => {
			// Style Settings can retain the previous stylesheet's controls after a plugin update.
			this.app.workspace.trigger('parse-style-settings');
			settingTab.update();
			this.registerEvent(this.app.vault.on('create', refreshSettingTab));
			this.registerEvent(this.app.vault.on('delete', refreshSettingTab));
			this.registerEvent(this.app.vault.on('rename', refreshSettingTab));
		});
		
		// Apply verse display to any Bible notes that are already open
		const startupTimer = window.setTimeout(() => {
			this.verseDisplayManager.applyVerseDisplayToOpenFiles();
		}, 1000);
		this.register(() => window.clearTimeout(startupTimer));

		// Initialize and expose the public API
		this.initializeAPI();
	}

	onunload(): void {
		this.verseDisplayManager?.restoreOpenFiles();
		this.lastUsedSidebarLeaf = null;
	}

	async loadSettings(): Promise<void> {
		const migration = migrateStoredSettings(await this.loadData(), normalizePath);
		this.settings = migration.settings;
		const seed: unknown = this.app.loadLocalStorage(SIDEBAR_SEED_KEY) ?? migration.legacySidebarState;
		this.lastSidebarState = seed ? parseScriptureSidebarState(seed, this.settings) : null;
		if (migration.didMigrate) {
			// Saving writes data.json without the old keys.
			await this.saveSettings();
			new Notice('Scripture settings were updated to a new format.');
		}
	}

	async saveSettings(): Promise<void> {
		if (!this.settings.translations.some(translation => translation.name === this.settings.sidebarDefaultTranslation)) {
			this.settings.sidebarDefaultTranslation = getSidebarDefaultTranslation(this.settings);
		}
		const translationConfigSignature = this.getTranslationConfigSignature();
		if (this.dataLoader && translationConfigSignature !== this.translationConfigSignature) {
			this.dataLoader.clearCache();
			this.translationConfigSignature = translationConfigSignature;
		}
		await this.saveData(this.settings);
		
		// Update components when settings change
		this.updateComponentSettings();
	}

	// Obsidian has no public API to open a plugin's settings tab, so probe for the app's setting controller
	private openPluginSettings(): void {
		const { setting } = this.app as unknown as { setting?: Partial<SettingController> };
		if (typeof setting?.open === 'function' && typeof setting.openTabById === 'function') {
			setting.open();
			setting.openTabById(this.manifest.id);
			return;
		}
		new Notice('Open Scripture in the settings window to change these defaults.');
	}

	private updateComponentSettings(): void {
		if (this.calloutFormatter) {
			this.calloutFormatter.updateSettings(this.settings);
		}
		if (this.verseDisplayManager) {
			this.verseDisplayManager.updateSettings(this.settings);
		}
		if (this.chapterNavigator) {
			this.chapterNavigator.updateSettings(this.settings);
		}
		this.getSidebarViews().forEach(({ view }) => view.updateSettings());
	}

	private getTranslationConfigSignature(): string {
		return JSON.stringify(this.settings.translations.map(translation => ({
			name: translation.name,
			filePath: translation.filePath,
		})));
	}

	refreshVerseDisplay(): void {
		this.verseDisplayManager.applyVerseDisplayToOpenFiles();
		this.refreshSidebarVerseDisplay();
	}

	private getSidebarViews(): Array<{ leaf: WorkspaceLeaf; view: ScriptureSidebarView }> {
		return this.app.workspace.getLeavesOfType(SCRIPTURE_SIDEBAR_VIEW_TYPE)
			.flatMap(leaf => leaf.view instanceof ScriptureSidebarView ? [{ leaf, view: leaf.view }] : []);
	}

	private refreshSidebarVerseDisplay(): void {
		this.getSidebarViews().forEach(({ view }) => view.updateVerseDisplay());
	}

	private getSidebarLeafState(leaf: WorkspaceLeaf): ScriptureSidebarState | null {
		if (leaf.view instanceof ScriptureSidebarView) return leaf.view.getSidebarState();
		const state = leaf.getViewState().state;
		if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
		if (typeof state.lastUsedAt !== 'number') return null;
		return parseScriptureSidebarState(state, this.settings);
	}

	private getMostRecentSidebarLeaf(): WorkspaceLeaf | null {
		const leaves = this.app.workspace.getLeavesOfType(SCRIPTURE_SIDEBAR_VIEW_TYPE);
		if (this.lastUsedSidebarLeaf && leaves.includes(this.lastUsedSidebarLeaf)) {
			return this.lastUsedSidebarLeaf;
		}

		const mostRecent = leaves.sort((left, right) =>
			(this.getSidebarLeafState(right)?.lastUsedAt || 0) - (this.getSidebarLeafState(left)?.lastUsedAt || 0)
		)[0] || null;
		this.lastUsedSidebarLeaf = mostRecent;
		return mostRecent;
	}

	private async getMostRecentSidebar(): Promise<{ leaf: WorkspaceLeaf; view: ScriptureSidebarView } | null> {
		const leaf = this.getMostRecentSidebarLeaf();
		if (!leaf) return null;
		await this.app.workspace.revealLeaf(leaf);
		await leaf.loadIfDeferred();
		if (!(leaf.view instanceof ScriptureSidebarView)) return null;
		this.lastUsedSidebarLeaf = leaf;
		return { leaf, view: leaf.view };
	}

	private markSidebarUsed(leaf: WorkspaceLeaf): void {
		if (leaf.view instanceof ScriptureSidebarView) this.lastUsedSidebarLeaf = leaf;
	}

	private persistSidebarState(state: ScriptureSidebarState): void {
		if (!this.lastSidebarState || state.lastUsedAt >= this.lastSidebarState.lastUsedAt) {
			this.lastSidebarState = { ...state };
			this.app.saveLocalStorage(SIDEBAR_SEED_KEY, this.lastSidebarState);
		}
		this.app.workspace.requestSaveLayout();
	}

	private async openScriptureSidebar(): Promise<void> {
		const existing = await this.getMostRecentSidebar();
		if (existing) {
			existing.view.activate();
			return;
		}
		const state = this.lastSidebarState
			? createScriptureSidebarState(this.settings, this.lastSidebarState)
			: createScriptureSidebarState(this.settings);
		await this.createSidebar(state, false);
	}

	private async openNewScriptureSidebar(): Promise<void> {
		const existing = await this.getMostRecentSidebar();
		const source = existing?.view.getSidebarState() || this.lastSidebarState;
		const state = source
			? cloneScriptureSidebarState(this.settings, source)
			: createScriptureSidebarState(this.settings);
		await this.createSidebar(state, true);
	}

	private async openCurrentChapterInSidebar(bookId: string, chapter: number): Promise<void> {
		await this.openSidebarNavigationTarget({ bookId, chapter, anchorVerse: 1 });
	}

	private async openSidebarNavigationTarget(
		target: ScriptureSidebarNavigationTarget,
		options: { newSidebar?: boolean; translation?: string } = {},
	): Promise<boolean> {
		const existing = await this.getMostRecentSidebar();
		if (existing && !options.newSidebar) {
			await existing.view.navigateToReference(target, options.translation);
			return true;
		}

		const state = existing && options.newSidebar
			? cloneScriptureSidebarState(this.settings, existing.view.getSidebarState())
			: createScriptureSidebarState(this.settings, {
				translation: getSidebarDefaultTranslation(this.settings),
				side: this.lastSidebarState?.side || 'right',
			});
		state.translation = options.translation || state.translation;
		state.bookId = target.bookId;
		state.chapter = target.chapter;
		state.anchorVerse = target.anchorVerse;
		state.anchorOffset = 0;
		return this.createSidebar(state, !!options.newSidebar);
	}

	private getSidebarTranslation(requestedTranslation?: string): BibleTranslation | null {
		if (requestedTranslation) {
			return this.settings.translations.find(translation =>
				translation.name.toUpperCase() === requestedTranslation.toUpperCase()
			) || null;
		}

		const recentLeaf = this.getMostRecentSidebarLeaf();
		const recentTranslation = recentLeaf ? this.getSidebarLeafState(recentLeaf)?.translation : undefined;
		const preferredName = recentTranslation || getSidebarDefaultTranslation(this.settings);
		return this.settings.translations.find(translation => translation.name === preferredName)
			|| this.settings.translations[0]
			|| null;
	}

	private async openScriptureReferenceInSidebar(
		input: string,
		options: { newSidebar?: boolean; translation?: string } = {},
	): Promise<boolean> {
		const parsed = this.api.parseScriptureReference(input);
		const requestedTranslation = options.translation || parsed.translation || undefined;
		const translation = this.getSidebarTranslation(requestedTranslation);
		if (!translation) {
			new Notice(requestedTranslation
				? `Translation not configured: ${requestedTranslation}`
				: 'No Scripture translations are configured');
			return false;
		}

		try {
			const resolved = await resolveScriptureReference(this.dataLoader, translation, parsed.reference);
			const target = getScriptureSidebarNavigationTarget(resolved);
			if (!target) {
				new Notice('Reference not found or invalid format');
				return false;
			}

			return this.openSidebarNavigationTarget(target, {
				newSidebar: options.newSidebar,
				translation: requestedTranslation ? translation.name : undefined,
			});
		} catch (error) {
			console.error('Failed to open Scripture reference in sidebar:', error);
			new Notice('Unable to load this Scripture reference');
			return false;
		}
	}

	private async openScriptureSidebarFromClipboard(): Promise<void> {
		let clipboardText: string;
		try {
			clipboardText = await navigator.clipboard.readText();
		} catch {
			new Notice('Unable to read clipboard');
			return;
		}

		if (!clipboardText.trim()) {
			new Notice('Clipboard is empty');
			return;
		}

		await this.openScriptureReferenceInSidebar(clipboardText.trim());
	}

	private waitForLayoutReady(): Promise<void> {
		if (this.app.workspace.layoutReady) return Promise.resolve();
		return new Promise(resolve => this.app.workspace.onLayoutReady(resolve));
	}

	private async createSidebar(state: ScriptureSidebarState, split: boolean): Promise<boolean> {
		const leaf = state.side === 'left'
			? this.app.workspace.getLeftLeaf(split)
			: this.app.workspace.getRightLeaf(split);
		if (!leaf) {
			new Notice('Unable to create Scripture sidebar');
			return false;
		}
		await leaf.setViewState({ type: SCRIPTURE_SIDEBAR_VIEW_TYPE, active: true, state: { ...state } });
		await this.app.workspace.revealLeaf(leaf);
		await leaf.loadIfDeferred();
		if (leaf.view instanceof ScriptureSidebarView) {
			this.lastUsedSidebarLeaf = leaf;
			leaf.view.activate();
		}
		return true;
	}

	private getActiveBibleNoteReference(): { bookId: string; chapter: number } | null {
		const file = this.app.workspace.getActiveFile();
		return file ? getBibleNoteChapterReference(this.app, this.settings, file) : null;
	}

	private refreshSidebarSides(): void {
		for (const { leaf, view } of this.getSidebarViews()) {
			const side = this.getLeafSide(leaf);
			if (side) view.setSide(side);
		}
	}

	private getLeafSide(leaf: WorkspaceLeaf): ScriptureSidebarSide | null {
		let item: unknown = leaf.parent;
		while (item && typeof item === 'object') {
			if (item === this.app.workspace.leftSplit) return 'left';
			if (item === this.app.workspace.rightSplit) return 'right';
			item = (item as { parent?: unknown }).parent;
		}
		return null;
	}

	private openInsertionModal(editor: Editor, mode: 'passage' | 'link'): void {
		if (!this.settings.translations.length) {
			new Notice('No translations configured. Please add translations in plugin settings.');
			return;
		}
		const selectedText = editor.getSelection();
		const selection = this.extractReferenceFromSelection(selectedText);
		const target = this.getInsertionTarget(editor, selectedText);
		new ScriptureModal(this.app, this.dataLoader, this.settings, mode, selection,
			(reference, verses, translation, verseNumbers, format, referenceFormat) => {
				if (mode === 'passage' && format === 'plain-text') {
					this.calloutFormatter.insertPlainText(editor, verses, verseNumbers, target);
					return;
				}
				this.notifyLinkFallback(verses, translation);
				if (mode === 'link') {
					this.calloutFormatter.insertScriptureLink(editor, reference, verses, translation, referenceFormat, target);
				} else {
					this.calloutFormatter.insertScriptureCallout(editor, reference, verses, translation, verseNumbers, referenceFormat, target);
				}
			},
		).open();
	}

	private notifyLinkFallback(verses: BibleVerse[], translation: string): void {
		const firstVerse = verses[0];
		if (!firstVerse) return;
		const resolution = resolveScriptureLink(this.settings, translation, firstVerse.book, firstVerse.chapter, firstVerse.verse);
		if (resolution.warning) new Notice(resolution.warning);
	}

	private getInsertionTarget(editor: Editor, selectedText: string): InsertionTarget {
		if (selectedText.trim()) {
			return {
				from: editor.getCursor('from'),
				to: editor.getCursor('to')
			};
		}

		const cursor = editor.getCursor();
		return {
			from: cursor,
			to: cursor
		};
	}

	private extractReferenceFromSelection(selectedText: string): { reference: string; translation: string | null; cursorPosition?: 'start' | 'end' } {
		const trimmedText = selectedText.trim();

		// Only check for references if the selection is reasonable length (not a whole document)
		if (!trimmedText || selectedText.length > 100 || selectedText.includes('\n')) {
			return { reference: '', translation: null };
		}

		try {
			if (Array.from(detectReferences(trimmedText)).length) {
				return this.api.parseScriptureReference(trimmedText);
			}
		} catch {
			return { reference: '', translation: null };
		}

		if (this.isChapterVerseOnlyReference(trimmedText)) {
			const reference = selectedText.startsWith(' ') ? selectedText : ` ${trimmedText}`;
			return { reference, translation: null, cursorPosition: 'start' };
		}

		return { reference: '', translation: null };
	}

	private isChapterVerseOnlyReference(text: string): boolean {
		return /^\d{1,3}:\d{1,3}(?:\s*[-–—]\s*(?:\d{1,3}:)?\d{1,3})?$/.test(text);
	}

	private initializeAPI(): void {
		this.api = createScriptureAPI(this.app, this.dataLoader, this.calloutFormatter, () => this.settings);

		const openScriptureNoteHandler = async (params: ObsidianProtocolData): Promise<void> => {
			const input = params.reference || params.ref || params.q || '';
			if (!input) {
				new Notice('Missing reference parameter');
				return;
			}

			await this.waitForLayoutReady();
			const openInNewLeaf = params.newLeaf === '1' || params.newLeaf === 'true';
			await this.api.openScriptureNote(input, { openInNewLeaf });
		};
		this.registerObsidianProtocolHandler('open-scripture-note', openScriptureNoteHandler);
		this.registerObsidianProtocolHandler('scripture/open-scripture-note', openScriptureNoteHandler);

		const openScriptureSidebarHandler = async (params: ObsidianProtocolData): Promise<void> => {
			const request = parseScriptureSidebarUriRequest(params);
			if (!request.reference) {
				new Notice('Missing reference parameter');
				return;
			}

			await this.waitForLayoutReady();
			await this.openScriptureReferenceInSidebar(request.reference, {
				newSidebar: request.newSidebar,
				translation: request.translation,
			});
		};
		this.registerObsidianProtocolHandler('open-scripture-sidebar', openScriptureSidebarHandler);
		this.registerObsidianProtocolHandler('scripture/open-scripture-sidebar', openScriptureSidebarHandler);
	}
}
