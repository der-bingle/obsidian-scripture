import type { SettingControl, SettingDefinitionItem, SettingDefinitionPage } from 'obsidian';
import { formatReferenceDisplay } from './reference-format';
import { resolveScriptureLink } from './scripture-link';
import { listSourceFormat } from './scripture-list-normalization';
import { getNoteEnabledTranslations } from './bible-note-utils';
import { orderTranslations } from './translation-order';
import type { BibleTranslation, BibleVerse, ReferenceFormat, ScriptureSettings } from './types';

// Data and callbacks the settings tab supplies. The builder never touches Obsidian itself.
export interface SettingsContext {
	// The problem text for a translation, or null when it looks fine
	problems: (translation: BibleTranslation) => string | null;
	hasStyleSettings: boolean;
	modifierKey: 'Cmd' | 'Ctrl';
	editTranslation: (translation: BibleTranslation | null) => void;
	checkTranslations: () => void;
	openStyleSettings: () => void;
}

export interface TranslationChip {
	text: string;
	cls: string[];
}

const CHIP_CLASS = 'scripture-translation-chip';

// James 1:16-18, used by every live preview
const sampleVerses: BibleVerse[] = [16, 17, 18].map(verse => ({
	id: `JAS.001.${String(verse).padStart(3, '0')}`,
	book: 'James',
	chapter: 1,
	verse,
	content: [],
}));

const referenceFormatLabels: Record<ReferenceFormat, string> = {
	'full-name': 'Full book name',
	'standard-abbrev': 'Abbreviation',
	'english-abbrev': 'Abbreviation with period',
	'chapter-verse': 'Chapter and verse only',
};

const destinationLabels = { note: 'Chapter note', sidebar: 'Sidebar' };

const pick = <K extends string>(labels: Record<string, string>, keys: K[]): Record<string, string> =>
	Object.fromEntries(keys.map(key => [key, labels[key] ?? key]));

const dropdown = (key: keyof ScriptureSettings, options: Record<string, string>): SettingControl =>
	({ type: 'dropdown', key, options });

const toggle = (key: keyof ScriptureSettings): SettingControl => ({ type: 'toggle', key });

// Takes the settings, returns the sample passage as shown with the given format
const previewReference = (settings: ScriptureSettings, format: ReferenceFormat, translation = settings.defaultTranslation): string =>
	formatReferenceDisplay(sampleVerses, translation, settings.defaultTranslation, settings.translationDisplay, format);

// Show both cases so Always and Except the default visibly differ.
const previewSuffix = (settings: ScriptureSettings, translations: BibleTranslation[]): string => {
	const other = translations.find(t => t.name !== settings.defaultTranslation)?.name
		?? (settings.defaultTranslation === 'NLT' ? 'CSB' : 'NLT');
	const primary = previewReference(settings, 'standard-abbrev');
	const alternate = previewReference(settings, 'standard-abbrev', other);
	return primary === alternate ? `Example: ${primary}` : `Examples: ${primary} and ${alternate}`;
};

// Takes the settings, returns the sample wikilink, or null when no translation has chapter notes
const previewWikilink = (settings: ScriptureSettings): string | null => {
	const { target } = resolveScriptureLink(settings, settings.defaultTranslation, 'James', 1, 16);
	if (!target) return null;
	return `[[${target}|${previewReference(settings, settings.linkTextFormat)}]]`;
};

// Takes the settings and a path style, returns an example chapter link
const previewLinkPath = (settings: ScriptureSettings, pathFormat: ScriptureSettings['linkPathFormat']): string => {
	const { target } = resolveScriptureLink(
		{ ...settings, linkPathFormat: pathFormat },
		settings.defaultTranslation,
		'James',
		5,
		19,
	);
	return `[[${target ?? (pathFormat === 'basename' ? 'James 5#19' : 'Bible/James 5#19')}]]`;
};

// Takes a translation, returns the pills shown under its name
export const buildTranslationChips = (
	translation: BibleTranslation,
	isDefault: boolean,
	problem: string | null,
): TranslationChip[] => {
	const chips: TranslationChip[] = [];
	if (isDefault) chips.push({ text: 'Default', cls: [CHIP_CLASS, 'is-default'] });
	chips.push({
		text: translation.availableAsNotes && translation.notesDirectory ? 'Chapter notes' : 'Text only',
		cls: [CHIP_CLASS],
	});
	if (problem) chips.push({ text: problem, cls: [CHIP_CLASS, 'is-problem'] });
	return chips;
};

const describeTranslation = (translation: BibleTranslation, chips: TranslationChip[]): DocumentFragment =>
	createFragment(fragment => {
		fragment.appendText(translation.fullName);
		const row = fragment.createDiv({ cls: 'scripture-translation-chips' });
		for (const chip of chips) row.createSpan({ cls: chip.cls, text: chip.text });
	});

const countLabel = (count: number): string =>
	count === 0 ? 'None yet' : count === 1 ? '1 translation' : `${count} translations`;

const buildTranslationsPage = (settings: ScriptureSettings, context: SettingsContext): SettingDefinitionPage => {
	const ordered = orderTranslations(settings.translations, settings.defaultTranslation);
	const problemCount = ordered.filter(translation => context.problems(translation)).length;

	return {
		type: 'page',
		name: 'Translations',
		id: 'translations',
		displayValue: countLabel(ordered.length) + (problemCount ? ` · ${problemCount} ${problemCount === 1 ? 'problem' : 'problems'}` : ''),
		status: problemCount ? 'warning' : null,
		items: [{
			type: 'list',
			emptyState: 'No translations yet. Add a Bible JSON file to start.',
			addItem: { name: 'Add translation', action: () => context.editTranslation(null) },
			extraButtons: [button => button
				.setIcon('refresh-cw')
				.setTooltip('Check translation files')
				.onClick(context.checkTranslations)],
			items: ordered.map(translation => {
				const chips = buildTranslationChips(translation, translation.name === settings.defaultTranslation, context.problems(translation));
				return {
					name: translation.name,
					id: translation.name,
					aliases: [translation.fullName],
					desc: describeTranslation(translation, chips),
					action: () => context.editTranslation(translation),
				};
			}),
		}],
	};
};

// Takes the current settings and context, returns every definition for the settings tab
export const buildSettingDefinitions = (settings: ScriptureSettings, context: SettingsContext): SettingDefinitionItem[] => {
	const hasTranslations = settings.translations.length > 0;
	const visible = (): boolean => hasTranslations;
	const ordered = orderTranslations(settings.translations, settings.defaultTranslation);
	const translationOptions = Object.fromEntries(
		ordered.map(translation => [translation.name, `${translation.name} · ${translation.fullName}`]),
	);
	const allFormats = pick(referenceFormatLabels, ['full-name', 'standard-abbrev', 'english-abbrev', 'chapter-verse']);
	const bookFormats = pick(referenceFormatLabels, ['full-name', 'standard-abbrev', 'english-abbrev']);
	const noteTranslations = getNoteEnabledTranslations(settings);
	const canChooseLinkTarget = noteTranslations.length >= 2;
	const wikilink = previewWikilink(settings);
	const linkPreview = wikilink ? `${wikilink}.` : `${previewReference(settings, settings.linkTextFormat)}. Links need a translation with chapter notes.`;

	return [
		{
			type: 'group',
			heading: 'Translations',
			items: [
				{
					name: 'Default translation',
					desc: 'Used when a reference doesn\'t name one: inserting, lists, links and other plugins.',
					aliases: ['primary translation', 'version', 'bible'],
					control: dropdown('defaultTranslation', translationOptions),
					visible,
				},
				buildTranslationsPage(settings, context),
				{
					name: 'Translation in references',
					desc: `Callout titles, links and lists. ${previewSuffix(settings, ordered)}`,
					aliases: ['translation suffix', 'version suffix'],
					control: dropdown('translationDisplay', {
						always: 'Always',
						'except-default': 'Except the default',
						never: 'Never',
					}),
					visible,
				},
			],
		},
		{
			type: 'group',
			heading: 'Sidebar',
			visible,
			items: [
				{
					name: 'New sidebar translation',
					desc: 'Used by the first sidebar and whenever a link or command opens one.',
					control: dropdown('sidebarDefaultTranslation', translationOptions),
				},
				{
					name: 'Reading verse numbers',
					id: 'readingVerseNumbers',
					desc: 'Also used in chapter notes and hover previews. Each sidebar can override this in Reading preferences.',
					aliases: ['show verse numbers', 'hide verse numbers', 'reading verse numbers'],
					control: dropdown('readingVerseNumbers', { none: 'None', first: 'First in each paragraph', all: 'All' }),
				},
			],
		},
		{
			type: 'group',
			heading: 'Inserted passages',
			visible,
			items: [
				{
					name: 'Format',
					desc: 'The starting choice in Insert. You can change it each time.',
					aliases: ['insert scripture', 'output format', 'plain text'],
					control: dropdown('insertFormat', { callout: 'Callout', 'plain-text': 'Plain text' }),
				},
				{
					name: 'Callout title',
					desc: `Preview: ${previewReference(settings, settings.calloutTitleFormat)}`,
					aliases: ['reference format', 'book name'],
					control: dropdown('calloutTitleFormat', allFormats),
				},
				{
					name: 'Inserted verse numbers',
					id: 'insertVerseNumbers',
					desc: 'In inserted and copied passages, and in callouts other plugins request. You can change it each time you insert.',
					aliases: ['inserted verse numbers', 'superscript'],
					control: dropdown('insertVerseNumbers', { none: 'None', all: 'All', 'all-but-first': 'All but the first' }),
				},
				{
					name: 'Callout folding',
					desc: 'Adds + or − after [!scripture] so the callout can collapse.',
					aliases: ['collapse', 'fold'],
					control: dropdown('calloutFolding', {
						'not-foldable': 'Not foldable',
						'foldable-expanded': 'Foldable, open',
						'foldable-collapsed': 'Foldable, closed',
					}),
				},
				{
					name: 'Verse links',
					desc: 'Adds a hidden link to every verse in a range, so each verse gets a backlink.',
					aliases: ['hidden links', 'backlinks'],
					control: toggle('calloutVerseLinks'),
				},
			],
		},
		{
			type: 'group',
			heading: 'Links',
			visible,
			items: [
				{
					name: 'Link text',
					desc: `Preview: ${linkPreview} Also used by Convert references to wikilinks.`,
					aliases: ['wikilink', 'link format'],
					control: dropdown('linkTextFormat', allFormats),
				},
				{
					name: 'Target translation',
					desc: canChooseLinkTarget ? 'Which translation\'s chapter notes links point to.' : 'Needs two translations with chapter notes.',
					control: {
						...dropdown('linkTargetTranslation', { default: 'Default translation', passage: 'Passage\'s translation' }),
						disabled: () => !canChooseLinkTarget,
					},
				},
				{
					name: 'Link path',
					desc: settings.linkPathFormat === 'basename'
						? `Example: ${previewLinkPath(settings, 'basename')}. Use only if every chapter note name is unique.`
						: `Example: ${previewLinkPath(settings, 'configured-path')}`,
					aliases: ['basename', 'folder', 'path'],
					control: dropdown('linkPathFormat', { 'configured-path': 'Full path', basename: 'Note name only' }),
				},
				{
					name: 'Link destination',
					desc: `Where chapter-note links open. ${context.modifierKey}-click and middle-click always open the note.`,
					aliases: ['open in sidebar', 'click', 'tap'],
					control: dropdown('linkDestination', destinationLabels),
				},
				{
					name: 'Hover previews',
					desc: 'Shows the passage when you hover over a chapter-note link. Turn off to use Obsidian\'s page preview instead.',
					aliases: ['hover', 'popover', 'page preview'],
					control: toggle('hoverPreviews'),
				},
			],
		},
		{
			type: 'group',
			heading: 'Scripture lists',
			visible,
			items: [
				{
					name: 'Reference column',
					desc: `Only affects the rendered list. Preview: ${previewReference(settings, settings.listReferenceFormat)}`,
					aliases: ['scriptureList'],
					control: dropdown('listReferenceFormat', allFormats),
				},
				{
					name: 'Reference destination',
					desc: `Where a list reference opens. ${context.modifierKey}-click always opens the note.`,
					control: dropdown('listReferenceDestination', destinationLabels),
				},
				{
					name: 'Source formatting',
					desc: 'Rewrites references in the list\'s source to one style when you leave the block.',
					aliases: ['normalize', 'reformat', 'tidy'],
					control: toggle('listSourceFormatting'),
				},
				{
					name: 'Source book names',
					desc: `Stored references always keep a book name. Preview: ${formatReferenceDisplay(sampleVerses, '', '', 'never', listSourceFormat(settings))}`,
					control: dropdown('listSourceReferenceFormat', bookFormats),
					visible: () => hasTranslations && settings.listSourceFormatting,
				},
				{
					name: 'Source line order',
					desc: 'Book order adds a blank line between the testaments.',
					aliases: ['sort', 'canonical order'],
					control: dropdown('listSourceOrder', { 'as-written': 'As written', book: 'Book order' }),
					visible: () => hasTranslations && settings.listSourceFormatting,
				},
			],
		},
		{
			type: 'group',
			heading: 'Appearance',
			visible,
			items: [
				context.hasStyleSettings
					? {
						name: 'Fonts, colors and spacing',
						desc: 'Change Scripture\'s fonts, colors and spacing in Style Settings.',
						action: context.openStyleSettings,
					}
					: {
						name: 'Fonts, colors and spacing',
						desc: 'Install the Style Settings plugin to change fonts, colors and spacing.',
						disabled: true,
						action: context.openStyleSettings,
					},
			],
		},
	];
};
