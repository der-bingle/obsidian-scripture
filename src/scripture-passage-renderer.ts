import type { BibleVerseData } from './types';

// Render prose paragraphs and poetry stanzas using the translation's structure.
export const renderScripturePassage = (container: HTMLElement, verses: BibleVerseData[], heading?: string[] | null): void => {
	const headingText = heading?.join(' ').trim();
	if (headingText) {
		container.createEl('p', { cls: 'scripture-sidebar-chapter-heading' })
			.createSpan({ cls: 'chapter-heading', text: headingText });
	}
	let proseBlock: HTMLParagraphElement | null = null;
	let poetryBlock: HTMLElement | null = null;
	for (const verse of verses) {
		if (verse.poetry) {
			proseBlock = null;
			if (!poetryBlock || verse.newParagraph) {
				poetryBlock = container.createDiv({ cls: 'scripture-sidebar-poetry' });
			}
			const verseEl = poetryBlock.createDiv({
				cls: 'scripture-sidebar-verse scripture-sidebar-poetry-line',
				attr: { 'data-scripture-verse': String(verse.verse) },
			});
			renderVerseContent(verseEl, verse, true);
			continue;
		}

		poetryBlock = null;
		if (!proseBlock || verse.newParagraph) {
			proseBlock = container.createEl('p', { cls: 'scripture-sidebar-paragraph' });
		}
		const verseEl = proseBlock.createSpan({
			cls: 'scripture-sidebar-verse',
			attr: { 'data-scripture-verse': String(verse.verse) },
		});
		renderVerseContent(verseEl, verse, false);
		proseBlock.appendText(' ');
	}
};

const renderVerseContent = (container: HTMLElement, verse: BibleVerseData, breakLines: boolean): void => {
	container.createEl('sup', { text: String(verse.verse) });
	verse.content.forEach((line, index) => {
		if (index > 0) container.createEl('br');
		const target = breakLines ? container.createSpan() : container;
		// Keep a trailing dash with its word without injecting invisible characters into native copies.
		const ending = /\S+—$/u.exec(line);
		if (ending) {
			target.appendText(line.slice(0, ending.index));
			target.createSpan({ cls: 'scripture-sidebar-line-ending', text: ending[0] });
		} else {
			target.appendText(line);
		}
	});
};
