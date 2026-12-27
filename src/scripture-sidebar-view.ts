import { renderScripturePassage } from './scripture-passage-renderer';
import { ItemView, Menu, Notice, WorkspaceLeaf, setIcon } from 'obsidian';
import type { BibleBook, BibleChapter, BibleData, BibleVerseData, BibleTranslation, ScriptureSettings, ScriptureSidebarSide, ScriptureSidebarState } from './types';
import { BibleDataLoader } from './bible-data-loader';
import { createScriptureSidebarState, getScriptureSidebarNavigationTarget, parseScriptureSidebarState } from './scripture-sidebar-state';
import type { ScriptureSidebarNavigationTarget } from './scripture-sidebar-state';
import { resolveScriptureReference } from './verse-lookup';
import { ScriptureReferenceInputSuggest } from './scripture-reference-input-suggest';
import { orderTranslations } from './translation-order';
import { registerSidebarAdd } from './sidebar-add';
import { createSidebarToolbar } from './sidebar-toolbar';
import { selectedVerses } from './sidebar-selection';
import { formatSidebarCopy, plainReference, shortReference, sidebarCopyNotice, sidebarListReference } from './sidebar-copy';
import type { CopyAction } from './sidebar-copy';
import { resolveScriptureLink } from './scripture-link';
import { createReadingPreferences } from './sidebar-preferences';
import { createSidebarHistory } from './sidebar-history';
import { calculateScrollPastEndSpacerHeight } from './sidebar-scroll-past-end';

export const SCRIPTURE_SIDEBAR_VIEW_TYPE = 'scripture-sidebar';

interface ChapterLink { book: BibleBook; chapter: BibleChapter }

interface ScriptureSidebarCallbacks {
	getSettings: () => ScriptureSettings;
	onStateChange: (state: ScriptureSidebarState) => void;
	onUsed: (leaf: WorkspaceLeaf) => void;
	onOpenFromClipboard: () => Promise<void>;
	onOpenSettings: () => void;
}

export class ScriptureSidebarView extends ItemView {
	private readonly dataLoader: BibleDataLoader;
	private readonly callbacks: ScriptureSidebarCallbacks;
	private state: ScriptureSidebarState;
	private readingEl!: HTMLElement;
	private preferences!: ReturnType<typeof createReadingPreferences>;
	private history = createSidebarHistory();
	private chapter: BibleChapter | null = null;
	private pendingAnchor = false;
	private translationButton!: HTMLButtonElement;
	private actions!: ReturnType<typeof createSidebarToolbar>;
	private listAction!: ReturnType<typeof registerSidebarAdd>;
	private selection: BibleVerseData[] = [];
	private scrollPastEndEl: HTMLElement | null = null;
	private scrollPastEndObserver: ResizeObserver | null = null;
	private referenceInputEl!: HTMLInputElement;
	private referenceSuggest: ScriptureReferenceInputSuggest | null = null;
	private translationMenu: Menu | null = null;
	private opened = false;
	private renderVersion = 0;
	private persistTimer: number | null = null;
	private lastLoadError = '';

	constructor(
		leaf: WorkspaceLeaf,
		dataLoader: BibleDataLoader,
		callbacks: ScriptureSidebarCallbacks,
	) {
		super(leaf);
		this.dataLoader = dataLoader;
		this.callbacks = callbacks;
		this.state = createScriptureSidebarState(callbacks.getSettings());
	}

	getViewType(): string {
		return SCRIPTURE_SIDEBAR_VIEW_TYPE;
	}

	private displayText = 'Scripture sidebar';

	getDisplayText(): string {
		return this.displayText;
	}

	private refreshTabTitle(): void {
		const { leftSplit, rightSplit } = this.app.workspace;
		const root = this.leaf.getRoot();
		const reference = this.referenceInputEl.dataset.canonicalReference;
		const title = reference && root !== leftSplit && root !== rightSplit
			? `${reference}, ${this.translationButton.textContent}`
			: 'Scripture sidebar';
		if (title === this.displayText) return;
		this.displayText = title;
		// Obsidian caches the tab label and doesn't expose its refresh in the public types.
		const leaf = this.leaf as WorkspaceLeaf & { updateHeader?: () => void };
		leaf.updateHeader?.();
	}

	getIcon(): string {
		return 'book-open-text';
	}

	getState(): Record<string, unknown> {
		this.captureScrollAnchor();
		return { ...this.state };
	}

	async setState(state: unknown): Promise<void> {
		this.history = createSidebarHistory();
		this.state = parseScriptureSidebarState(state, this.callbacks.getSettings(), this.state);
		if (this.opened) await this.render(false);
	}

	protected async onOpen(): Promise<void> {
		this.opened = true;
		this.contentEl.addClass('scripture-sidebar-view');
		const header = this.contentEl.createDiv({ cls: 'scripture-sidebar-toolbar' });
		this.referenceInputEl = this.createReferenceInput(header);
		const viewport = this.contentEl.createDiv({ cls: 'scripture-sidebar-viewport' });
		this.readingEl = viewport.createDiv({ cls: 'scripture-sidebar-reading' });
		this.registerDomEvent(this.readingEl, 'scroll', () => {
			this.captureScrollAnchor();
			this.markUsed();
		});
		this.actions = createSidebarToolbar(this.contentEl, viewport, {
			back: () => this.travel('back'),
			forward: () => this.travel('forward'),
			copy: action => void this.copy(action),
			clear: () => this.contentEl.ownerDocument.getSelection()?.removeAllRanges(),
			openFromClipboard: this.callbacks.onOpenFromClipboard,
			addToMenu: menu => this.listAction.addToMenu(menu),
			openSettings: this.callbacks.onOpenSettings,
		});
		this.listAction = registerSidebarAdd(this, this.app, this.actions.add, () => {
			if (!this.chapter?.verses.length) return null;
			const entry = sidebarListReference(this.state.bookId, this.chapter.chapter, this.selection);
			if (!entry) return null;
			const label = shortReference(this.state.bookId, this.chapter.verses, this.selection);
			return { entry, label };
		});
		this.registerDomEvent(this.contentEl.ownerDocument, 'selectionchange', () => this.updateSelection());
		this.registerDomEvent(this.contentEl.ownerDocument, 'keydown', event => {
			if (event.key !== 'Escape' || !this.selection.length) return;
			const selection = this.contentEl.ownerDocument.getSelection();
			if (this.readingEl.contains(selection?.anchorNode ?? null)) {
				event.preventDefault();
				selection?.removeAllRanges();
			}
		});
		this.preferences = createReadingPreferences(this.contentEl, this.actions.preferences, change => {
			this.state = { ...this.state, ...change };
			this.updateVerseDisplay();
			this.markUsed();
		});
		this.registerDomEvent(this.contentEl, 'pointerdown', () => this.markUsed());
		const ViewResizeObserver = this.contentEl.ownerDocument.defaultView?.ResizeObserver;
		if (ViewResizeObserver) {
			this.scrollPastEndObserver = new ViewResizeObserver(() => this.onResize());
		}
		this.registerEvent(this.app.workspace.on('layout-change', () => this.refreshTabTitle()));
		await this.render(false);
	}

	protected onClose(): Promise<void> {
		this.opened = false;
		this.renderVersion++;
		this.scrollPastEndObserver?.disconnect();
		this.scrollPastEndObserver = null;
		this.disposeTranslationMenu();
		this.disposeReferenceSuggest();
		this.captureScrollAnchor();
		this.flushPersist();
		return Promise.resolve();
	}

	getSidebarState(): ScriptureSidebarState {
		this.captureScrollAnchor();
		return { ...this.state };
	}

	getLastUsedAt(): number {
		return this.state.lastUsedAt;
	}

	activate(): void {
		this.markUsed();
	}

	setSide(side: ScriptureSidebarSide): void {
		if (this.state.side === side) return;
		this.state.side = side;
		this.schedulePersist();
	}

	async navigateToChapter(bookId: string, chapter: number): Promise<void> {
		await this.navigateToReference({ bookId, chapter, anchorVerse: 1 });
	}

	async navigateToReference(target: ScriptureSidebarNavigationTarget, translation?: string): Promise<void> {
		this.captureScrollAnchor();
		this.history.record(this.state, target);
		if (translation && this.callbacks.getSettings().translations.some(candidate => candidate.name === translation)) {
			this.state.translation = translation;
		}
		this.state.bookId = target.bookId;
		this.state.chapter = target.chapter;
		this.state.anchorVerse = target.anchorVerse;
		this.state.anchorOffset = 0;
		this.markUsed();
		await this.render(false);
	}

	updateSettings(): void {
		void this.render(true);
	}

	updateVerseDisplay(): void {
		if (!this.readingEl) return;
		this.captureScrollAnchor();
		this.preferences.sync(this.state, this.callbacks.getSettings().readingVerseNumbers);
		this.contentEl.style.setProperty('--scripture-sidebar-scale', String(this.state.textScale / 100));
		this.readingEl.removeClass('bible-numbers-none', 'bible-numbers-first', 'bible-numbers-all');
		this.readingEl.addClass(this.getVerseNumberDisplayClass());
		if (this.chapter) {
			this.pendingAnchor = true;
			this.onResize();
		}
	}

	private travel(direction: 'back' | 'forward'): void {
		this.captureScrollAnchor();
		const entry = this.history[direction](this.state);
		if (!entry) return;
		this.state = { ...this.state, ...entry };
		this.markUsed();
		void this.render(false);
	}

	onResize(): void {
		this.updateScrollPastEnd();
		if (this.pendingAnchor && this.chapter && this.hasReadingLayout()) {
			this.restoreScrollAnchor(this.chapter);
			this.pendingAnchor = false;
		}
	}

	private markUsed(): void {
		this.state.lastUsedAt = Date.now();
		this.callbacks.onUsed(this.leaf);
		this.schedulePersist();
	}

	private async render(preserveAnchor: boolean): Promise<void> {
		if (preserveAnchor) this.captureScrollAnchor();
		this.chapter = null;
		this.referenceInputEl.disabled = true;
		this.actions.link.disabled = true;
		this.listAction.refresh();
		this.updateSelection();
		this.actions.back.disabled = !this.history.canGoBack;
		this.actions.forward.disabled = !this.history.canGoForward;
		this.scrollPastEndObserver?.disconnect();
		this.disposeTranslationMenu();
		this.referenceSuggest?.close();
		const version = ++this.renderVersion;
		const settings = this.callbacks.getSettings();
		const translations = orderTranslations(settings.translations, settings.defaultTranslation);
		const selectedTranslation = translations.find(translation => translation.name === this.state.translation)
			|| translations.find(translation => translation.name === settings.sidebarDefaultTranslation)
			|| translations[0];
		this.state.translation = selectedTranslation?.name || '';

		let bibleData: BibleData | null = null;
		if (selectedTranslation) {
			this.contentEl.setAttribute('aria-busy', 'true');
			bibleData = await this.dataLoader.loadTranslation(selectedTranslation);
			if (version !== this.renderVersion) return;
		}

		this.contentEl.removeAttribute('aria-busy');
		this.readingEl.empty();
		this.readingEl.removeClass('scripture-sidebar-empty');
		this.updateVerseDisplay();
		this.scrollPastEndEl = null;
		this.referenceInputEl.disabled = !selectedTranslation;
		this.referenceInputEl.value = '';
		this.referenceInputEl.dataset.canonicalReference = '';
		this.syncReferenceInputSize(this.referenceInputEl);
		const name = selectedTranslation?.name;
		this.translationButton.setText(name || 'Translation');
		this.translationButton.disabled = !name;
		this.translationButton.setAttribute('aria-label', name ? `Change translation, current ${name}` : 'Choose translation');
		this.translationButton.title = name ? `Change translation (${selectedTranslation?.fullName || name})` : 'Choose translation';

		if (!selectedTranslation) {
			this.renderEmpty('No translations are configured. Add a local Bible JSON file in Scripture settings.');
			this.schedulePersist();
			return;
		}

		if (!bibleData) {
			const errorKey = `${selectedTranslation.name}:${selectedTranslation.filePath}`;
			if (this.lastLoadError !== errorKey) {
				this.lastLoadError = errorKey;
				new Notice(`Unable to load ${selectedTranslation.fullName || selectedTranslation.name}`);
			}
			this.renderEmpty('This translation could not be loaded. Choose another translation or validate its JSON file in settings.');
			this.schedulePersist();
			return;
		}
		this.lastLoadError = '';
		this.renderLoadedChapter(bibleData);
		this.schedulePersist();
	}

	private renderLoadedChapter(bibleData: BibleData): void {
		const referenceInput = this.referenceInputEl;
		const book = bibleData.books.find(candidate => candidate.id === this.state.bookId) || bibleData.books[0];
		if (!book) {
			this.renderEmpty('This translation contains no books.');
			return;
		}
		this.state.bookId = book.id;
		const chapter = book.chapters.find(candidate => candidate.chapter === this.state.chapter) || book.chapters[0];
		if (!chapter) {
			this.renderEmpty(`${book.title} contains no chapters.`);
			return;
		}
		this.state.chapter = chapter.chapter;
		const canonicalReference = `${book.title} ${chapter.chapter}`;
		referenceInput.value = canonicalReference;
		referenceInput.dataset.canonicalReference = canonicalReference;
		this.refreshTabTitle();
		this.syncReferenceInputSize(referenceInput);

		this.chapter = chapter;
		this.actions.setSelection('', canonicalReference);
		this.actions.link.disabled = !chapter.verses.length;
		this.listAction.refresh();
		const readingEl = this.readingEl;
		const adjacent = this.getAdjacentChapters(bibleData, book, chapter);
		this.createChapterLinks(adjacent);
		const readingContent = readingEl.createDiv({ cls: 'scripture-sidebar-reading-content' });
		renderScripturePassage(readingContent, chapter.verses, chapter.heading);
		this.createChapterLinks(adjacent);
		this.scrollPastEndEl = readingEl.createDiv({
			cls: 'scripture-sidebar-scroll-past-end',
			attr: { 'aria-hidden': 'true' },
		});
		this.scrollPastEndObserver?.observe(readingEl);
		this.scrollPastEndObserver?.observe(readingContent);
		this.pendingAnchor = true;
		this.onResize();
		if (this.pendingAnchor) {
			this.readingEl.win.setTimeout(() => {
				if (this.opened && this.pendingAnchor) this.onResize();
			}, 100);
		}
	}

	private getVerseNumberDisplayClass(): string {
		const settings = this.callbacks.getSettings();
		return `bible-numbers-${this.state.verseNumbers ?? settings.readingVerseNumbers}`;
	}

	private updateSelection(): void {
		const verses = this.chapter ? selectedVerses(this.readingEl, this.chapter.verses) : [];
		if (verses.length === this.selection.length && verses[0] === this.selection[0]) return;
		this.selection = verses;
		if (verses.length) this.preferences.close();
		this.actions.setSelection(plainReference(verses), this.referenceInputEl.dataset.canonicalReference);
		this.listAction.updateLabel();
	}

	private async copy(action: CopyAction): Promise<void> {
		if (!this.chapter || (!this.selection.length && action !== 'link')) return;
		const settings = this.callbacks.getSettings();
		const { translation } = this.state;
		try {
			const value = formatSidebarCopy(action, settings, translation, this.chapter.verses, this.selection);
			const first = this.selection[0] ?? this.chapter.verses[0];
			if (first && (action === 'link' || action === 'callout')) {
				const { warning } = resolveScriptureLink(settings, translation, first.book, first.chapter, first.verse);
				if (warning) new Notice(warning);
			}
			const notice = sidebarCopyNotice(action, this.state.bookId, this.chapter.verses, this.selection);
			await this.contentEl.win.navigator.clipboard.writeText(value);
			new Notice(notice);
		} catch {
			new Notice('Unable to copy to clipboard');
		}
	}

	private createReferenceInput(toolbar: HTMLElement): HTMLInputElement {
		const form = toolbar.createEl('form', { cls: 'scripture-sidebar-reference-form' });
		const inputShell = form.createSpan({ cls: 'scripture-sidebar-reference-input-shell' });
		const input = inputShell.createEl('input', {
			type: 'text',
			placeholder: 'Enter a Scripture reference',
			cls: 'scripture-sidebar-reference-input',
			attr: {
				'aria-label': 'Scripture reference',
				title: 'Click to edit Scripture reference',
				autocomplete: 'off',
				enterkeyhint: 'go',
				spellcheck: 'false',
			},
		});
		const translationControl = form.createSpan({ cls: 'scripture-sidebar-translation-control' });
		translationControl.createSpan({
			cls: 'scripture-sidebar-translation-separator',
			text: ', ',
			attr: { 'aria-hidden': 'true' },
		});
		const translationButton = translationControl.createEl('button', {
			cls: 'scripture-sidebar-translation',
			attr: { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false' },
		});
		this.translationButton = translationButton;
		translationButton.addEventListener('click', () => {
			this.referenceSuggest?.close();
			const settings = this.callbacks.getSettings();
			this.openTranslationMenu(translationButton, orderTranslations(settings.translations, settings.defaultTranslation));
		});

		form.addEventListener('submit', event => {
			event.preventDefault();
			void this.navigateFromReference(input.value);
		});
		input.addEventListener('keydown', event => {
			if (event.key !== 'Escape') return;
			event.preventDefault();
			this.restoreCanonicalReference(input);
			input.blur();
		});
		input.addEventListener('input', () => this.syncReferenceInputSize(input));
		input.addEventListener('focus', () => {
			this.disposeTranslationMenu();
			if (input.value && input.value === input.dataset.canonicalReference) {
				input.placeholder = input.value;
				input.value = '';
			}
		});
		input.addEventListener('blur', () => this.restoreCanonicalReference(input));
		this.syncReferenceInputSize(input);
		this.referenceSuggest = new ScriptureReferenceInputSuggest(
			this.app,
			input,
			() => input.dataset.canonicalReference || '',
			reference => this.navigateFromReference(reference),
			() => this.syncReferenceInputSize(input),
		);
		return input;
	}

	private openTranslationMenu(button: HTMLButtonElement, translations: BibleTranslation[]): void {
		this.disposeTranslationMenu();
		const menu = new Menu().setUseNativeMenu(false).setNoIcon();
		for (const translation of translations) {
			const title = button.ownerDocument.createDocumentFragment();
			const label = title.createSpan({ text: translation.name });
			if (translation.name === this.state.translation) label.setAttribute('aria-current', 'true');
			menu.addItem(item => item
				.setSection('scripture-translations')
				.setTitle(title)
				.onClick(() => this.selectTranslation(translation.name)));
		}

		menu.onHide(() => {
			if (this.translationMenu === menu) this.translationMenu = null;
			if (button.isConnected) button.setAttribute('aria-expanded', 'false');
		});
		this.translationMenu = menu;
		button.setAttribute('aria-expanded', 'true');
		const rect = button.getBoundingClientRect();
		menu.showAtPosition({
			x: rect.left,
			y: rect.bottom,
			width: rect.width,
		}, button.ownerDocument);
	}

	private selectTranslation(translation: string): void {
		if (translation === this.state.translation) return;
		this.captureScrollAnchor();
		this.state.translation = translation;
		this.markUsed();
		void this.render(false);
	}

	private disposeTranslationMenu(): void {
		this.translationMenu?.hide();
		this.translationMenu = null;
	}

	private disposeReferenceSuggest(): void {
		this.referenceSuggest?.destroy();
		this.referenceSuggest = null;
	}

	private restoreCanonicalReference(input: HTMLInputElement): void {
		const canonicalReference = input.dataset.canonicalReference;
		if (canonicalReference) input.value = canonicalReference;
		input.placeholder = 'Enter a Scripture reference';
		this.syncReferenceInputSize(input);
	}

	private syncReferenceInputSize(input: HTMLInputElement): void {
		const shell = input.parentElement;
		if (!shell?.classList.contains('scripture-sidebar-reference-input-shell')) return;
		shell.dataset.value = input.value || input.placeholder;
	}

	private async navigateFromReference(input: string): Promise<void> {
		if (this.referenceInputEl.disabled) return;
		const reference = input.trim();
		if (!reference) {
			new Notice('Please enter a Scripture reference');
			this.focusReferenceInput();
			return;
		}

		const settings = this.callbacks.getSettings();
		const translation = settings.translations.find(candidate => candidate.name === this.state.translation);
		if (!translation) {
			new Notice('Please select a translation');
			return;
		}

		const version = ++this.renderVersion;
		try {
			const resolved = await resolveScriptureReference(this.dataLoader, translation, reference);
			if (version !== this.renderVersion) return;
			const target = getScriptureSidebarNavigationTarget(resolved);
			if (!target) {
				new Notice('Reference not found or invalid format');
				this.focusReferenceInput();
				return;
			}

			this.referenceInputEl.blur();
			await this.navigateToReference(target);
		} catch (error) {
			if (version !== this.renderVersion) return;
			console.error('Failed to navigate Scripture sidebar reference:', error);
			new Notice('Unable to load this Scripture reference');
			this.focusReferenceInput();
		}
	}

	private focusReferenceInput(): void {
		window.setTimeout(() => {
			if (!this.referenceInputEl?.isConnected) return;
			this.referenceInputEl.focus();
			this.referenceInputEl.select();
		});
	}

	private getAdjacentChapters(data: BibleData, book: BibleBook, chapter: BibleChapter) {
		const index = book.chapters.indexOf(chapter);
		const adjacent = (step: -1 | 1) => {
			const neighbor = book.chapters[index + step];
			if (neighbor) return { book, chapter: neighbor };
			for (let i = data.books.indexOf(book) + step; data.books[i]; i += step) {
				const next = data.books[i]!;
				const edge = next.chapters.at(step === 1 ? 0 : -1);
				if (edge) return { book: next, chapter: edge };
			}
			return null;
		};
		return { previous: adjacent(-1), next: adjacent(1) };
	}

	private createChapterLinks({ previous, next }: { previous: ChapterLink | null; next: ChapterLink | null }): void {
		if (!previous && !next) return;
		const row = this.readingEl.createDiv({ cls: 'scripture-sidebar-chapters' });
		const link = (target: ChapterLink, direction: 'Previous' | 'Next') => {
			const { book, chapter } = target;
			const name = `${book.title} ${chapter.chapter}`;
			const button = row.createEl('button', {
				cls: 'clickable-icon', attr: { type: 'button', 'aria-label': `${direction} chapter, ${name}` },
			});
			if (direction === 'Previous') setIcon(button.createSpan(), 'chevron-left');
			button.createSpan({ text: name });
			if (direction === 'Next') {
				button.addClass('scripture-sidebar-next');
				setIcon(button.createSpan(), 'chevron-right');
			}
			button.addEventListener('click', () => void this.navigateToChapter(book.id, chapter.chapter));
		};
		if (previous) link(previous, 'Previous');
		if (next) link(next, 'Next');
	}

	private renderEmpty(message: string): void {
		this.refreshTabTitle();
		this.readingEl.addClass('scripture-sidebar-empty');
		this.readingEl
			.createDiv({ cls: 'scripture-sidebar-reading-content' })
			.createEl('p', { text: message });
	}

	private updateScrollPastEnd(): void {
		const readingEl = this.readingEl;
		const spacerEl = this.scrollPastEndEl;
		if (!readingEl?.isConnected || !spacerEl?.isConnected) return;

		const lastVerse = Array.from(readingEl.querySelectorAll<HTMLElement>('[data-scripture-verse]')).at(-1);
		if (!lastVerse) return;
		const range = readingEl.ownerDocument.createRange();
		range.selectNodeContents(lastVerse);
		const renderedLineRects = Array.from(range.getClientRects()).filter(rect => rect.height > 0);
		const lastLineRect = renderedLineRects.at(-1) || lastVerse.getBoundingClientRect();
		const readingRect = readingEl.getBoundingClientRect();
		const spacerRect = spacerEl.getBoundingClientRect();
		const computedStyle = readingEl.ownerDocument.defaultView?.getComputedStyle(readingEl);
		if (!computedStyle) return;

		const spacerHeight = calculateScrollPastEndSpacerHeight({
			clientHeight: readingEl.clientHeight,
			scrollTop: readingEl.scrollTop,
			readingTop: readingRect.top,
			lastLineTop: lastLineRect.top,
			spacerTop: spacerRect.top,
			paddingTop: Number.parseFloat(computedStyle.paddingTop) || 0,
			paddingBottom: Number.parseFloat(computedStyle.paddingBottom) || 0,
		});
		readingEl.style.setProperty('--scripture-sidebar-scroll-past-end-height', `${spacerHeight}px`);
	}

	// Obsidian can save and restore view state while the plugin stylesheet is unloaded.
	private hasReadingLayout(): boolean {
		return this.readingEl.clientHeight > 0 && this.readingEl.win.getComputedStyle(this.readingEl).overflowY !== 'visible';
	}

	private captureScrollAnchor(): void {
		if (!this.chapter || this.pendingAnchor || !this.hasReadingLayout()) return;
		const verses = Array.from(this.readingEl.querySelectorAll<HTMLElement>('[data-scripture-verse]'));
		if (verses.length === 0) return;
		const containerTop = this.readingEl.getBoundingClientRect().top;
		const anchor = verses.reduce((current, candidate) =>
			candidate.getBoundingClientRect().top <= containerTop + 8 ? candidate : current,
		verses[0]!);
		this.state.anchorVerse = Number(anchor.dataset.scriptureVerse) || 1;
		this.state.anchorOffset = anchor.getBoundingClientRect().top - containerTop;
	}

	private restoreScrollAnchor(chapter: BibleChapter): void {
		if (!this.readingEl?.isConnected) return;
		// Chapter jumps start above the navigation links. History restores the exact offset.
		if (this.state.anchorVerse === 1 && this.state.anchorOffset === 0) {
			this.readingEl.scrollTop = 0;
			return;
		}
		const verseNumbers = chapter.verses.map(verse => verse.verse);
		const targetNumber = verseNumbers.includes(this.state.anchorVerse)
			? this.state.anchorVerse
			: verseNumbers.reduce((nearest, number) => {
				const distance = Math.abs(number - this.state.anchorVerse);
				const nearestDistance = Math.abs(nearest - this.state.anchorVerse);
				return distance < nearestDistance || (distance === nearestDistance && number < nearest) ? number : nearest;
			}, verseNumbers[0] || 1);
		const target = this.readingEl.querySelector<HTMLElement>(`[data-scripture-verse="${targetNumber}"]`);
		if (!target) return;
		const containerTop = this.readingEl.getBoundingClientRect().top;
		this.readingEl.scrollTop += target.getBoundingClientRect().top - containerTop - this.state.anchorOffset;
	}

	private schedulePersist(): void {
		if (this.persistTimer !== null) window.clearTimeout(this.persistTimer);
		this.persistTimer = window.setTimeout(() => this.flushPersist(), 250);
	}

	private flushPersist(): void {
		if (this.persistTimer !== null) window.clearTimeout(this.persistTimer);
		this.persistTimer = null;
		this.callbacks.onStateChange({ ...this.state });
	}
}
