import { App, ButtonComponent, Modal } from 'obsidian';

// A small yes/no dialog. Closing it any other way than the confirm button does nothing.
export class ConfirmModal extends Modal {
	private confirmed = false;

	constructor(
		app: App,
		private readonly title: string,
		private readonly message: string,
		private readonly confirmLabel: string,
		private readonly onConfirm: () => void | Promise<void>,
	) {
		super(app);
	}

	onOpen(): void {
		this.setTitle(this.title);
		this.contentEl.createEl('p', { text: this.message });

		const row = this.contentEl.createDiv({ cls: 'scripture-modal-button-row' });
		const cancel = new ButtonComponent(row)
			.setButtonText('Cancel')
			.onClick(() => this.close());
		new ButtonComponent(row)
			.setButtonText(this.confirmLabel)
			.setDestructive()
			.onClick(() => {
				this.confirmed = true;
				this.close();
			});
		cancel.buttonEl.focus();
	}

	onClose(): void {
		this.contentEl.empty();
		if (this.confirmed) void this.onConfirm();
	}
}
