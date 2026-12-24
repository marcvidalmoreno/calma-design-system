// Behaviour of the four overlay parts in the Overlays round. The browser does most of it (<dialog>, popover, anchors);
// this adds what it does not: arrow keys in the menu, toasts, tooltip timing. A pick moves this to src/scripts/.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ── Confirm dialog: opens from [data-ds-dialog="id"]. The browser traps focus, closes on Esc and returns focus.
export function dialogs(onConfirm) {
	for (const btn of $$('[data-ds-dialog]')) {
		const dialog = document.getElementById(btn.dataset.dsDialog);
		btn.addEventListener('click', () => {
			if (document.querySelector('dialog:modal')) return; // a dialog never opens another dialog
			dialog.returnValue = '';
			dialog.showModal();
		});
		dialog.addEventListener('close', () => { if (dialog.returnValue === 'confirm') onConfirm?.(btn); });
	}
}

// ── Toast: stays until closed. Closing one with the keyboard moves focus to the next toast, else back to where it was.
export function toasts(region) {
	region.showPopover();
	const live = document.createElement('span');
	live.className = 'ds-visually-hidden';
	live.setAttribute('role', 'status');
	document.body.append(live);
	const all = () => $$('.ds-toast:not([data-leaving])', region);
	const count = () => all().forEach((t, i, list) => {
		const c = t.querySelector('.ds-toast-count');
		if (c) c.textContent = i === list.length - 1 && i > 0 ? `${i} older` : '';
	});
	async function close(t) {
		if ('leaving' in t.dataset) return;
		const hadFocus = t.contains(document.activeElement);
		t.dataset.leaving = '';
		const refocus = () => { const next = all().at(-1); (next ? next.querySelector('button:last-of-type') : t.opener)?.focus(); };
		if (hadFocus) refocus(); // at once: focus must not wait for the fade
		await Promise.race([Promise.allSettled(t.getAnimations().map((a) => a.finished)), new Promise((r) => setTimeout(r, 200))]);
		const lost = hadFocus && (t.contains(document.activeElement) || document.activeElement === document.body);
		t.remove();
		count();
		if (lost) refocus(); // variant C shows the next toast only now
	}
	function show({ text, detail, undo }) {
		// Raise the region above anything opened since, without hiding it when nothing covers it.
		if (document.querySelector('dialog:modal')) { region.hidePopover(); region.showPopover(); }
		const t = document.getElementById('toast-template').content.firstElementChild.cloneNode(true);
		t.opener = document.activeElement;
		t.querySelector('strong').textContent = text;
		t.querySelector('.ds-toast-detail').textContent = detail ?? '';
		const [undoBtn, closeBtn] = t.querySelectorAll('button');
		if (undo) undoBtn.addEventListener('click', () => { undo(); live.textContent = 'Undone'; close(t); });
		else undoBtn.remove();
		closeBtn.addEventListener('click', () => close(t));
		t.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(t); });
		region.append(t);
		count();
	}
	return { show, closeAll: () => all().forEach(close) };
}

// ── Row menu: one popover, many buttons (popovertarget). Esc, click outside and focus return come from the browser.
export function menus(onPick) {
	for (const menu of $$('.ds-menu[popover]')) {
		let opener;
		const items = () => $$('[role="menuitem"]', menu);
		const openers = $$(`[popovertarget="${menu.id}"]`);
		for (const b of openers) {
			b.addEventListener('click', () => {
				opener = b;
				const title = menu.querySelector('.ds-menu-title');
				if (title) title.textContent = b.dataset.who;
			});
			b.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); b.click(); } });
		}
		menu.addEventListener('toggle', (e) => {
			for (const b of openers) b.setAttribute('aria-expanded', String(e.newState === 'open' && b === opener));
			if (e.newState === 'open') items()[0].focus();
		});
		menu.addEventListener('keydown', (e) => {
			const list = items();
			const i = list.indexOf(document.activeElement);
			if (e.key === 'Tab') { menu.hidePopover(); return; } // focus is back on the button; Tab moves on from there
			let next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
			if (next === undefined && /^\p{L}$/u.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
				const order = [...list.slice(i + 1), ...list.slice(0, i + 1)];
				next = list.indexOf(order.find((el) => el.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase())));
				if (next < 0) return;
			}
			if (next === undefined) return;
			e.preventDefault();
			list[(next + list.length) % list.length].focus();
		});
		menu.addEventListener('click', (e) => {
			const item = e.target.closest('[role="menuitem"]');
			if (!item) return;
			menu.hidePopover();
			opener?.focus();
			onPick?.(item, opener);
		});
	}
}

// ── Tooltip: [data-ds-tip] on a button with an aria-label. A short wait on hover (none on focus, or when moving along a row).
export function tooltips() {
	const tip = document.createElement('div');
	tip.className = 'ds-tooltip';
	tip.popover = 'manual';
	tip.setAttribute('aria-hidden', 'true'); // the button already has this name, and its description, for screen readers
	document.body.append(tip);
	let current, timer, closedAt = 0;
	const show = (btn) => {
		clearTimeout(timer);
		if (current === btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
		current?.removeAttribute('data-ds-tip-open');
		if (tip.matches(':popover-open')) tip.hidePopover();
		const name = document.createElement('strong');
		name.textContent = btn.getAttribute('aria-label');
		tip.replaceChildren(name);
		const more = document.getElementById(btn.getAttribute('aria-describedby') ?? '');
		if (more) { const line = document.createElement('span'); line.textContent = more.textContent; tip.append(line); }
		btn.setAttribute('data-ds-tip-open', '');
		current = btn;
		tip.showPopover();
	};
	const hide = () => {
		clearTimeout(timer);
		if (!current) return;
		tip.hidePopover();
		current.removeAttribute('data-ds-tip-open'); // the anchor may go now: the fade out is shorter than a frame or two
		current = undefined;
		closedAt = Date.now();
	};
	const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
	for (const btn of $$('[data-ds-tip]')) {
		btn.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') later(() => show(btn), current || Date.now() - closedAt < 300 ? 0 : 400); });
		btn.addEventListener('pointerleave', () => later(hide, 120));
		btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) show(btn); });
		btn.addEventListener('blur', hide);
	}
	tip.addEventListener('pointerenter', () => clearTimeout(timer));
	tip.addEventListener('pointerleave', () => later(hide, 120));
	document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
	return { show, hide };
}
