import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig(
	globalIgnores([
		'node_modules',
		'graphify-out',
		'esbuild.config.mjs',
		'.github/scripts/verify-release.mjs',
		'versions.json',
		'main.js',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: ['eslint.config.mts', 'manifest.json'],
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json'],
			},
		},
	},
	...obsidianmd.configs.recommended,
	{
		rules: {
			'obsidianmd/ui/sentence-case': ['error', {
				brands: ['Bible', 'Scripture', 'Style Settings', 'English Standard Version', 'James', 'John', 'Jas', 'Jas.'],
				acronyms: ['CSB', 'ESV', 'NIV', 'NLT'],
				enforceCamelCaseLower: true,
			}],
		},
	},
);
