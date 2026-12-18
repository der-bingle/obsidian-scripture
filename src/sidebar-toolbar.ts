import { Menu, setIcon, setTooltip } from 'obsidian';
import type { CopyAction } from './sidebar-copy';

interface ToolbarActions {
	back: () => void;
	forward: () => void;
	copy: (action: CopyAction) => void;
	clear: () => void;
	openFromClipboard: () => Promise<void>;
	openSettings: () => void;
}

export const createSidebarToolbar = (parent: HTMLElement, viewport: HTMLElement, actions: ToolbarActions) => {
	const status = viewport.createDiv({ cls: 'scripture-sidebar-selection', attr: { role: 'status' } });
	const bar = parent.createDiv({ cls: 'scripture-sidebar-actions', attr: { role: 'group', 'aria-label': 'Reading actions' } });

	const button = (title: string, content: { icon: string } | { text: string }, run?: () => void) => {
		const el = bar.createEl('button', {
			cls: 'clickable-icon', attr: { type: 'button' },
		});
		setTooltip(el, title, { placement: 'top' });
		if ('icon' in content) setIcon(el, content.icon);
		else el.setText(content.text);
		if (run) el.addEventListener('click', run);
		return el;
	};

	const back = button('Go back', { icon: 'arrow-left' }, actions.back);
	const forward = button('Go forward', { icon: 'arrow-right' }, actions.forward);
	const preferences = button('Reading preferences', { icon: 'a-large-small' });
	const text = button('Copy full verses as text', { text: 'Text' }, () => actions.copy('text'));
	const callout = button('Copy Scripture callout', { text: 'Callout' }, () => actions.copy('callout'));
	const reference = button('Copy plain reference', { text: 'Ref' }, () => actions.copy('reference'));
	const link = button('Copy chapter link', { icon: 'link' }, () => actions.copy('link'));
	const add = button('Add to Scripture list', { icon: 'list-plus' });
	link.addClass('scripture-sidebar-fixed');
	add.addClass('scripture-sidebar-fixed');
	add.disabled = true;
	const more = button('More actions', { icon: 'ellipsis' }, () => {
		const menu = new Menu();
		menu.addItem(item => item.setTitle('Open sidebar from clipboard').setIcon('clipboard-paste')
			.onClick(actions.openFromClipboard));
		menu.addItem(item => item.setTitle('Scripture settings').setIcon('settings').onClick(actions.openSettings));
		const rect = more.getBoundingClientRect();
		menu.showAtPosition({ x: rect.left, y: rect.top }, more.ownerDocument);
	});
	const clear = button('Clear selection', { text: 'Clear' }, actions.clear);

	// Leave native selection and its handles alone when a toolbar button is pressed.
	bar.addEventListener('pointerdown', event => {
		if (!status.hidden) event.preventDefault();
	});
	const setSelection = (value: string, chapter = '') => {
		const passage = value || chapter;
		setTooltip(link, passage ? `Copy link to ${passage}` : 'Copy chapter link', { placement: 'top' });
		status.setText(value);
		const hideStatus = !value;
		if (status.hidden === hideStatus) return;
		status.hidden = hideStatus;
		const selected = !hideStatus;
		bar.setAttribute('aria-label', selected ? 'Selected passage actions' : 'Reading actions');
		for (const control of [back, forward, preferences, more]) control.hidden = selected;
		for (const control of [text, callout, reference, clear]) control.hidden = !selected;
		if (selected) {
			link.setText('Link');
			add.setText('Add');
		} else {
			setIcon(link, 'link');
			setIcon(add, 'list-plus');
		}
	};
	setSelection('');
	return { back, forward, preferences, link, add, setSelection };
};
