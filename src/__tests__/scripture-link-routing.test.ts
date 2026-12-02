import { describe, expect, it } from 'vitest';
import { getScriptureLinkVerse, isPlainScriptureClick } from '../scripture-link-routing';

describe('Scripture link routing', () => {
	it('accepts chapter links and numeric verse headings only', () => {
		expect(getScriptureLinkVerse('')).toBe(1);
		expect(getScriptureLinkVerse('#12')).toBe(12);
		for (const subpath of ['#0', '#Introduction', '#^block', '#12-14', '#-1', '#1.5']) {
			expect(getScriptureLinkVerse(subpath)).toBeNull();
		}
	});
	it('leaves every modifier and non-primary button native', () => {
		const plain = { button: 0, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false };
		expect(isPlainScriptureClick(plain)).toBe(true);
		for (const key of ['ctrlKey', 'metaKey', 'altKey', 'shiftKey']) {
			expect(isPlainScriptureClick({ ...plain, [key]: true })).toBe(false);
		}
		expect(isPlainScriptureClick({ ...plain, button: 1 })).toBe(false);
	});
});
