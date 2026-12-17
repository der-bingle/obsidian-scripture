import type { SectionCache } from 'obsidian';

export interface ScriptureListSectionHint {
	lineStart?: number;
	lineEnd?: number;
	sections?: readonly SectionCache[];
}

export interface ScriptureListSourceRange {
	lineStart: number;
	lineEnd: number;
}

interface ScriptureListBlock extends ScriptureListSourceRange {
	source: string;
}

export interface ScriptureListSourceUpdate {
	content: string;
	changed: boolean;
	range: ScriptureListSourceRange | null;
}

const listIndent = (lines: string[], range: ScriptureListSourceRange): string =>
	lines[range.lineStart]?.match(/^[ \t]*/)?.[0] ?? '';

const listOpening = /^[ \t]*```scriptureList(?:[ \t]|$)/;
const listClosing = /^[ \t]*`{3,}[ \t]*$/;
const literalSections = new Set(['code', 'html', 'comment', 'yaml']);

// Obsidian supplies the boundaries. Confirm them against the current text before any edit.
const isCurrentList = (lines: string[], { lineStart, lineEnd }: ScriptureListSourceRange): boolean =>
	lineStart < lineEnd && listOpening.test(lines[lineStart] ?? '') && listClosing.test(lines[lineEnd] ?? '')
	&& !lines.slice(lineStart + 1, lineEnd).some(line => listClosing.test(line));

const codeRanges = (sections: readonly SectionCache[]): ScriptureListSourceRange[] =>
	sections.filter(section => section.type === 'code')
		.map(({ position }) => ({ lineStart: position.start.line, lineEnd: position.end.line }))
		.sort((a, b) => a.lineStart - b.lineStart);

// A matching pair of fences may itself be inside a comment or a larger code example.
const hasLiteralConflict = (range: ScriptureListSourceRange, sections: readonly SectionCache[]): boolean => {
	const overlaps = sections.filter(({ type, position }) => literalSections.has(type)
		&& position.start.line <= range.lineEnd && position.end.line >= range.lineStart);
	const [section] = overlaps;
	if (!section) return false;
	// Typing in Live Preview moves the closing fence before Obsidian reindexes it.
	return overlaps.length > 1 || section.type !== 'code' || section.position.start.line !== range.lineStart;
};

// A code section alone cannot distinguish a four-space literal from a nested fence.
const isIndexedList = (lines: string[], range: ScriptureListSourceRange, sections: readonly SectionCache[]): boolean =>
	isCurrentList(lines, range) && /^ {0,3}```/.test(lines[range.lineStart] ?? '') && !hasLiteralConflict(range, sections);

const firstListRange = (lines: string[], sections: readonly SectionCache[]): ScriptureListSourceRange | null => {
	const first = codeRanges(sections).find(range => listOpening.test(lines[range.lineStart] ?? ''));
	if (!first || !isIndexedList(lines, first, sections)) return null;
	// Don't skip an earlier potential list that Obsidian hasn't identified.
	for (let line = 0; line < first.lineStart; line++) {
		if (!listOpening.test(lines[line] ?? '')) continue;
		const literal = sections.some(({ type, position }) =>
			literalSections.has(type) && position.start.line <= line && position.end.line >= line);
		if (!literal) return null;
	}
	return first;
};

const listBody = (lines: string[], range: ScriptureListSourceRange): string => {
	const indent = listIndent(lines, range);
	return lines.slice(range.lineStart + 1, range.lineEnd)
		.map(line => line.startsWith(indent) ? line.slice(indent.length) : line).join('\n');
};

const indentSource = (source: string, indent: string): string[] =>
	source.split('\n').map(line => line ? indent + line : '');

export const findScriptureLists = (content: string, sections: readonly SectionCache[]): ScriptureListBlock[] => {
	const lines = content.split(/\r?\n/);
	return codeRanges(sections).filter(range => isIndexedList(lines, range, sections))
		.map(range => ({ ...range, source: listBody(lines, range) }));
};

const matchScriptureList = (
	lines: string[],
	expectedSource: string,
	{ lineStart, lineEnd, sections = [] }: ScriptureListSectionHint = {},
): ScriptureListSourceRange | null => {
	// A stale rendered block must never redirect a pending paste to an identical sibling.
	if (lineStart !== undefined && lineEnd !== undefined && listOpening.test(lines[lineStart] ?? '')) {
		const range = { lineStart, lineEnd };
		return isCurrentList(lines, range) && !hasLiteralConflict(range, sections)
			&& listBody(lines, range) === expectedSource ? range : null;
	}

	// Some renderers have no section info. Only an unambiguous indexed list can substitute.
	const ranges = codeRanges(sections).filter(range => isIndexedList(lines, range, sections));
	const hinted = lineStart ?? lineEnd;
	const targets = hinted === undefined ? ranges : ranges.filter(range => range.lineStart <= hinted && hinted <= range.lineEnd);
	const candidates = targets.length ? targets : ranges;
	const target = candidates[0];
	if (!target || candidates.length !== 1) return null;
	return listBody(lines, target) === expectedSource ? target : null;
};

export const findScriptureListSourceRange = (
	content: string,
	expectedSource: string,
	hint?: ScriptureListSectionHint,
): ScriptureListSourceRange | null => matchScriptureList(content.split(/\r?\n/), expectedSource, hint);

export const updateScriptureListSource = (
	content: string,
	expectedSource: string,
	replacementSource: string,
	hint: ScriptureListSectionHint = {},
): ScriptureListSourceUpdate => {
	const lines = content.split(/\r?\n/);
	const range = matchScriptureList(lines, expectedSource, hint);
	if (!range || expectedSource === replacementSource) {
		return { content, changed: false, range };
	}

	const lineEnding = content.includes('\r\n') ? '\r\n' : '\n';
	lines.splice(
		range.lineStart + 1,
		range.lineEnd - range.lineStart - 1,
		...indentSource(replacementSource, listIndent(lines, range)),
	);

	return {
		content: lines.join(lineEnding),
		changed: true,
		range,
	};
};

interface ScriptureListEdit {
	cursor: { line: number; ch: number };
	insert?: string;
}

// Resolve against the live editor text after any mode switch.
export const planScriptureListEdit = (
	content: string,
	expectedSource: string,
	action: 'edit' | 'add',
	hint?: ScriptureListSectionHint,
): ScriptureListEdit | null => {
	const lines = content.split(/\r?\n/);
	const range = matchScriptureList(lines, expectedSource, hint);
	if (!range) return null;
	if (action === 'add') {
		const indent = listIndent(lines, range);
		return { cursor: { line: range.lineEnd, ch: indent.length }, insert: indent + '\n' };
	}

	const line = range.lineStart + 1 < range.lineEnd ? range.lineEnd - 1 : range.lineEnd;
	const ch = lines[line]?.length ?? 0;
	return { cursor: { line, ch } };
};

// An editor transaction replaces only the body and its newline before the closing fence.
export const planScriptureListReplacement = (
	content: string,
	expectedSource: string,
	replacementSource: string,
	hint?: ScriptureListSectionHint,
) => {
	if (expectedSource === replacementSource) return null;
	const lines = content.split(/\r?\n/);
	const range = matchScriptureList(lines, expectedSource, hint);
	if (!range) return null;
	return {
		from: { line: range.lineStart + 1, ch: 0 },
		to: { line: range.lineEnd, ch: 0 },
		text: replacementSource ? indentSource(replacementSource, listIndent(lines, range)).join('\n') + '\n' : '',
	};
};

// A prompt is edited immediately. Completed references leave the editor selection alone.
export const planSidebarListAddition = (content: string, reference: string, sections: readonly SectionCache[]) => {
	const lines = content.split(/\r?\n/);
	const block = firstListRange(lines, sections);
	if (!block) return null;
	const from = { line: block.lineEnd, ch: 0 };
	const entry = listIndent(lines, block) + reference;
	return {
		changes: [{ from, text: entry + '\n' }],
		selection: reference.endsWith(':') ? { from: { line: from.line, ch: entry.length } } : undefined,
	};
};
