import { AbstractInputSuggest, App } from 'obsidian';
import { getChapterNumbers } from 'scripture-references';
import { getScriptureReferenceSuggestions } from './scripture-reference-suggestions';
import type { ScriptureReferenceSuggestion } from './scripture-reference-suggestions';

type NavigateToReference = (reference: string) => void | Promise<void>;

export class ScriptureReferenceInputSuggest extends AbstractInputSuggest<ScriptureReferenceSuggestion> {
	private visibleSuggestions: ScriptureReferenceSuggestion[] = [];
	private readonly suggestionElements = new Map<ScriptureReferenceSuggestion, HTMLElement>();
	private readonly handleKeyDown: (event: KeyboardEvent) => void;
	private readonly handleKeyUp: (event: KeyboardEvent) => void;

	constructor(
		app: App,
		private readonly inputEl: HTMLInputElement,
		private readonly getCanonicalReference: () => string,
		private readonly navigateToReference: NavigateToReference,
		private readonly onInputValueChange: () => void,
	) {
		super(app, inputEl);
		this.limit = 0; // Book and chapter browsing can exceed the default 100 rows.
		this.handleKeyDown = event => this.onInputKeyDown(event);
		this.handleKeyUp = event => this.onInputKeyUp(event);
		this.inputEl.addEventListener('keydown', this.handleKeyDown, true);
		this.inputEl.addEventListener('keyup', this.handleKeyUp);
	}

	protected getSuggestions(query: string): ScriptureReferenceSuggestion[] {
		this.visibleSuggestions = getScriptureReferenceSuggestions(
			query,
			this.getCanonicalReference(),
		);
		this.suggestionElements.clear();
		return this.visibleSuggestions;
	}

	renderSuggestion(suggestion: ScriptureReferenceSuggestion, el: HTMLElement): void {
		el.toggleClass('scripture-sidebar-testament-start', suggestion.ref.type === 'book' && suggestion.ref.book === 'mat');
		el.createDiv({
			cls: 'scripture-sidebar-reference-suggestion',
			text: suggestion.reference,
		});
		this.suggestionElements.set(suggestion, el);
	}

	selectSuggestion(suggestion: ScriptureReferenceSuggestion): void {
		if (suggestion.ref.type === 'book' && getChapterNumbers(suggestion.ref.book).length > 1) {
			this.setValue(suggestion.reference + ' ');
			this.inputEl.focus();
			this.inputEl.dispatchEvent(new Event('input', { bubbles: true }));
			return;
		}
		this.close();
		// The free-text parser needs a verse number even for single-chapter books.
		const reference = suggestion.ref.type === 'book' ? suggestion.reference + ' 1' : suggestion.reference;
		void this.navigateToReference(reference);
	}

	destroy(): void {
		this.inputEl.removeEventListener('keydown', this.handleKeyDown, true);
		this.inputEl.removeEventListener('keyup', this.handleKeyUp);
		this.close();
		this.visibleSuggestions = [];
		this.suggestionElements.clear();
	}

	private onInputKeyDown(event: KeyboardEvent): void {
		if (event.key !== 'Tab' || this.visibleSuggestions.length === 0) return;

		const suggestion = this.visibleSuggestions.find(candidate =>
			this.suggestionElements.get(candidate)?.classList.contains('is-selected'))
			|| this.visibleSuggestions[0];
		if (!suggestion) return;
		event.preventDefault();
		event.stopImmediatePropagation();
		this.setValue(suggestion.reference);
		this.onInputValueChange();
		this.close();
		this.inputEl.focus();
	}

	private onInputKeyUp(event: KeyboardEvent): void {
		if (event.key !== 'Escape') return;
		this.inputEl.value = this.getCanonicalReference();
		this.onInputValueChange();
		this.close();
		this.inputEl.blur();
	}
}
