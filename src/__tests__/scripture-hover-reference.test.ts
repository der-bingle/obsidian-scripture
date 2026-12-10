import { describe, expect, it } from 'vitest';
import { getScriptureHoverRange } from '../scripture-hover-reference';

const chapter = { bookId: 'HEB', chapter: 4 };

describe('Scripture hover passage ranges', () => {
	it('uses the displayed range when it matches the linked starting verse', () => {
		expect(getScriptureHoverRange(chapter, 15, 'Hebrews 4:15–16')).toEqual({ start: 15, end: 16 });
	});

	it.each(['A helpful verse', 'Hebrews 4:14–16', 'Hebrews 3:15–16', 'John 4:15–16', 'Hebrews 4:15–5:2'])(
		'keeps the destination verse for an unrelated or unsupported label: %s', label => {
			expect(getScriptureHoverRange(chapter, 15, label)).toEqual({ start: 15, end: 15 });
		},
	);

	it('rejects unsupported heading and block destinations', () => {
		expect(getScriptureHoverRange(chapter, null, 'Hebrews 4:15–16')).toBeNull();
	});
});
