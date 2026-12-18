import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../types';
import { changeTranslation, validateTranslationFields } from '../translation-settings';

const csb = { name: 'CSB', fullName: 'Christian Standard Bible', filePath: 'csb.json' };
const net = { name: 'NET', fullName: 'New English Translation', filePath: 'net.json' };

it('tracks the primary and sidebar defaults independently when renaming a translation', () => {
	const settings = { ...DEFAULT_SETTINGS, translations: [csb, net], defaultTranslation: 'CSB', sidebarDefaultTranslation: 'NET' };
	const renamed = changeTranslation(settings, csb, { ...csb, name: 'New CSB' });
	expect(renamed.defaultTranslation).toBe('New CSB');
	expect(renamed.sidebarDefaultTranslation).toBe('NET');
	expect(settings.translations[0]?.name).toBe('CSB');
});

it('sets both defaults for the first translation and clears them after removing the last', () => {
	const first = changeTranslation(DEFAULT_SETTINGS, null, net);
	expect(first).toEqual({ translations: [net], defaultTranslation: 'NET', sidebarDefaultTranslation: 'NET' });
	expect(changeTranslation({ ...DEFAULT_SETTINGS, ...first }, net, null))
		.toEqual({ translations: [], defaultTranslation: '', sidebarDefaultTranslation: '' });
});

it('falls back to the primary when removing a separate sidebar default', () => {
	const settings = { ...DEFAULT_SETTINGS, translations: [net, csb], defaultTranslation: 'CSB', sidebarDefaultTranslation: 'NET' };
	expect(changeTranslation(settings, net, null))
		.toEqual({ translations: [csb], defaultTranslation: 'CSB', sidebarDefaultTranslation: 'CSB' });
});

it('prevents new ambiguous translation names without blocking edits to existing names', () => {
	const settings = { ...DEFAULT_SETTINGS, translations: [csb, net] };
	expect(() => changeTranslation(settings, null, { ...net, name: 'csb' })).toThrow(/already/i);
	expect(() => changeTranslation(settings, net, { ...net, name: 'CSB' })).toThrow(/already/i);
	expect(changeTranslation(settings, csb, { ...csb, fullName: 'Updated' }).translations[0]?.fullName).toBe('Updated');
});

describe('validateTranslationFields', () => {
	const base = { filePath: 'Data/x.json', name: 'XYZ', fullName: 'Example', availableAsNotes: false, notesDirectory: '' };
	const settings = { ...DEFAULT_SETTINGS, translations: [{ name: 'ESV', fullName: 'English', filePath: 'Data/esv.json' }] };

	it('accepts a complete form', () => {
		expect(validateTranslationFields(base, settings, null)).toEqual({});
	});

	it('flags missing fields and a required notes folder', () => {
		const errors = validateTranslationFields({ ...base, filePath: '', name: ' ', fullName: '', availableAsNotes: true }, settings, null);
		expect(Object.keys(errors).sort()).toEqual(['filePath', 'fullName', 'name', 'notesDirectory']);
	});

	it('flags duplicate abbreviations and files except for the translation being edited', () => {
		expect(validateTranslationFields({ ...base, name: 'esv' }, settings, null).name).toContain('already configured');
		expect(validateTranslationFields({ ...base, filePath: 'Data/esv.json' }, settings, null).filePath).toContain('already uses');
		expect(validateTranslationFields({ ...base, name: 'esv', filePath: 'Data/esv.json' }, settings, settings.translations[0]!)).toEqual({});
	});
});
