import { describe, expect, it } from 'vitest';
import type { SectionCache } from 'obsidian';
import {
	findScriptureLists,
	findScriptureListSourceRange,
	planScriptureListEdit,
	planSidebarListAddition,
	planScriptureListReplacement,
	updateScriptureListSource,
} from '../scripture-list-source';

// The section boundaries come from Obsidian, never from scanning the test text.
const section = (start: number, end: number, type = 'code'): SectionCache => ({
	type,
	position: { start: { line: start, col: 0, offset: 0 }, end: { line: end, col: 3, offset: 0 } },
});

describe('scripture list source updates', () => {
	it('discovers empty and populated bodies in note order without a rendered block', () => {
		const content = [
			'Intro', '```scriptureList', '```', '```scriptureLists', 'John 1', '```',
			'```scriptureList notes', '* John 3:16 NET', '', '```', 'End',
		].join('\r\n');
		expect(findScriptureLists(content, [section(1, 2), section(3, 5), section(6, 9)])).toEqual([
			{ lineStart: 1, lineEnd: 2, source: '' },
			{ lineStart: 6, lineEnd: 9, source: '* John 3:16 NET\n' },
		]);
	});

	it('edits only the hinted list and preserves similar fences, fence metadata and surrounding CRLF Markdown', () => {
		const before = [
			'# Study', '```scriptureLists', 'John 3:16', '```', '',
			'```scriptureList', 'John 3:16', '```', 'Between', '```scriptureList notes',
		].join('\r\n');
		const after = '```\r\n[link](page)  \r\n';
		const content = `${before}\r\nJohn 3:16\r\n${after}`;
		const update = updateScriptureListSource(content, 'John 3:16', 'John 3:16\n* John 3:17 NET', { lineStart: 9, lineEnd: 11 });
		expect(update.content).toBe(`${before}\r\nJohn 3:16\r\n* John 3:17 NET\r\n${after}`);
	});

	it('ignores lookalikes and unclosed blocks when locating an empty list', () => {
		const content = [
			'```scriptureListExample', '```', '```ScriptureList', '```', '```scriptureList', '```', '```scriptureList',
		].join('\n');
		expect(findScriptureListSourceRange(content, '', { sections: [section(0, 1), section(2, 3), section(4, 5), section(6, 6)] })).toEqual({ lineStart: 4, lineEnd: 5 });
	});

	it('refuses a stale paste after sidebar Add changes one of two identical lists', () => {
		const block = '```scriptureList\nJohn 3:16\n```';
		const content = `${block}\n\n${block}`;
		expect(findScriptureListSourceRange(content, 'John 3:16', { lineStart: 3 })).toBeNull();
		const changed = content.replace('3:16', '3:16\nRomans 8:28');
		const hint = { lineStart: 0, lineEnd: 2 };
		const paste = 'John 3:16\nGenesis 1';
		expect(planScriptureListReplacement(changed, 'John 3:16', paste, hint)).toBeNull();
		expect(updateScriptureListSource(changed, 'John 3:16', paste, hint)).toMatchObject({ changed: false, content: changed });
		expect(planScriptureListEdit(changed, 'John 3:16', 'add', hint)).toBeNull();
	});

	it('updates the matching block after unrelated edits shift its rendered range', () => {
		const content = [
			'# Added while references were loading',
			'',
			'```scriptureList',
			'John 3.16',
			'```',
			'',
			'Unrelated ending',
		].join('\n');

		const result = updateScriptureListSource(
			content,
			'John 3.16',
			'John 3:16',
			{ lineStart: 0, lineEnd: 3, sections: [section(2, 4)] },
		);

		expect(result.changed).toBe(true);
		expect(result.content).toBe([
			'# Added while references were loading',
			'',
			'```scriptureList',
			'John 3:16',
			'```',
			'',
			'Unrelated ending',
		].join('\n'));
	});

	it('does not overwrite a block edited while references were loading', () => {
		const content = '```scriptureList\nJohn 3:17\n```';
		const result = updateScriptureListSource(content, 'John 3.16', 'John 3:16', { lineStart: 0, lineEnd: 2 });

		expect(result).toMatchObject({ content, changed: false, range: null });
	});

	it('uses the section hint to distinguish identical lists', () => {
		const content = [
			'```scriptureList',
			'John 3:16',
			'```',
			'',
			'```scriptureList',
			'John 3:16',
			'```',
		].join('\n');

		expect(findScriptureListSourceRange(content, 'John 3:16', { lineStart: 5, sections: [section(0, 2), section(4, 6)] })).toEqual({
			lineStart: 4,
			lineEnd: 6,
		});
	});

	it('does not guess when identical lists have no usable section hint', () => {
		const content = [
			'```scriptureList',
			'John 3:16',
			'```',
			'',
			'```scriptureList',
			'John 3:16',
			'```',
		].join('\n');

		expect(findScriptureListSourceRange(content, 'John 3:16', { sections: [section(0, 2), section(4, 6)] })).toBeNull();
	});

	it('allows only the first of repeated stale normalization passes to write', () => {
		const content = '```scriptureList\nJohn 3.16\n```';
		const firstResult = updateScriptureListSource(content, 'John 3.16', 'John 3:16', { lineStart: 0, lineEnd: 2 });
		const repeatedResult = updateScriptureListSource(
			firstResult.content,
			'John 3.16',
			'John 3:16',
			{ lineStart: 0, lineEnd: 2 },
		);

		expect(firstResult.changed).toBe(true);
		expect(repeatedResult).toMatchObject({ content: firstResult.content, changed: false, range: null });
	});
});

describe('rendered list editing', () => {
	const block = '```scriptureList\nJohn 3:16\n```';
	const content = `${block}\n\n${block}\nAfter`;
	const hint = { lineStart: 4, lineEnd: 6 };

	it('limits the editor transaction to the target body and refuses a stale replacement', () => {
		expect(planScriptureListReplacement(content, 'John 3:16', 'John 3:16\nJohn 3:17', hint)).toEqual({
			from: { line: 5, ch: 0 }, to: { line: 6, ch: 0 }, text: 'John 3:16\nJohn 3:17\n',
		});
		expect(planScriptureListReplacement(content, 'John 3:17', 'John 3:18', hint)).toBeNull();
		expect(planScriptureListReplacement(content, 'John 3:16', 'John 3:16', hint)).toBeNull();
	});

	it('places Edit at the end of the last entry of the indicated list', () => {
		expect(planScriptureListEdit(content, 'John 3:16', 'edit', hint)).toEqual({ cursor: { line: 5, ch: 9 } });
	});

	it('inserts a blank line just before the indicated closing fence for Add', () => {
		expect(planScriptureListEdit(content, 'John 3:16', 'add', hint)).toEqual({
			cursor: { line: 6, ch: 0 }, insert: '\n',
		});
	});

	it('keeps Edit at the closing fence for an empty list', () => {
		expect(planScriptureListEdit('```scriptureList\n```', '', 'edit', { lineStart: 0, lineEnd: 1 })).toEqual({ cursor: { line: 1, ch: 3 } });
	});

	it('rejects ambiguous and stale edits', () => {
		expect(planScriptureListEdit(content, 'John 3:16', 'add')).toBeNull();
		expect(planScriptureListEdit(content, 'John 3:17', 'edit', hint)).toBeNull();
	});
});

it('ignores literal list examples inside wider fences, including different markers and shorter closers', () => {
	const content = [
		'`````md', '````', '```scriptureList', 'John 1', '```', '`````',
		'~~~markdown', '```scriptureList', 'John 2', '```', '~~~~',
		'```scriptureList', 'John 3', '```',
	].join('\n');
	const sections = [section(0, 5), section(6, 10), section(11, 13)];
	expect(findScriptureLists(content, sections)).toEqual([{ lineStart: 11, lineEnd: 13, source: 'John 3' }]);
	expect(updateScriptureListSource(content, 'John 1', 'John 4', { sections }).changed).toBe(false);
});

it('inserts a chapter prompt and caret as one change in the first real list, or refuses a missing list', () => {
	const example = '````md\n```scriptureList\n```\n````';
	const first = '```scriptureList\nRomans 1\n```';
	expect(planSidebarListAddition(example, 'John 3:', [section(0, 3)])).toBeNull();
	expect(planSidebarListAddition([example, first, first].join('\n'), 'John 3:', [section(0, 3), section(4, 6), section(7, 9)])).toEqual({
		changes: [{ from: { line: 6, ch: 0 }, text: 'John 3:\n' }],
		selection: { from: { line: 6, ch: 7 } },
	});
});

it('appends a complete reference without moving the editor caret', () => {
	expect(planSidebarListAddition('```scriptureList\n```', 'John 3:16–18', [section(0, 1)])).toEqual({
		changes: [{ from: { line: 1, ch: 0 }, text: 'John 3:16–18\n' }],
	});
});

it('requires unambiguous code boundaries even if surrounding text resembles a list', () => {
	const note = ['- Item', '  ```scriptureList', '  ```', '', '```scriptureList', '```'].join('\n');
	expect(planSidebarListAddition(note, 'John 3:', [])).toBeNull();
	expect(planSidebarListAddition(note, 'John 3:', [section(0, 2, 'list'), section(4, 5)])).toBeNull();
	expect(planSidebarListAddition(note, 'John 3:', [section(1, 2), section(1, 5)])).toBeNull();
	expect(planSidebarListAddition(note, 'John 3:', [section(1, 5)])).toBeNull();
});

it('refuses a literal code sample or conflicting Obsidian section information', () => {
	const literal = '    ```scriptureList\n    ```';
	expect(planSidebarListAddition(literal, 'John 3:', [section(0, 1)])).toBeNull();
	const hidden = '<!--\n```scriptureList\n```\n-->';
	const sections = [section(0, 3, 'html'), section(1, 2)];
	expect(planSidebarListAddition(hidden, 'John 3:', sections)).toBeNull();
	expect(updateScriptureListSource(hidden, '', 'John 3:16', { sections }).changed).toBe(false);
});

it('keeps nested additions and the prompt caret inside their list item', () => {
	const note = ['- Study', '', '  ```scriptureList', '  Romans 5:5', '  ```', '', 'After'].join('\n');
	expect(planSidebarListAddition(note, 'John 3:', [section(2, 4)])).toEqual({
		changes: [{ from: { line: 4, ch: 0 }, text: '  John 3:\n' }],
		selection: { from: { line: 4, ch: 9 } },
	});
	expect(planSidebarListAddition(note, 'John 3:16', [section(2, 4)])?.changes[0]?.text).toBe('  John 3:16\n');
	const replacement = 'Romans 5:5\nJohn 3:16';
	expect(planScriptureListReplacement(note, 'Romans 5:5', replacement, { lineStart: 2, lineEnd: 4 })?.text).toBe('  Romans 5:5\n  John 3:16\n');
	expect(updateScriptureListSource(note, 'Romans 5:5', replacement, { lineStart: 2, lineEnd: 4 }).content)
		.toBe(note.replace('  Romans 5:5', '  Romans 5:5\n  John 3:16'));
});

it('does not extend a nested list past its closer into an unrelated code sample', () => {
	const note = [
		'1. Item', '', '   ```scriptureList', '   John 1', '    ```', '', 'After',
		'```js', 'const abc = 2', '```',
	].join('\n');
	expect(planSidebarListAddition(note, 'John 3:16', [section(2, 4), section(7, 9)])?.changes).toEqual([
		{ from: { line: 4, ch: 0 }, text: '   John 3:16\n' },
	]);
});

it.each([['<!--', '-->'], ['%%', '%%'], ['Example %% hidden', 'end %%']])(
	'ignores comments starting with %s and leaves literal comment markers inside code alone',
	(open, close) => {
		const hidden = [open, '```scriptureList', 'John 1', '```', close].join('\n');
		const note = [hidden, '```text', '%%', '```', 'Use `%%`', '```scriptureList', 'Romans 2', '```'].join('\n');
		const comments = [section(0, 4, open === '<!--' ? 'html' : 'comment')];
		const sections = [...comments, section(5, 7), section(9, 11)];
		expect(planSidebarListAddition(hidden, 'John 3:', comments)).toBeNull();
		expect(planSidebarListAddition(note, 'John 3:16', sections)?.changes[0]?.from.line).toBe(11);
		expect(findScriptureLists(note, sections).map(block => block.source)).toEqual(['Romans 2']);
		expect(updateScriptureListSource(note, 'John 1', 'Genesis 1', { sections }).changed).toBe(false);
	},
);

it.each([
	['---', 'example: |', '  ```scriptureList', '  ```', '---'],
	['    ```scriptureList', '    ```'],
	['- ````markdown', '  ```scriptureList', '  ```', '  ````'],
])('skips non-list Markdown starting with %s', (...example) => {
	const content = [...example, '```scriptureList', 'John 3', '```'].join('\n');
	const sections = [section(0, example.length - 1, 'text'), section(example.length, example.length + 2)];
	expect(findScriptureLists(content, sections).map(block => block.source)).toEqual(['John 3']);
});

it('refuses a rendered section that has since become a literal example', () => {
	const content = ['<!--', '```scriptureList', 'John 3:16', '```', '-->'].join('\n');
	const hint = { lineStart: 1, lineEnd: 3, sections: [section(0, 4, 'html')] };
	expect(planScriptureListReplacement(content, 'John 3:16', 'Romans 8', hint)).toBeNull();
	expect(updateScriptureListSource(content, 'John 3:16', 'Romans 8', hint).changed).toBe(false);
	expect(planScriptureListEdit(content, 'John 3:16', 'add', hint)).toBeNull();
});

it('refuses duplicate metadata even when both code ranges have the same boundaries', () => {
	expect(planSidebarListAddition('```scriptureList\n```', 'John 3:', [section(0, 1), section(0, 1)])).toBeNull();
});

it('allows live formatting after typing while the index still has the old closing line', () => {
	const content = '```scriptureList\nRom 5:5\nLuke 2:16–18\n```';
	const hint = { lineStart: 0, lineEnd: 3, sections: [section(0, 2)] };
	expect(planScriptureListReplacement(content, 'Rom 5:5\nLuke 2:16–18', 'Luk 2:16–18\nRom 5:5', hint))
		.toEqual({ from: { line: 1, ch: 0 }, to: { line: 3, ch: 0 }, text: 'Luk 2:16–18\nRom 5:5\n' });
});
