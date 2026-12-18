import { Menu, setIcon } from 'obsidian';
import type { CopyAction } from './sidebar-copy';

interface ToolbarActions {
	back: () => void;
	forward: () => void;
	copy: (action: CopyAction) => void;
	clear: () => void;
	openFromClipboard: () => Promise<void>;
	openSettings: () => void;
}

export const createSidebarToolbar = (parent: HTMLElement, actions: ToolbarActions) => {
	const status = parent.createDiv({ cls: 'scripture-sidebar-selection', attr: { role: 'status' } });
	const bar = parent.createDiv({ cls: 'scripture-sidebar-actions', attr: { role: 'group', 'aria-label': 'Reading actions' } });

	const button = (label: string, icon: string, run?: () => void, title = label) => {
		const el = bar.createEl('button', {
			cls: 'clickable-icon', attr: { type: 'button', 'aria-label': title, title },
		});
		setIcon(el.createSpan(), icon);
		el.createSpan({ cls: 'scripture-sidebar-action-label', text: label });
		if (run) el.addEventListener('click', run);
		return el;
	};

	const back = button('Back', 'arrow-left', actions.back);
	const forward = button('Forward', 'arrow-right', actions.forward);
	const preferences = button('Aa', 'type', undefined, 'Reading preferences');
	const text = button('Text', 'copy', () => actions.copy('text'), 'Copy text');
	const callout = button('Callout', 'message-square-quote', () => actions.copy('callout'), 'Copy callout');
	const reference = button('Reference', 'book-marked', () => actions.copy('reference'), 'Copy reference');
	const link = button('Link', 'link', () => actions.copy('link'));
	const add = button('Add', 'list-plus');
	link.addClass('scripture-sidebar-fixed');
	add.addClass('scripture-sidebar-fixed');
	add.disabled = true;
	const more = button('More', 'ellipsis', () => {
		const menu = new Menu();
		menu.addItem(item => item.setTitle('Open sidebar from clipboard').setIcon('clipboard-paste')
			.onClick(actions.openFromClipboard));
		menu.addItem(item => item.setTitle('Scripture settings').setIcon('settings').onClick(actions.openSettings));
		const rect = more.getBoundingClientRect();
		menu.showAtPosition({ x: rect.left, y: rect.top }, more.ownerDocument);
	});
	const clear = button('Clear', 'x', actions.clear);

	// Leave native selection and its handles alone when a toolbar button is pressed.
	bar.addEventListener('pointerdown', event => {
		if (!status.hidden) event.preventDefault();
	});
	const setSelection = (value: string) => {
		status.setText(value);
		status.hidden = !value;
		for (const control of [back, forward, preferences, more]) control.hidden = !!value;
		for (const control of [text, callout, reference, clear]) control.hidden = !value;
	};
	setSelection('');
	return { back, forward, preferences, link, add, setSelection };
};
