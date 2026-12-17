import { expect, it, vi } from 'vitest';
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
