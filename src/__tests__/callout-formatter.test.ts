import { describe, expect, it } from 'vitest';
import { CalloutFormatter } from '../callout-formatter';
import { DEFAULT_SETTINGS } from '../types';
import type { BibleVerse } from '../types';

const verses: BibleVerse[] = [
	{
		id: 'JHN.3.16',
		book: 'John',
		chapter: 3,
		verse: 16,
		content: ['For God loved the world.'],
		newParagraph: true,
	},
	{
		id: 'JHN.3.17',
		book: 'John',
		chapter: 3,
		verse: 17,
		content: ['He did not send his Son to condemn the world.'],
	},
];

describe('callout formatting', () => {
	it('preserves the established scripture callout shape', () => {
		const formatter = new CalloutFormatter({
			...DEFAULT_SETTINGS,
			defaultTranslation: 'CSB',
			translations: [{
				name: 'CSB',
				fullName: 'Christian Standard Bible',
				filePath: 'Data/csb.json',
				availableAsNotes: true,
				notesDirectory: 'Bible/CSB',
			}],
		});
		const output = formatter.formatCallout('John 3:16-17', verses, 'CSB', 'all');

		expect(output).toContain('> [!scripture] [[Bible/CSB/John 3#16|John 3:16–17]]');
		expect(output).toContain('> <sup>16</sup>For God loved the world.');
		expect(output).toContain('<sup>17</sup>He did not send his Son');
	});

	it('defers to the insertVerseNumbers setting when no override is passed', () => {
		const none = new CalloutFormatter({ ...DEFAULT_SETTINGS, insertVerseNumbers: 'none' });
		expect(none.formatCallout('John 3:16-17', verses, 'CSB')).not.toContain('<sup>');

		const all = new CalloutFormatter({ ...DEFAULT_SETTINGS, insertVerseNumbers: 'all' });
		const allOutput = all.formatCallout('John 3:16-17', verses, 'CSB');
		expect(allOutput).toContain('<sup>16</sup>');
		expect(allOutput).toContain('<sup>17</sup>');

		const allButFirst = new CalloutFormatter({ ...DEFAULT_SETTINGS, insertVerseNumbers: 'all-but-first' });
		const output = allButFirst.formatCallout('John 3:16-17', verses, 'CSB');
		expect(output).not.toContain('<sup>16</sup>');
		expect(output).toContain('<sup>17</sup>');
		expect(allButFirst.formatPlainText(verses)).toBe(output.split('\n').slice(1).map(l => l.replace(/^> ?/, '')).filter(Boolean).join('\n'));
	});

	it('honours an explicit mode over the setting', () => {
		const formatter = new CalloutFormatter({ ...DEFAULT_SETTINGS, insertVerseNumbers: 'all' });
		expect(formatter.formatCallout('John 3:16-17', verses, 'CSB', 'none')).not.toContain('<sup>');
		const firstSkipped = formatter.formatCallout('John 3:16-17', verses, 'CSB', 'all-but-first');
		expect(firstSkipped).not.toContain('<sup>16</sup>');
		expect(firstSkipped).toContain('<sup>17</sup>');
	});

	it('never numbers a single-verse passage', () => {
		const formatter = new CalloutFormatter({ ...DEFAULT_SETTINGS, insertVerseNumbers: 'all' });
		expect(formatter.formatCallout('John 3:16', [verses[0]!], 'CSB')).not.toContain('<sup>');
	});

	it('applies the folding indicator from settings', () => {
		const formatter = new CalloutFormatter({ ...DEFAULT_SETTINGS, calloutFolding: 'foldable-expanded' });
		expect(formatter.formatCallout('John 3:16-17', verses, 'CSB')).toContain('> [!scripture]+ ');
	});

	it('keeps imported text literal in generated markdown', () => {
		const formatter = new CalloutFormatter(DEFAULT_SETTINGS);
		const unsafeVerse = [{ ...verses[0]!, content: ['<img src=x onerror=alert(1)>'] }];
		expect(formatter.formatCallout('John 3:16', unsafeVerse, 'CSB', 'none'))
			.toContain('<img src=x onerror=alert(1)>');
	});
});
