import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { SettingDefinitionItem } from 'obsidian';
import { DEFAULT_SETTINGS } from '../types';
import type { BibleTranslation, ScriptureSettings } from '../types';

vi.mock('obsidian', () => ({ normalizePath: (path: string) => path }));

const { buildSettingDefinitions, buildTranslationChips } = await import('../settings-definitions');

// Minimal stand-in for Obsidian's createFragment: records text and chips
const fakeFragment = () => {
	const fragment = {
		text: '',
		spans: [] as { cls: string[]; text: string }[],
		appendText(value: string) { fragment.text += value; },
		createDiv() { return fragment; },
		createSpan(options: { cls: string[]; text: string }) { fragment.spans.push(options); return fragment; },
	};
	return fragment;
};

beforeAll(() => {
	(globalThis as Record<string, unknown>).createFragment = (callback: (f: unknown) => void) => {
		const fragment = fakeFragment();
		callback(fragment);
		return fragment;
	};
});

const csb: BibleTranslation = { name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'Data/csb.json', availableAsNotes: true, notesDirectory: 'Bible/CSB' };
const nlt: BibleTranslation = { name: 'NLT', fullName: 'New Living Translation', filePath: 'Data/nlt.json', availableAsNotes: true, notesDirectory: 'Bible/NLT' };
const esv: BibleTranslation = { name: 'ESV', fullName: 'English Standard Version', filePath: 'Data/esv.json' };

const settingsWith = (overrides: Partial<ScriptureSettings> = {}): ScriptureSettings => ({
	...DEFAULT_SETTINGS,
	translations: [nlt, csb, esv],
	defaultTranslation: 'CSB',
	sidebarDefaultTranslation: 'CSB',
	...overrides,
});

const makeContext = (overrides: Record<string, unknown> = {}) => ({
	problems: () => null as string | null,
	hasStyleSettings: true,
	modifierKey: 'Cmd' as const,
	editTranslation: vi.fn(),
	checkTranslations: vi.fn(),
	openStyleSettings: vi.fn(),
	...overrides,
});

// One flat view over every definition shape, so tests can walk groups, pages and rows alike
interface Loose {
	type: string;
	id: string;
	name: string;
	heading: string;
	desc: string | DocumentFragment;
	displayValue: string | (() => string);
	status: 'warning' | null | (() => 'warning' | null);
	visible: boolean | (() => boolean);
	disabled: boolean | (() => boolean);
	aliases: string[];
	items: Loose[];
	emptyState: string;
	addItem: { name: string; action: (el: HTMLElement) => void };
	action: (el?: HTMLElement, index?: number) => void;
	control: { key: string; type: string; options: Record<string, string>; disabled?: boolean | (() => boolean) };
}
const build = (settings = settingsWith(), context = makeContext()) =>
	buildSettingDefinitions(settings, context) as unknown as Loose[];
// Takes a lookup result, returns it or fails the test with a clear message
const found = <T>(value: T | undefined, what: string): T => {
	if (value === undefined) throw new Error(`Missing ${what}`);
	return value;
};
// Takes a static or computed flag, returns its current value
const evaluate = (flag: boolean | (() => boolean) | undefined): boolean =>
	typeof flag === 'function' ? flag() : flag ?? false;
const group = (defs: Loose[], heading: string): Loose => found(defs.find(d => d.heading === heading), `group ${heading}`);
const row = (defs: Loose[], heading: string, key: string): Loose =>
	found(group(defs, heading).items.find(item => (item.id ?? item.control?.key ?? item.name) === key), `row ${key}`);
const pageOf = (defs: Loose[]): Loose => found(group(defs, 'Translations').items.find(item => item.type === 'page'), 'translations page');
const isVisible = (item: Loose): boolean =>
	typeof item.visible === 'function' ? item.visible() : item.visible !== false;

describe('settings definitions', () => {
	it('lists the sections in order', () => {
		expect(build().map(d => d.heading)).toEqual([
			'Translations', 'Sidebar', 'Inserted passages', 'Links', 'Scripture lists', 'Appearance',
		]);
	});

	it('names every row with the expected key or id', () => {
		const defs = build();
		const keys = (heading: string) => group(defs, heading).items.map((i: Loose) => i.id ?? i.control?.key ?? i.name);
		expect(keys('Translations')).toEqual(['defaultTranslation', 'translations', 'translationDisplay']);
		expect(keys('Sidebar')).toEqual(['sidebarDefaultTranslation', 'readingVerseNumbers']);
		expect(keys('Inserted passages')).toEqual(['insertFormat', 'calloutTitleFormat', 'insertVerseNumbers', 'calloutFolding', 'calloutVerseLinks']);
		expect(keys('Links')).toEqual(['linkTextFormat', 'linkTargetTranslation', 'linkPathFormat', 'linkDestination', 'hoverPreviews']);
		expect(keys('Scripture lists')).toEqual(['listReferenceFormat', 'listReferenceDestination', 'listSourceFormatting', 'listSourceReferenceFormat', 'listSourceOrder']);
		expect(keys('Appearance')).toEqual(['Fonts, colors and spacing']);
	});

	// Settings search lists bare row names, so the two verse number rows need distinct names
	it('names the two verse number rows distinctly', () => {
		const defs = build();
		expect(row(defs, 'Sidebar', 'readingVerseNumbers').name).toBe('Reading verse numbers');
		expect(row(defs, 'Inserted passages', 'insertVerseNumbers').name).toBe('Inserted verse numbers');
	});

	it('orders translation options with the default first', () => {
		const options = row(build(), 'Translations', 'defaultTranslation').control.options;
		expect(Object.entries(options)).toEqual([
			['CSB', 'CSB · Christian Standard Bible'],
			['ESV', 'ESV · English Standard Version'],
			['NLT', 'NLT · New Living Translation'],
		]);
	});

	it('previews the translation suffix with a non-default translation', () => {
		const desc = row(build(), 'Translations', 'translationDisplay').desc;
		expect(desc).toContain('Jas 1:16–18, ESV');
		expect(row(build(settingsWith({ translations: [csb], defaultTranslation: 'CSB' })), 'Translations', 'translationDisplay').desc).toContain('NLT');
	});

	it('distinguishes all three suffix choices even with only the default NLT loaded', () => {
		const preview = (translationDisplay: ScriptureSettings['translationDisplay']) =>
			row(build(settingsWith({ translations: [nlt], defaultTranslation: 'NLT', translationDisplay })),
				'Translations', 'translationDisplay').desc;
		expect(preview('always')).toContain('Jas 1:16–18, NLT and Jas 1:16–18, CSB');
		expect(preview('except-default')).toContain('Jas 1:16–18 and Jas 1:16–18, CSB');
		expect(preview('never')).toMatch(/Example: Jas 1:16–18$/);
	});

	it('previews each callout title format', () => {
		const preview = (format: ScriptureSettings['calloutTitleFormat']) =>
			row(build(settingsWith({ calloutTitleFormat: format })), 'Inserted passages', 'calloutTitleFormat').desc;
		expect(preview('full-name')).toBe('Preview: James 1:16–18');
		expect(preview('standard-abbrev')).toBe('Preview: Jas 1:16–18');
		expect(preview('chapter-verse')).toBe('Preview: 1:16–18');
		expect(preview('english-abbrev')).toBe('Preview: Jas. 1:16–18');
	});

	it('previews the link text as a wikilink, or explains why not', () => {
		const withNotes = row(build(), 'Links', 'linkTextFormat').desc;
		expect(withNotes).toContain('[[Bible/CSB/James 1#16|');
		const none = row(build(settingsWith({ translations: [esv], defaultTranslation: 'ESV' })), 'Links', 'linkTextFormat').desc;
		expect(none).toContain('Links need a translation with chapter notes.');
		expect(none).not.toContain('[[');
	});

	it('disables the target translation with fewer than two note translations', () => {
		const enabled = row(build(), 'Links', 'linkTargetTranslation');
		expect(evaluate(enabled.control.disabled)).toBe(false);
		expect(enabled.desc).toBe('Which translation\'s chapter notes links point to.');
		const disabled = row(build(settingsWith({ translations: [csb, esv] })), 'Links', 'linkTargetTranslation');
		expect(evaluate(disabled.control.disabled)).toBe(true);
		expect(disabled.desc).toBe('Needs two translations with chapter notes.');
	});

	it('switches the link path description', () => {
		expect(row(build(), 'Links', 'linkPathFormat').desc).toBe('Example: [[Bible/CSB/James 5#19]]');
		const basename = row(build(settingsWith({ linkPathFormat: 'basename' })), 'Links', 'linkPathFormat').desc;
		expect(basename).toBe('Example: [[James 5#19]]. Use only if every chapter note name is unique.');
	});

	it('uses the modifier key in destination descriptions', () => {
		const defs = build(settingsWith(), makeContext({ modifierKey: 'Ctrl' }));
		expect(row(defs, 'Links', 'linkDestination').desc).toContain('Ctrl-click');
		expect(row(defs, 'Scripture lists', 'listReferenceDestination').desc).toContain('Ctrl-click');
	});

	it('shows the source rows only when source formatting is on', () => {
		const rows = (on: boolean) => ['listSourceReferenceFormat', 'listSourceOrder']
			.map(key => isVisible(row(build(settingsWith({ listSourceFormatting: on })), 'Scripture lists', key)));
		expect(rows(false)).toEqual([false, false]);
		expect(rows(true)).toEqual([true, true]);
	});

	it('previews rendered list labels and stored book names independently', () => {
		const defs = build(settingsWith({
			listSourceFormatting: true, translationDisplay: 'always',
			listReferenceFormat: 'chapter-verse', listSourceReferenceFormat: 'english-abbrev',
		}));
		expect(row(defs, 'Scripture lists', 'listReferenceFormat').desc).toContain('1:16–18, CSB');
		expect(row(defs, 'Scripture lists', 'listSourceReferenceFormat').desc).toMatch(/Jas\. 1:16–18$/);
	});

	it('shows only the translations section with no translations', () => {
		const defs = build(settingsWith({ translations: [], defaultTranslation: '' }));
		const visible = defs.filter(isVisible).map(d => d.heading);
		expect(visible).toEqual(['Translations']);
		const items = group(defs, 'Translations').items;
		expect(items.filter(isVisible).map((i: Loose) => i.id)).toEqual(['translations']);
		const page = found(items.find(i => i.type === 'page'), 'translations page');
		expect(page.displayValue).toBe('None yet');
		expect(found(page.items[0], 'translation list').emptyState).toContain('No translations yet');
	});

	it('summarises translations and problems on the page', () => {
		const clean = pageOf(build());
		expect(clean.displayValue).toBe('3 translations');
		expect(clean.status).toBeNull();
		const defs = build(settingsWith(), makeContext({ problems: (t: BibleTranslation) => t.name === 'ESV' ? 'File not found' : null }));
		const page = pageOf(defs);
		expect(page.displayValue).toBe('3 translations · 1 problem');
		expect(page.status).toBe('warning');
		const single = pageOf(build(settingsWith({ translations: [csb] })));
		expect(single.displayValue).toBe('1 translation');
	});

	it('lists a clickable action row for each translation', () => {
		const context = makeContext();
		const page = pageOf(build(settingsWith(), context));
		const list = found(page.items[0], 'translation list');
		expect(list.items.map((i: Loose) => i.id)).toEqual(['CSB', 'ESV', 'NLT']);
		expect(found(list.items[0], 'CSB row').aliases).toEqual(['Christian Standard Bible']);
		found(list.items[1], 'ESV row').action();
		expect(context.editTranslation).toHaveBeenCalledWith(esv);
		list.addItem.action({} as HTMLElement);
		expect(context.editTranslation).toHaveBeenLastCalledWith(null);
	});

	it('builds chips for default, notes and problems', () => {
		expect(buildTranslationChips(csb, true, null).map(c => c.text)).toEqual(['Default', 'Chapter notes']);
		const text = buildTranslationChips(esv, false, 'File not found');
		expect(text.map(c => c.text)).toEqual(['Text only', 'File not found']);
		expect(text[1]!.cls).toContain('is-problem');
		expect(buildTranslationChips(csb, true, null)[0]!.cls).toContain('is-default');
	});

	it('enables or disables the appearance row', () => {
		const context = makeContext();
		const on = row(build(settingsWith(), context), 'Appearance', 'Fonts, colors and spacing');
		on.action();
		expect(context.openStyleSettings).toHaveBeenCalled();
		expect(on.disabled).toBeUndefined();
		const off = row(build(settingsWith(), makeContext({ hasStyleSettings: false })), 'Appearance', 'Fonts, colors and spacing');
		expect(off.disabled).toBe(true);
		expect(off.desc).toContain('Install the Style Settings plugin');
	});
});

describe('definition type', () => {
	it('returns the declared item type', () => {
		const defs: SettingDefinitionItem[] = buildSettingDefinitions(settingsWith(), makeContext());
		expect(defs.length).toBeGreaterThan(0);
	});
});
