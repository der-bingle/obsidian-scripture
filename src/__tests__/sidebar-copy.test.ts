import { expect, it } from 'vitest';
import { formatSidebarCopy, sidebarCopyNotice, sidebarListReference } from '../sidebar-copy';
import { DEFAULT_SETTINGS } from '../types';

const settings = {
	...DEFAULT_SETTINGS,
	defaultTranslation: 'CSB',
	translations: [{ name: 'CSB', fullName: 'CSB', availableAsNotes: true, notesDirectory: 'Bible/CSB', filePath: 'csb.json' }],
};
const verses = [16, 17, 18].map(verse => ({
	id: 'JHN.3.' + verse, book: 'John', chapter: 3, verse, content: ['Verse ' + verse], newParagraph: verse === 18,
}));

it('uses compact references in copy notices without changing the copied reference', () => {
	const chapter = verses.map(verse => ({ ...verse, book: 'Zechariah', chapter: 9, verse: verse.verse - 7 }));
	for (const action of ['text', 'callout', 'reference', 'link'] as const) {
		expect(sidebarCopyNotice(action, 'ZEC', chapter, chapter.slice(0, 1))).toBe(`Copied Zec 9:9 ${action}`);
	}
	expect(sidebarCopyNotice('link', 'ZEC', chapter, [])).toBe('Copied Zec 9 link');
	expect(sidebarCopyNotice('reference', 'ZEC', chapter, chapter)).toBe('Copied Zec 9:9–11 reference');
	expect(formatSidebarCopy('reference', settings, 'NET', chapter, chapter)).toBe('Zechariah 9:9–11');
});

it('links the open chapter without an anchor and a selection at the first verse', () => {
	expect(formatSidebarCopy('link', settings, 'NET', verses, [])).toBe('[[Bible/CSB/John 3|Jhn 3, NET]]');
	expect(formatSidebarCopy('link', settings, 'NET', verses, verses)).toBe('[[Bible/CSB/John 3#16|Jhn 3:16–18, NET]]');
});

it('uses the canonical book ID for list entries and keeps the translation title for copy', () => {
	const selected = verses.map(verse => ({ ...verse, book: 'The First Letter of John' }));
	expect(sidebarListReference('1JN', 3, selected)).toBe('1 John 3:16–18');
	expect(sidebarCopyNotice('text', '1JN', selected, selected)).toBe('Copied 1Jn 3:16–18 text');
	expect(sidebarListReference('SNG', 2, [])).toBe('Song of Songs 2:');
	expect(sidebarListReference('JUD', 1, [])).toBe('Jude 1:');
	expect(sidebarListReference('UNKNOWN', 1, [])).toBeNull();
	expect(formatSidebarCopy('reference', settings, 'NET', selected, selected)).toBe('The First Letter of John 3:16–18');
});

it.each(['Jude', 'Obadiah', '2 John', '3 John', 'Philemon', 'Song of Solomon'])(
	'distinguishes the open chapter in %s from selecting all its verses',
	book => {
		const chapter = verses.map((verse, index) => ({ ...verse, book, chapter: 1, verse: index + 1 }));
		const options = { ...settings, linkTextFormat: 'full-name' as const };
		expect(formatSidebarCopy('link', options, 'CSB', chapter, [])).toBe(`[[Bible/CSB/${book} 1|${book} 1]]`);
		expect(formatSidebarCopy('link', options, 'CSB', chapter, chapter))
			.toBe(`[[Bible/CSB/${book} 1#1|${book} 1:1–3]]`);
	},
);

it('copies a plain reference, whole paragraphs and the configured callout independently of link display', () => {
	const copy = (action: 'text' | 'reference' | 'callout') =>
		formatSidebarCopy(action, { ...settings, linkTextFormat: 'chapter-verse' }, 'NET', verses, verses);
	expect(copy('reference')).toBe('John 3:16–18');
	expect(copy('text')).toBe('Verse 16 Verse 17\n\nVerse 18');
	expect(copy('callout')).toBe('> [!scripture] [[Bible/CSB/John 3#16|John 3:16–18, NET]]\n> Verse 16 Verse 17\n> \n> Verse 18\n');
});

it('numbers copied text and callouts by the insert verse-number setting', () => {
	const copy = (action: 'text' | 'callout', insertVerseNumbers: 'none' | 'all' | 'all-but-first') =>
		formatSidebarCopy(action, { ...settings, insertVerseNumbers }, 'CSB', verses, verses);
	expect(copy('text', 'none')).not.toContain('<sup>');
	expect(copy('text', 'all')).toBe('<sup>16</sup>Verse 16 <sup>17</sup>Verse 17\n\n<sup>18</sup>Verse 18');
	expect(copy('text', 'all-but-first')).toBe('Verse 16 <sup>17</sup>Verse 17\n\n<sup>18</sup>Verse 18');
	expect(copy('callout', 'all')).toContain('> <sup>16</sup>Verse 16');
	expect(copy('callout', 'all-but-first')).not.toContain('<sup>16</sup>');
	expect(copy('callout', 'all-but-first')).toContain('<sup>17</sup>');
	expect(formatSidebarCopy('text', { ...settings, insertVerseNumbers: 'all' }, 'CSB', verses, [verses[0]!])).toBe('Verse 16');
});
