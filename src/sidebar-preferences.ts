import type { ScriptureSidebarState, VerseNumberDisplay } from './types';

const MODE_LABELS: Record<VerseNumberDisplay, string> = { none: 'None', first: 'First', all: 'All' };

// Takes the global verse-number mode, returns the label for the follow-default option
export const defaultVerseNumbersLabel = (mode: VerseNumberDisplay) => `Default (${MODE_LABELS[mode]})`;

type Preferences = Pick<ScriptureSidebarState, 'textScale' | 'verseNumbers'>;

export const createReadingPreferences = (
	parent: HTMLElement,
	toggle: HTMLButtonElement,
	onChange: (change: Partial<Preferences>) => void,
) => {
	const panel = parent.createDiv({ cls: 'scripture-sidebar-preferences' });
	parent.insertBefore(panel, toggle.parentElement);
	const size = panel.createDiv();
	const output = size.createEl('output');
	const slider = size.createEl('input', {
		type: 'range', attr: { min: '75', max: '200', step: '1', 'aria-label': 'Text size' },
	});
	const reset = size.createEl('button', { text: 'Reset', attr: { type: 'button', 'aria-label': 'Reset text size' } });
	const numbers = panel.createEl('label', { text: 'Verse numbers' });
	const select = numbers.createEl('select');
	const defaultOption = select.createEl('option', { value: '' });
	for (const [value, text] of Object.entries(MODE_LABELS)) select.createEl('option', { value, text });

	const show = (open: boolean) => {
		panel.hidden = !open;
		toggle.setAttribute('aria-expanded', String(open));
	};
	show(false);
	toggle.addEventListener('click', event => {
		show(panel.hidden);
		if (!panel.hidden && event.detail === 0) slider.focus();
	});
	panel.addEventListener('keydown', event => {
		if (event.key === 'Escape') {
			// Obsidian otherwise handles the same Escape and returns focus to the note.
			event.preventDefault();
			event.stopPropagation();
			show(false);
			toggle.focus();
		}
	});
	slider.addEventListener('input', () => onChange({ textScale: slider.valueAsNumber }));
	reset.addEventListener('click', () => onChange({ textScale: 100 }));
	select.addEventListener('change', () => {
		const mode = select.value;
		onChange({ verseNumbers: mode === 'none' || mode === 'first' || mode === 'all' ? mode : undefined });
	});

	return {
		close: () => show(false),
		sync: ({ textScale, verseNumbers }: Preferences, globalMode: VerseNumberDisplay) => {
			defaultOption.setText(defaultVerseNumbersLabel(globalMode));
			output.value = `${textScale}%`;
			slider.valueAsNumber = textScale;
			slider.setAttribute('aria-valuetext', output.value);
			select.value = verseNumbers ?? '';
		},
	};
};
