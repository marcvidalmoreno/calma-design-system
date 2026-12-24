/* Calma overlays: confirm dialog, toast, row menu and tooltip. The browser does most of it (<dialog>, popover, anchors);
   this adds what it does not. A classic script, not a module: it also works on a page opened with a double-click.
   It listens on the document, so rows and buttons you add later work too.

   Dialog   <button data-ds-dialog="confirm"> opens <dialog class="ds-dialog" id="confirm">.
            Its value="confirm" button fires "ds-confirm" on the dialog: event.detail.opener is the button that opened it.
   Toast    calmaToast('Study archived', { detail: 'It stays in Archive for 30 days.', undo: function () { … } });
   Menu     <button popovertarget="row-menu" aria-haspopup="menu" aria-expanded="false" data-ds-row="Marta Puig"> opens
            <div class="ds-menu" id="row-menu" popover>. A pick fires "ds-pick" on the menu: event.detail is { item, opener }.
            An item with data-ds-dialog="…" opens that dialog instead and fires no "ds-pick": act on "ds-confirm", where the
            opener is the row's button. The row's name also goes into the dialog's ds-dialog-item.
   Tooltip  <button data-ds-tip aria-label="Copy link">. An optional second line: aria-describedby="<id of a hidden element>". */
(function () {
	'use strict';
	if (window.calmaToast) return; // loaded twice: a second set of listeners would run every action twice
	function find(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
	function closest(e, selector) { return e.target && e.target.closest ? e.target.closest(selector) : null; }
	function fire(el, name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail })); }

	// Browsers without CSS anchor positioning: put the part under its button (above when there is no room below) once,
	// and close it when something scrolls.
	var anchored = !!window.CSS && CSS.supports('position-area', 'block-end');
	function place(el, button, centred) {
		if (anchored) return;
		var b = button.getBoundingClientRect();
		var gap = parseFloat(getComputedStyle(el).marginTop) || 0;
		var side = parseFloat(getComputedStyle(el).marginLeft) || 0;
		var w = el.offsetWidth, h = el.offsetHeight, page = document.documentElement;
		var left = centred ? b.left + (b.width - w) / 2 : getComputedStyle(button).direction === 'rtl' ? b.left : b.right - w;
		el.style.left = Math.max(0, Math.min(left, page.clientWidth - w)) - side + 'px';
		el.style.top = (b.bottom + gap * 2 + h > page.clientHeight && b.top > h + gap * 2 ? b.top - h - gap * 2 : b.bottom) + 'px';
	}

	// ── Toast. Stays until closed. Closing one with the keyboard moves focus to the next toast, else back to where it was.
	var region, live;
	function makeRegion() {
		if (region && region.isConnected) return; // a page that redraws its <body> loses it
		region = document.createElement('div');
		region.className = 'ds-toasts';
		region.popover = 'manual';
		region.setAttribute('role', 'status');
		region.setAttribute('aria-atomic', 'false'); // read the new message only, not the whole stack again
		region.setAttribute('aria-label', 'Messages');
		live = document.createElement('span');
		live.className = 'ds-visually-hidden';
		live.setAttribute('role', 'status');
		document.body.append(region, live);
		region.showPopover();
	}
	function closeToast(toast) {
		if (toast.hasAttribute('data-leaving')) return;
		var hadFocus = toast.contains(document.activeElement);
		toast.setAttribute('data-leaving', '');
		if (hadFocus) { // at once: focus must not wait for the fade
			var next = find('.ds-toast:not([data-leaving])', region).pop();
			var target = next ? next.querySelector('button:last-of-type') : toast.dsOpener;
			if (target && target.isConnected) target.focus();
		}
		var done = Promise.all(toast.getAnimations().map(function (a) { return a.finished; })).catch(function () { /* cancelled */ });
		Promise.race([done, new Promise(function (r) { setTimeout(r, 300); })]).then(function () { toast.remove(); });
	}
	window.calmaToast = function (text, options) {
		// Behind an open dialog everything is inert: a toast there has dead buttons and is not read out. It waits for the dialog.
		var dialog = document.querySelector('dialog:modal');
		if (dialog) { dialog.addEventListener('close', function () { window.calmaToast(text, options); }, { once: true }); return; }
		makeRegion();
		var o = options || {};
		var toast = document.createElement('div');
		toast.className = 'ds-toast';
		toast.innerHTML = '<svg class="ds-toast-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="m6.8 10.3 2.2 2.2 4.3-4.6"/></svg>'
			+ '<div class="ds-toast-text"><strong></strong></div>'
			+ (o.undo ? '<button class="ds-btn ds-btn--ghost" type="button">Undo</button>' : '')
			+ '<button class="ds-btn ds-btn--ghost ds-btn--icon" type="button" aria-label="Close message"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>';
		toast.querySelector('strong').textContent = text; // text, never HTML: names people typed are safe
		if (o.detail) {
			var detail = document.createElement('span');
			detail.className = 'ds-toast-detail';
			detail.textContent = o.detail;
			toast.querySelector('.ds-toast-text').append(detail);
		}
		toast.dsOpener = document.activeElement;
		var buttons = find('button', toast);
		if (o.undo) buttons[0].addEventListener('click', function () {
			if (toast.hasAttribute('data-leaving')) return; // a double click undoes once
			o.undo();
			live.textContent = '';
			setTimeout(function () { live.textContent = 'Undone'; }, 50);
			closeToast(toast);
		});
		buttons[buttons.length - 1].addEventListener('click', function () { closeToast(toast); });
		toast.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeToast(toast); });
		region.append(toast);
		region.scrollTop = region.scrollHeight;
	};

	// ── Row menu. One popover, many buttons. Esc and click outside come from the browser.
	function openers(menu) { return find('[popovertarget="' + CSS.escape(menu.id) + '"]'); }
	function itemsOf(menu) { return find('[role="menuitem"]:not(:disabled, [hidden])', menu); }
	// Runs first (capture), so it also works in rows that stop the click from bubbling.
	document.addEventListener('click', function (e) {
		var button = closest(e, '[popovertarget]');
		var menu = button && document.getElementById(button.getAttribute('popovertarget'));
		if (!menu || !menu.matches('.ds-menu')) return;
		// Another row's button while the menu is open: close it here, and the browser's own click opens it on this row.
		if (menu.matches(':popover-open') && menu.dsOpener !== button) { menu.hidePopover(); button.focus(); }
		menu.dsOpener = button;
		var title = menu.querySelector('.ds-menu-title');
		if (title && button.hasAttribute('data-ds-row')) title.textContent = button.getAttribute('data-ds-row');
	}, true);
	document.addEventListener('click', function (e) {
		var item = closest(e, '.ds-menu [role="menuitem"]');
		if (!item) return;
		var menu = item.closest('.ds-menu');
		menu.hidePopover();
		if (menu.dsOpener) menu.dsOpener.focus();
		// An item with a dialog is not picked until the dialog says so ("ds-confirm").
		if (!item.hasAttribute('data-ds-dialog')) fire(menu, 'ds-pick', { item: item, opener: menu.dsOpener });
	});
	document.addEventListener('toggle', function (e) {
		var menu = e.target;
		if (!menu.matches || !menu.matches('.ds-menu[popover]')) return;
		var open = e.newState === 'open';
		openers(menu).forEach(function (b) { b.setAttribute('aria-expanded', String(open && b === menu.dsOpener)); });
		if (!open) { menu.dsOpener = null; return; }
		if (menu.dsOpener) place(menu, menu.dsOpener);
		var first = itemsOf(menu)[0];
		if (first) first.focus({ preventScroll: true });
	}, true);
	document.addEventListener('keydown', function (e) {
		var button = closest(e, '[popovertarget][aria-haspopup="menu"]');
		if (button && e.key === 'ArrowDown') { e.preventDefault(); if (button.getAttribute('aria-expanded') !== 'true') button.click(); return; }
		var menu = closest(e, '.ds-menu[popover]');
		if (!menu) return;
		if (e.key === 'Tab') { // back on the button first; Tab moves on from there
			menu.hidePopover();
			if (menu.dsOpener) menu.dsOpener.focus();
			return;
		}
		var items = itemsOf(menu);
		var i = items.indexOf(document.activeElement);
		var next = { ArrowDown: i + 1, ArrowUp: i < 0 ? -1 : i - 1, Home: 0, End: items.length - 1 }[e.key];
		if (next === undefined && /^\p{L}$/u.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
			var order = items.slice(i + 1).concat(items.slice(0, i + 1));
			next = items.indexOf(order.filter(function (el) { return el.textContent.trim().toLowerCase().indexOf(e.key.toLowerCase()) === 0; })[0]);
			if (next < 0) return;
		}
		if (next === undefined || !items.length) return;
		e.preventDefault();
		items[(next + items.length) % items.length].focus();
	});

	// ── Confirm dialog. The browser traps focus, closes on Esc and returns focus.
	// This listener comes after the menu's: a menu item with data-ds-dialog first closes the menu and puts focus on the row's
	// button, so focus has a place to come back to. The opener is then that button.
	document.addEventListener('click', function (e) {
		var button = closest(e, '[data-ds-dialog]');
		var dialog = button && document.getElementById(button.getAttribute('data-ds-dialog'));
		if (!dialog || document.querySelector('dialog:modal')) return; // a dialog never opens another dialog
		var menu = button.closest('.ds-menu');
		dialog.dsOpener = menu ? menu.dsOpener : button;
		var row = dialog.dsOpener && dialog.dsOpener.getAttribute('data-ds-row');
		var name = dialog.querySelector('.ds-dialog-item strong');
		if (row && name) name.textContent = row;
		dialog.returnValue = '';
		dialog.showModal();
	});
	document.addEventListener('close', function (e) {
		var dialog = e.target;
		if (!dialog.matches || !dialog.matches('.ds-dialog')) return;
		if (dialog.returnValue === 'confirm') fire(dialog, 'ds-confirm', { opener: dialog.dsOpener });
		// The browser keeps the last answer: without this, a later Esc would count as "confirm".
		setTimeout(function () { if (!dialog.open) { dialog.returnValue = ''; dialog.dsOpener = null; } });
	}, true);

	// ── Tooltip. A short wait on hover; none on keyboard focus, or when moving along a row of buttons.
	var tip, current = null, aim = null, timer, closedAt = 0;
	function showTip(button) {
		clearTimeout(timer);
		aim = button;
		if (current === button) return;
		if (!button.isConnected || button.disabled || button.getAttribute('aria-disabled') === 'true') { aim = current; return; }
		if (!tip || !tip.isConnected) {
			tip = document.createElement('div');
			tip.className = 'ds-tooltip';
			tip.popover = 'manual';
			tip.setAttribute('aria-hidden', 'true'); // the button already has this name, and its description, for screen readers
			document.body.append(tip);
		}
		if (current) { current.removeAttribute('data-ds-tip-open'); tip.hidePopover(); }
		var name = document.createElement('strong');
		name.textContent = button.getAttribute('aria-label');
		tip.replaceChildren(name);
		var more = document.getElementById(button.getAttribute('aria-describedby') || '');
		if (more) { var line = document.createElement('span'); line.textContent = more.textContent; tip.append(line); }
		button.setAttribute('data-ds-tip-open', '');
		current = button;
		tip.showPopover();
		place(tip, button, true);
	}
	function hideTip() {
		clearTimeout(timer);
		aim = null;
		if (!current) return;
		tip.hidePopover();
		current.removeAttribute('data-ds-tip-open');
		current = null;
		closedAt = Date.now();
	}
	function aimAt(button, wait) {
		if (button === aim) return;
		aim = button;
		clearTimeout(timer);
		if (button !== current) timer = setTimeout(function () { if (button) showTip(button); else hideTip(); }, wait);
	}
	document.addEventListener('pointerover', function (e) {
		if (e.pointerType === 'touch') return;
		var button = tip && tip.contains(e.target) ? current : closest(e, '[data-ds-tip]');
		if (button) aimAt(button, current || Date.now() - closedAt < 300 ? 0 : 400);
		else if (!current || !current.matches(':focus-visible')) aimAt(null, 120); // keyboard focus keeps it open
	});
	document.documentElement.addEventListener('pointerleave', function () { if (!current || !current.matches(':focus-visible')) aimAt(null, 120); });
	document.addEventListener('focusin', function (e) {
		var button = closest(e, '[data-ds-tip]');
		if (button && button.matches(':focus-visible')) showTip(button);
	});
	document.addEventListener('focusout', function (e) { if (current && e.target === current) hideTip(); });
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); });

	if (!anchored) window.addEventListener('scroll', function (e) {
		if (tip && current) hideTip();
		find('.ds-menu:popover-open').forEach(function (menu) { if (e.target !== menu) menu.hidePopover(); });
	}, { capture: true, passive: true });

	// The message region must be on the page before the first message, or screen readers miss it.
	if (document.body) makeRegion(); else document.addEventListener('DOMContentLoaded', makeRegion);
})();
