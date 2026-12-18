import { App, ButtonComponent, Modal, Setting, TextComponent, ToggleComponent, normalizePath } from 'obsidian';
import { ConfirmModal } from './confirm-modal';
import { FileSuggest, FolderSuggest } from './file-suggest';
import { changeTranslation, validateTranslationFields } from './translation-settings';
import type { TranslationFieldErrors, TranslationFields } from './translation-settings';
import type { BibleTranslation, ScriptureSettings } from './types';

type SubmitTranslation = (translation: BibleTranslation, isCurrent: () => boolean) => Promise<boolean>;
type RemoveTranslation = (translation: BibleTranslation) => Promise<void>;

// Takes the translation being removed, returns the confirmation text
const describeRemoval = (settings: ScriptureSettings, translation: BibleTranslation): string => {
	const base = `Scripture stops reading ${translation.filePath}. The file and any chapter notes stay in your vault.`;
	if (settings.defaultTranslation !== translation.name) return base;
	const { defaultTranslation } = changeTranslation(settings, translation, null);
	return defaultTranslation ? `${base} ${defaultTranslation} becomes the default translation.` : base;
};

export class TranslationModal extends Modal {
	private nameInput!: TextComponent;
	private fullNameInput!: TextComponent;
	private pathInput!: TextComponent;
	private notesToggle!: ToggleComponent;
	private notesDirectoryInput!: TextComponent;
	private notesDirectorySetting!: Setting;
	private submitButton!: ButtonComponent;
	private readonly errorEls = new Map<keyof TranslationFields, HTMLElement>();

	constructor(
		app: App,
		private readonly translation: BibleTranslation | null,
		private readonly settings: ScriptureSettings,
		private readonly onSubmit: SubmitTranslation,
		private readonly onRemove: RemoveTranslation,
	) {
		super(app);
	}

	onOpen(): void {
		const { contentEl } = this;
		this.setTitle(this.translation ? 'Edit translation' : 'Add translation');

		this.addTextField(contentEl, 'filePath', 'Bible data file',
			'A JSON file in this vault. Choosing one fills in the names below.',
			'Example: Bible/ESV/esv.json', this.translation?.filePath, text => {
				this.pathInput = text;
				const usedElsewhere = new Set(this.settings.translations
					.filter(item => item !== this.translation)
					.map(item => normalizePath(item.filePath)));
				new FileSuggest(this.app, text.inputEl, 'json', file => usedElsewhere.has(file.path));
				text.onChange(() => void this.autofillFromPath());
			});

		this.addTextField(contentEl, 'name', 'Abbreviation',
			'Used after references, as in John 3:16 ESV. Must be unique.',
			'Example: ESV', this.translation?.name, text => { this.nameInput = text; });

		this.addTextField(contentEl, 'fullName', 'Full name', 'Shown in menus.',
			'Example: English Standard Version', this.translation?.fullName, text => { this.fullNameInput = text; });

		new Setting(contentEl)
			.setName('Chapter notes')
			.setDesc('Turn on if this vault has a note for each chapter of this translation.')
			.addToggle(toggle => {
				this.notesToggle = toggle;
				toggle
					.setValue(this.translation?.availableAsNotes ?? false)
					.onChange(value => {
						this.notesDirectorySetting.settingEl.toggle(value);
						if (!value) this.clearError('notesDirectory');
					});
				toggle.toggleEl.setAttribute('aria-label', 'Chapter notes');
			});

		this.notesDirectorySetting = this.addTextField(contentEl, 'notesDirectory', 'Chapter notes folder',
			'The folder that holds them.', 'Example: Bible/ESV', this.translation?.notesDirectory, text => {
				this.notesDirectoryInput = text;
				new FolderSuggest(this.app, text.inputEl);
			});
		this.notesDirectorySetting.settingEl.toggle(this.translation?.availableAsNotes ?? false);

		this.addButtons(contentEl);
		// Obsidian focuses the first field on open. A filled path field would show its suggestions over the next
		// field, so editing starts in Abbreviation instead.
		const firstField = this.translation ? this.nameInput : this.pathInput;
		this.contentEl.win.setTimeout(() => firstField.inputEl.focus(), 100);
	}

	// Adds a labelled text row with an inline error slot and Enter-to-submit
	private addTextField(
		container: HTMLElement,
		field: keyof TranslationFields,
		label: string,
		desc: string,
		placeholder: string,
		value: string | undefined,
		configure: (text: TextComponent) => void,
	): Setting {
		const setting = new Setting(container).setName(label).setDesc(desc);
		setting.addText(text => {
			text.setPlaceholder(placeholder).setValue(value ?? '');
			text.inputEl.setAttribute('aria-label', label);
			text.inputEl.addEventListener('input', () => this.clearError(field));
			text.inputEl.addEventListener('keydown', event => {
				if (event.key === 'Enter' && !event.isComposing && !event.defaultPrevented) {
					event.preventDefault();
					void this.handleSubmit();
				}
			});
			configure(text);
		});
		this.errorEls.set(field, setting.infoEl.createDiv({ cls: 'scripture-field-error', attr: { role: 'alert' } }));
		return setting;
	}

	private addButtons(container: HTMLElement): void {
		const row = container.createDiv({ cls: 'scripture-modal-button-row' });
		const previous = this.translation;
		if (previous) {
			new ButtonComponent(row)
				.setButtonText('Remove')
				.setDestructive()
				.onClick(() => this.confirmRemoval(previous))
				.buttonEl.addClass('scripture-modal-button-start');
		}
		new ButtonComponent(row).setButtonText('Cancel').onClick(() => this.close());
		this.submitButton = new ButtonComponent(row)
			.setButtonText(previous ? 'Save' : 'Add translation')
			.setCta()
			.onClick(() => void this.handleSubmit());
	}

	private confirmRemoval(translation: BibleTranslation): void {
		new ConfirmModal(
			this.app,
			`Remove ${translation.name}?`,
			describeRemoval(this.settings, translation),
			'Remove',
			async () => {
				await this.onRemove(translation);
				this.close();
			},
		).open();
	}

	private showErrors(errors: TranslationFieldErrors): void {
		for (const [field, el] of this.errorEls) {
			const message = errors[field];
			el.setText(message ?? '');
			const input = this.inputFor(field);
			if (message) input?.setAttribute('aria-invalid', 'true');
			else input?.removeAttribute('aria-invalid');
		}
		const first = (Object.keys(errors) as (keyof TranslationFields)[])[0];
		if (first) this.inputFor(first)?.focus();
	}

	private clearError(field: keyof TranslationFields): void {
		this.errorEls.get(field)?.setText('');
		this.inputFor(field)?.removeAttribute('aria-invalid');
	}

	private inputFor(field: keyof TranslationFields): HTMLInputElement | undefined {
		const inputs: Partial<Record<keyof TranslationFields, TextComponent | undefined>> = {
			filePath: this.pathInput,
			name: this.nameInput,
			fullName: this.fullNameInput,
			notesDirectory: this.notesDirectoryInput,
		};
		return inputs[field]?.inputEl;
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
			this.clearError('name');
		}
		if (typeof fullName === 'string' && fullName.trim() !== '') {
			this.fullNameInput.setValue(fullName.trim());
			this.clearError('fullName');
		}
	}

	private readFields(): TranslationFields {
		return {
			filePath: this.pathInput.getValue(),
			name: this.nameInput.getValue(),
			fullName: this.fullNameInput.getValue(),
			availableAsNotes: this.notesToggle.getValue(),
			notesDirectory: this.notesDirectoryInput.getValue(),
		};
	}

	private async handleSubmit(): Promise<void> {
		if (this.submitButton.buttonEl.disabled) return;
		const fields = this.readFields();
		const errors = validateTranslationFields(fields, this.settings, this.translation, normalizePath);
		this.showErrors(errors);
		if (Object.keys(errors).length > 0) return;

		const translation: BibleTranslation = {
			name: fields.name.trim(),
			fullName: fields.fullName.trim(),
			filePath: normalizePath(fields.filePath.trim()),
			availableAsNotes: fields.availableAsNotes,
			notesDirectory: fields.availableAsNotes ? normalizePath(fields.notesDirectory.trim()) : undefined,
		};

		this.submitButton.setDisabled(true);
		try {
			if (await this.onSubmit(translation, () => this.submitButton.buttonEl.isConnected)) this.close();
		} finally {
			this.submitButton.setDisabled(false);
		}
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
