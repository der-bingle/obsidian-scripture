import { App, Setting, Notice, Modal, TextComponent, ButtonComponent, ToggleComponent, normalizePath } from 'obsidian';
import { FileSuggest, FolderSuggest } from './file-suggest';
import type { BibleTranslation } from './types';

type SubmitTranslation = (translation: BibleTranslation, isCurrent: () => boolean) => Promise<boolean>;

export class TranslationModal extends Modal {
	private translation: BibleTranslation | null;
	private onSubmit: SubmitTranslation;
	private nameInput!: TextComponent;
	private fullNameInput!: TextComponent;
	private pathInput!: TextComponent;
	private availableAsNotesToggle!: ToggleComponent;
	private notesDirectoryInput!: TextComponent;
	private notesDirectorySetting!: Setting;

	constructor(app: App, translation: BibleTranslation | null, onSubmit: SubmitTranslation) {
		super(app);
		this.translation = translation;
		this.onSubmit = onSubmit;
	}

	onOpen(): void {
		const { contentEl } = this;
		this.setTitle(this.translation ? 'Edit translation' : 'Add translation');

		// File path
		new Setting(contentEl)
			.setName('File path')
			.setDesc('Path to the translation json file (relative to vault root). Selecting a file autofills the name and full name below.')
			.addText(text => {
				this.pathInput = text;
				text
					.setPlaceholder('Bible/ESV/esv.json')
					.setValue(this.translation?.filePath || '')
					.onChange(() => void this.autofillFromPath());
				new FileSuggest(this.app, text.inputEl, 'json');
			});

		// Translation name
		new Setting(contentEl)
			.setName('Translation name')
			.setDesc('A short name for this translation (e.g., ESV, NIV, CSB)')
			.addText(text => {
				this.nameInput = text;
				text
					.setPlaceholder('ESV')
					.setValue(this.translation?.name || '');
			});

		// Translation full name
		new Setting(contentEl)
			.setName('Full name')
			.setDesc('The full name of this translation (e.g., English Standard Version (ESV))')
			.addText(text => {
				this.fullNameInput = text;
				text
					.setPlaceholder('English Standard Version (ESV)')
					.setValue(this.translation?.fullName || '');
			});

		// Available as notes toggle
		new Setting(contentEl)
			.setName('Available as Scripture notes in the vault')
			.setDesc('Check if this translation has Scripture chapter notes in your vault')
			.addToggle(toggle => {
				this.availableAsNotesToggle = toggle;
				toggle
					.setValue(this.translation?.availableAsNotes || false)
					.onChange((value) => {
						this.toggleNotesDirectoryVisibility(value);
					});
			});

		// Notes directory (initially hidden if not available as notes)
		this.notesDirectorySetting = new Setting(contentEl)
			.setName('Scripture notes directory')
			.setDesc('Path to the directory containing Scripture chapter notes (relative to vault root)')
			.addText(text => {
				this.notesDirectoryInput = text;
				text
					.setPlaceholder('Bible/ESV/')
					.setValue(this.translation?.notesDirectory || '');
				new FolderSuggest(this.app, text.inputEl);
			});

		// Set initial visibility
		this.toggleNotesDirectoryVisibility(this.translation?.availableAsNotes || false);

		// Buttons
		const buttonContainer = contentEl.createDiv({ cls: 'scripture-modal-button-row' });

		new ButtonComponent(buttonContainer)
			.setButtonText('Cancel')
			.onClick(() => this.close());

		const submit = new ButtonComponent(buttonContainer)
			.setButtonText(this.translation ? 'Update' : 'Add')
			.setCta()
			.onClick(() => void this.handleSubmit(submit));

		// Focus file path input
		window.setTimeout(() => this.pathInput.inputEl.focus(), 100);
	}

	private toggleNotesDirectoryVisibility(show: boolean): void {
		this.notesDirectorySetting.settingEl.toggleClass('scripture-setting-hidden', !show);
	}

	private async autofillFromPath(): Promise<void> {
		const rawPath = this.pathInput.getValue().trim();
		if (!rawPath) return;

		const file = this.app.vault.getFileByPath(normalizePath(rawPath));
		if (!file) return;

		let data: unknown;
		try {
			data = JSON.parse(await this.app.vault.cachedRead(file));
		} catch {
			return;
		}
		if (typeof data !== 'object' || data === null || this.pathInput.getValue().trim() !== rawPath) return;

		const { translation, fullName } = data as Record<string, unknown>;
		if (typeof translation === 'string' && translation.trim() !== '') {
			this.nameInput.setValue(translation.trim());
		}
		if (typeof fullName === 'string' && fullName.trim() !== '') {
			this.fullNameInput.setValue(fullName.trim());
		}
	}

	private validateForm(): boolean {
		const nameValid = this.nameInput.getValue().trim() !== '';
		const fullNameValid = this.fullNameInput.getValue().trim() !== '';
		const pathValid = this.pathInput.getValue().trim() !== '';

		// If available as notes is checked, notes directory is required
		const notesValid = !this.availableAsNotesToggle.getValue() ||
			this.notesDirectoryInput.getValue().trim() !== '';

		return nameValid && fullNameValid && pathValid && notesValid;
	}

	private async handleSubmit(submit: ButtonComponent): Promise<void> {
		if (!this.validateForm()) {
			new Notice('Please fill in all required fields');
			return;
		}

		const translation: BibleTranslation = {
			name: this.nameInput.getValue().trim(),
			fullName: this.fullNameInput.getValue().trim(),
			filePath: normalizePath(this.pathInput.getValue().trim()),
			availableAsNotes: this.availableAsNotesToggle.getValue(),
			notesDirectory: this.availableAsNotesToggle.getValue()
				? normalizePath(this.notesDirectoryInput.getValue().trim())
				: undefined
		};

		submit.setDisabled(true);
		try {
			if (await this.onSubmit(translation, () => submit.buttonEl.isConnected)) this.close();
		} finally {
			submit.setDisabled(false);
		}
	}

	onClose(): void {
		const { contentEl } = this;
		contentEl.empty();
	}
}
