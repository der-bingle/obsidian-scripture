import { App, Notice, Platform, PluginSettingTab, normalizePath } from 'obsidian';
import type { SettingDefinitionItem } from 'obsidian';
import type { BibleTranslation } from './types';
import { BibleDataLoader } from './bible-data-loader';
import { TranslationModal } from './translation-modal';
import { changeTranslation } from './translation-settings';
import { buildSettingDefinitions } from './settings-definitions';
import type Scripture from './main';

const STYLE_SETTINGS_ID = 'obsidian-style-settings';

interface SettingModalLike {
	openTabById: (id: string) => unknown;
}

// Obsidian's settings modal is not in the public typings, so check the shape before calling it
const getSettingModal = (app: App): SettingModalLike | null => {
	const modal: unknown = (app as unknown as { setting?: unknown }).setting;
	if (typeof modal !== 'object' || modal === null) return null;
	return typeof (modal as { openTabById?: unknown }).openTabById === 'function'
		? modal as SettingModalLike
		: null;
};

export class ScriptureSettingTab extends PluginSettingTab {
	icon = 'book-open-text';
	private readonly dataLoader: BibleDataLoader;

	// Session-only results of full validation, translation name to error message
	private readonly validationErrors = new Map<string, string>();

	constructor(app: App, private readonly plugin: Scripture) {
		super(app, plugin);
		this.dataLoader = new BibleDataLoader(app);
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return buildSettingDefinitions(this.plugin.settings, {
			problems: translation => this.findProblem(translation),
			hasStyleSettings: this.hasStyleSettings(),
			modifierKey: Platform.isMacOS ? 'Cmd' : 'Ctrl',
			editTranslation: translation => this.openTranslationModal(translation),
			checkTranslations: () => void this.checkTranslations(),
			openStyleSettings: () => this.openStyleSettings(),
		});
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		const settings = this.plugin.settings;
		if (!(key in settings)) return;
		const readingChanged = key === 'readingVerseNumbers' && settings.readingVerseNumbers !== value;
		(settings as unknown as Record<string, unknown>)[key] = value;
		await this.plugin.saveSettings();
		if (readingChanged) this.plugin.refreshVerseDisplay();
		this.update();
	}

	// Cheap checks that run on every render, then the last full validation result
	private findProblem(translation: BibleTranslation): string | null {
		if (!this.app.vault.getFileByPath(normalizePath(translation.filePath))) return 'File not found';
		if (translation.availableAsNotes && translation.notesDirectory
			&& !this.app.vault.getFolderByPath(normalizePath(translation.notesDirectory))) {
			return 'Notes folder not found';
		}
		return this.validationErrors.get(translation.name) ?? null;
	}

	private hasStyleSettings(): boolean {
		const plugins: unknown = (this.app as unknown as { plugins?: unknown }).plugins;
		const enabled: unknown = (plugins as { enabledPlugins?: unknown } | undefined)?.enabledPlugins;
		return enabled instanceof Set && enabled.has(STYLE_SETTINGS_ID);
	}

	private openStyleSettings(): void {
		const modal = getSettingModal(this.app);
		if (!modal || !this.hasStyleSettings()) {
			new Notice('Open Style Settings from the settings window.');
			return;
		}
		modal.openTabById(STYLE_SETTINGS_ID);
	}

	private openTranslationModal(previous: BibleTranslation | null): void {
		new TranslationModal(
			this.app,
			previous,
			this.plugin.settings,
			(next, isCurrent) => this.saveTranslation(previous, next, isCurrent),
			async translation => { await this.saveTranslation(translation, null); },
		).open();
	}

	private async saveTranslation(previous: BibleTranslation | null, next: BibleTranslation | null, isCurrent?: () => boolean): Promise<boolean> {
		if (next) {
			const validation = await this.dataLoader.validateTranslation(next);
			if (isCurrent && !isCurrent()) return false;
			if (!validation.isValid) {
				this.validationErrors.set(next.name, validation.errorMessage ?? 'Invalid');
				new Notice(`Error: ${validation.errorMessage}`);
				return false;
			}
		}
		const settings = this.plugin.settings;
		try {
			Object.assign(settings, changeTranslation(settings, previous, next));
		} catch (error) {
			new Notice(error instanceof Error ? error.message : 'Unable to update translations');
			return false;
		}
		if (previous) this.validationErrors.delete(previous.name);
		if (next) this.validationErrors.delete(next.name);
		await this.plugin.saveSettings();
		this.plugin.refreshVerseDisplay();
		this.update();
		const action = !next ? 'Removed' : previous ? 'Updated' : 'Added';
		new Notice(`${action} translation: ${next?.name ?? previous?.name}`);
		return true;
	}

	private async checkTranslations(): Promise<void> {
		const { translations } = this.plugin.settings;
		let problems = 0;
		for (const translation of translations) {
			const validation = await this.dataLoader.validateTranslation(translation);
			if (validation.isValid) this.validationErrors.delete(translation.name);
			else {
				this.validationErrors.set(translation.name, validation.errorMessage ?? 'Invalid');
				problems++;
			}
		}
		this.update();
		const count = `${translations.length} ${translations.length === 1 ? 'translation' : 'translations'}`;
		new Notice(`Checked ${count}: ${problems === 0 ? 'all OK' : `${problems} ${problems === 1 ? 'problem' : 'problems'}`}`);
	}
}
