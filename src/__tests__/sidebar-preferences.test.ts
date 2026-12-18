import { describe, expect, it, vi } from 'vitest';
import { createReadingPreferences } from '../sidebar-preferences';

it('moves keyboard focus from Aa to the slider and back on Escape', () => {
	const control = () => Object.assign(new EventTarget(), { focus: vi.fn(), setAttribute: vi.fn() });
	const slider = control();
	const toggle = control();
	const panel = Object.assign(control(), {
		createDiv: () => ({ createEl: (tag: string) => tag === 'input' ? slider : control() }),
		createEl: () => ({ createEl: () => Object.assign(control(), { createEl: vi.fn() }) }),
	});
	const parent = { createDiv: () => panel, insertBefore: vi.fn() };
	createReadingPreferences(parent as unknown as HTMLElement, toggle as unknown as HTMLButtonElement, vi.fn());
	toggle.dispatchEvent(Object.assign(new Event('click'), { detail: 0 }));
	expect(slider.focus).toHaveBeenCalledOnce();
	const escape = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Escape' });
	panel.dispatchEvent(escape);
	expect(escape.defaultPrevented).toBe(true);
	expect(toggle.focus).toHaveBeenCalledOnce();
});

describe('default verse-number label', () => {
	const setup = () => {
		const control = () => Object.assign(new EventTarget(), {
			focus: vi.fn(), setAttribute: vi.fn(), value: '', valueAsNumber: 0, text: '',
			setText(text: string) { this.text = text; },
		});
		const options: Array<ReturnType<typeof control>> = [];
		const select = Object.assign(control(), {
			createEl: () => { const option = control(); options.push(option); return option; },
		});
		const row = { createEl: () => select };
		const size = { createEl: () => control() };
		const panel = Object.assign(control(), {
			createDiv: () => size,
			createEl: () => row,
		});
		const parent = { createDiv: () => panel, insertBefore: vi.fn() };
		const preferences = createReadingPreferences(
			parent as unknown as HTMLElement, control() as unknown as HTMLButtonElement, vi.fn(),
		);
		return { preferences, options };
	};

	it.each([['none', 'Default (None)'], ['first', 'Default (First)'], ['all', 'Default (All)']] as const)(
		'shows %s as the resolved default', (mode, label) => {
			const { preferences, options } = setup();
			preferences.sync({ textScale: 100 }, mode);
			expect(options[0]?.text).toBe(label);
		},
	);

	it('updates when the global setting changes', () => {
		const { preferences, options } = setup();
		preferences.sync({ textScale: 100 }, 'none');
		preferences.sync({ textScale: 100 }, 'all');
		expect(options[0]?.text).toBe('Default (All)');
	});
});
