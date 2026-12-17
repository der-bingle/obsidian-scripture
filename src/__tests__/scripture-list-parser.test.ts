import { describe, expect, it } from 'vitest';
import { parseScriptureListInput, parseScriptureListPaste, parseScriptureListTranslation } from '../scripture-list-parser';

describe('scripture list parsing', () => {
	it('preserves highlight markers while dropping blank lines', () => {
		expect(parseScriptureListInput('John 3:16\n\n- Romans 8:28\n* Psalm 23')).toEqual([
			{ originalInput: 'John 3:16', reference: 'John 3:16', highlighted: false, highlightMarker: undefined },
			{ originalInput: '- Romans 8:28', reference: 'Romans 8:28', highlighted: true, highlightMarker: '- ' },
			{ originalInput: '* Psalm 23', reference: 'Psalm 23', highlighted: true, highlightMarker: '* ' },
		]);
	});

	it('recognizes configured names literally and only at the end of a list entry', () => {
		const translations = ['NET', 'NET+'].map(name => ({ name, fullName: name, filePath: name + '.json' }));
		expect(parseScriptureListTranslation('John 3:16 (net+)', translations))
			.toEqual({ reference: 'John 3:16', translation: 'NET+' });
		expect(parseScriptureListTranslation('John 3:16 NET.', translations))
			.toEqual({ reference: 'John 3:16 NET.', translation: null });
		expect(parseScriptureListTranslation('John 3:16 NIV', translations))
			.toEqual({ reference: 'John 3:16 NIV', translation: null });
	});

	it('pastes only the leading comma group, merging consecutive verses and carrying the suffix across gaps', () => {
		const translations = ['NET', 'NET+'].map(name => ({ name, fullName: name, filePath: name + '.json' }));
		const text = 'See John 3:16, 17, 19 (net+). Then Romans 8:28.';
		expect(parseScriptureListPaste(text, translations)).toMatchObject([
			{ originalInput: 'John 3:16-17, NET+', reference: 'John 3:16-17, NET+', highlighted: false },
			{ originalInput: 'John 3:19, NET+', reference: 'John 3:19, NET+', highlighted: false },
		]);
	});
});
