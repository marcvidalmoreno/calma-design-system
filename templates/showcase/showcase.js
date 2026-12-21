// Calma showcase – page behaviour.
// Part 1 is the starter script, copied as is (templates/starter.html). Part 2 is the showcase's own behaviour:
// theme switch, table select-all, sort and filter, removable tags, busy button, confirm dialog, toast,
// callout close, tooltip, row menu, opening chart tables before print.
(function () {
	'use strict';

	// ── Part 1: Calma behaviour (from templates/starter.html) ──
	// Menu button: flips aria-expanded; the CSS shows the folded nav when it is "true". Esc closes it.
	document.querySelectorAll('.ds-header-menu').forEach(function (btn) {
		btn.addEventListener('click', function () {
			btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
		});
		(btn.closest('.ds-header') || btn.parentElement).addEventListener('keydown', function (e) {
			if (e.key !== 'Escape' || btn.getAttribute('aria-expanded') !== 'true') return;
			btn.setAttribute('aria-expanded', 'false');
			btn.focus();
		});
	});
	// A tab panel that holds something focusable leaves the Tab order itself (no extra empty stop).
	document.querySelectorAll('.ds-tabpanel').forEach(function (panel) {
		if (panel.querySelector('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')) panel.removeAttribute('tabindex');
	});
	// Tabs (ARIA tabs pattern): click, arrow keys, Home and End select; only the selected tab is in the Tab order.
	document.querySelectorAll('.ds-tablist').forEach(function (list) {
		var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]:not([disabled])'));
		function panel(t) { return document.getElementById(t.getAttribute('aria-controls') || ''); }
		function select(tab) {
			tabs.forEach(function (t) {
				var on = t === tab;
				t.setAttribute('aria-selected', String(on));
				t.tabIndex = on ? 0 : -1;
				if (panel(t)) panel(t).hidden = !on;
			});
			tab.focus();
		}
		list.addEventListener('click', function (e) {
			var tab = e.target.closest('[role="tab"]');
			if (tab && tabs.indexOf(tab) > -1) select(tab);
		});
		list.addEventListener('keydown', function (e) {
			var i = tabs.indexOf(document.activeElement);
			var rtl = getComputedStyle(list).direction === 'rtl'; // arrows follow the reading direction
			var next = { ArrowRight: rtl ? i - 1 : i + 1, ArrowLeft: rtl ? i + 1 : i - 1, Home: 0, End: tabs.length - 1 }[e.key];
			if (i < 0 || next === undefined) return;
			e.preventDefault();
			select(tabs[(next + tabs.length) % tabs.length]);
		});
	});
	// Loading button: while aria-busy="true", clicks, Enter and Space do nothing (CSS alone only stops the mouse).
	document.addEventListener('click', function (e) {
		if (e.target.closest && e.target.closest('.ds-btn[aria-busy="true"]')) { e.preventDefault(); e.stopImmediatePropagation(); }
	}, true);

	// ── Part 2: showcase behaviour ──
	var $ = function (sel, root) { return (root || document).querySelector(sel); };
	var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

	// Theme switch: system (no attribute), light or dark on <html>; remembered per browser.
	// The <head> sets the saved theme before first paint; this keeps the select in step.
	$$('[data-sc-theme]').forEach(function (select) {
		var saved = null;
		try { saved = localStorage.getItem('sc-theme'); } catch (err) { /* private mode */ }
		select.value = saved || 'system';
		select.addEventListener('change', function () {
			var v = select.value;
			if (v === 'system') document.documentElement.removeAttribute('data-theme');
			else document.documentElement.setAttribute('data-theme', v);
			try { if (v === 'system') localStorage.removeItem('sc-theme'); else localStorage.setItem('sc-theme', v); } catch (err) { /* private mode */ }
		});
	});

	// Live region for short announcements (filter results, sort order).
	var live = document.createElement('p');
	live.className = 'ds-visually-hidden';
	live.setAttribute('role', 'status');
	document.body.appendChild(live);
	function announce(text) { live.textContent = ''; setTimeout(function () { live.textContent = text; }, 50); }

	// Toast prototype: one region per page (role="status"), a message with an optional action, stays until closed.
	var toastRegion = $('.sc-toast-region');
	function toast(text, actionLabel) {
		if (!toastRegion) return;
		toastRegion.textContent = '';
		var t = document.createElement('div');
		t.className = 'sc-toast';
		var p = document.createElement('p');
		p.textContent = text;
		t.appendChild(p);
		if (actionLabel) {
			var undo = document.createElement('button');
			undo.type = 'button';
			undo.className = 'ds-btn ds-btn--ghost';
			undo.textContent = actionLabel;
			undo.addEventListener('click', function () { t.remove(); announce('Undone'); });
			t.appendChild(undo);
		}
		var close = document.createElement('button');
		close.type = 'button';
		close.className = 'ds-btn ds-btn--ghost ds-btn--icon';
		close.setAttribute('aria-label', 'Dismiss');
		close.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" stroke-linecap="round"/></svg>';
		close.addEventListener('click', function () { t.remove(); });
		t.appendChild(close);
		toastRegion.appendChild(t);
	}

	// Table selection: the select-all box checks the visible rows; it shows "mixed" when only some are checked.
	$$('.ds-table').forEach(function (table) {
		var all = $('thead .ds-table-select input', table);
		if (!all) return;
		var bar = document.getElementById(table.getAttribute('data-sc-bulkbar') || '');
		function rows() { return $$('tbody tr:not([hidden]) .ds-table-select input', table); }
		function sync() {
			var boxes = rows();
			var on = boxes.filter(function (b) { return b.checked; }).length;
			all.checked = on > 0 && on === boxes.length;
			all.indeterminate = on > 0 && on < boxes.length;
			if (bar) {
				var count = $('[data-sc-count]', bar);
				if (count) count.textContent = on === 1 ? '1 study selected' : on + ' studies selected';
				$$('button', bar).forEach(function (b) { if (!b.hasAttribute('aria-busy')) b.disabled = on === 0; });
			}
		}
		all.addEventListener('change', function () { rows().forEach(function (b) { b.checked = all.checked; }); sync(); });
		table.addEventListener('change', function (e) { if (e.target !== all) sync(); });
		table.scSync = sync;
		sync();
	});

	// Sort: a button in the th flips the order; aria-sort moves to that column. Cells may carry data-value.
	// Names compare by the rules of the page language, so "Á" sorts with "A" and "Ł" after "L".
	var collator = new Intl.Collator(document.documentElement.lang || undefined, { sensitivity: 'base', numeric: true });
	function sortBy(th, dir) {
		var table = th.closest('table');
		var index = Array.prototype.indexOf.call(th.parentElement.children, th);
		$$('thead th[aria-sort]', table).forEach(function (h) { h.removeAttribute('aria-sort'); });
		th.setAttribute('aria-sort', dir);
		var body = table.tBodies[0];
		var list = $$('tr', body).filter(function (r) { return !r.hasAttribute('data-sc-empty'); });
		function cell(r) { return r.children[index]; }
		// Text a screen reader hears: drops decoration such as avatar initials (aria-hidden).
		function text(c) { var t = c.textContent; $$('[aria-hidden="true"]', c).forEach(function (h) { t = t.replace(h.textContent, ''); }); return t.trim(); }
		list.sort(function (a, b) {
			var ca = cell(a), cb = cell(b), va = ca.getAttribute('data-value'), vb = cb.getAttribute('data-value');
			var d = va !== null && vb !== null ? Number(va) - Number(vb) : collator.compare(text(ca), text(cb));
			return dir === 'ascending' ? d : -d;
		});
		list.forEach(function (r) { body.insertBefore(r, $('[data-sc-empty]', body)); });
	}
	$$('.ds-table-sort').forEach(function (btn) {
		var th = btn.closest('th');
		// The order in the markup is the order on screen: sort once on load to match aria-sort.
		if (th.getAttribute('aria-sort')) sortBy(th, th.getAttribute('aria-sort'));
		btn.addEventListener('click', function () {
			var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
			sortBy(th, dir);
			announce('Sorted by ' + btn.textContent.trim() + ', ' + dir);
		});
	});

	// Filters narrow the rows of the table they name (by id): status chips (aria-pressed), removable owner tags,
	// checkbox facets (name → data-<name> on the row) and a search box. An empty result shows the table's empty row.
	function applyFilters(table, quiet) {
		var id = table.id;
		var statuses = $$('[data-sc-filter="' + id + '"] button.ds-tag[aria-pressed="true"]').map(function (c) { return c.getAttribute('data-status'); });
		var owners = $$('[data-sc-owner-filter="' + id + '"] [data-owner]').map(function (t) { return t.getAttribute('data-owner'); });
		var facets = {};
		$$('input[data-sc-facet="' + id + '"]:checked').forEach(function (i) { (facets[i.name] = facets[i.name] || []).push(i.value); });
		var search = $('input[data-sc-search="' + id + '"]');
		var q = search ? search.value.trim().toLowerCase() : '';
		var shown = 0;
		$$('tbody tr', table).forEach(function (r) {
			if (r.hasAttribute('data-sc-empty')) return;
			var ok = (!statuses.length || statuses.indexOf(r.getAttribute('data-status')) > -1) &&
				(!owners.length || owners.indexOf(r.getAttribute('data-owner')) > -1) &&
				Object.keys(facets).every(function (k) { return facets[k].indexOf(r.getAttribute('data-' + k)) > -1; }) &&
				(!q || r.textContent.toLowerCase().indexOf(q) > -1);
			r.hidden = !ok;
			// A row the filters hide is unselected too, so a bulk action never touches rows the user cannot see.
			if (!ok) { var box = $('.ds-table-select input', r); if (box) box.checked = false; }
			if (ok) shown++;
		});
		var empty = $('[data-sc-empty]', table);
		if (empty) empty.hidden = shown > 0;
		var nouns = (table.getAttribute('data-sc-noun') || 'row,rows').split(',');
		var text = shown + ' ' + (shown === 1 ? nouns[0] : nouns[1]);
		var count = document.getElementById(id + '-count');
		if (count) count.textContent = text;
		if (table.scSync) table.scSync();
		if (!quiet) announce(shown === 0 ? 'No ' + nouns[1] + ' match these filters' : text + ' shown');
	}
	// Filters set in the markup (owner tags) apply from the start.
	$$('[data-sc-owner-filter]').forEach(function (list) {
		var t = document.getElementById(list.getAttribute('data-sc-owner-filter'));
		if (t) applyFilters(t, true);
	});
	$$('input[data-sc-facet]').forEach(function (i) { i.addEventListener('change', function () { applyFilters(document.getElementById(i.getAttribute('data-sc-facet'))); }); });
	// Search filters as you type but speaks once you pause, so a screen reader is not interrupted on every key.
	$$('input[data-sc-search]').forEach(function (i) {
		var timer;
		i.addEventListener('input', function () {
			var t = document.getElementById(i.getAttribute('data-sc-search'));
			applyFilters(t, true);
			clearTimeout(timer);
			timer = setTimeout(function () { applyFilters(t); }, 500);
		});
	});
	$$('[data-sc-filter]').forEach(function (group) {
		var table = document.getElementById(group.getAttribute('data-sc-filter'));
		group.addEventListener('click', function (e) {
			var chip = e.target.closest('button.ds-tag');
			if (!chip) return;
			chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
			applyFilters(table);
		});
	});
	$$('[data-sc-clear]').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var table = document.getElementById(btn.getAttribute('data-sc-clear'));
			$$('[data-sc-filter="' + table.id + '"] button.ds-tag').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
			$$('[data-sc-owner-filter="' + table.id + '"] li').forEach(function (li) { li.remove(); });
			$$('input[data-sc-facet="' + table.id + '"]').forEach(function (i) { i.checked = false; });
			$$('input[data-sc-search="' + table.id + '"]').forEach(function (i) { i.value = ''; });
			applyFilters(table);
			var first = $('[data-sc-filter="' + table.id + '"] button.ds-tag, input[data-sc-search="' + table.id + '"], input[data-sc-facet="' + table.id + '"]');
			if (first) first.focus();
		});
	});
	// Removing a tag: the tag goes, focus moves to the next remove button (or the list's label), the table updates.
	document.addEventListener('click', function (e) {
		var rm = e.target.closest && e.target.closest('.ds-tag-remove');
		if (!rm) return;
		var li = rm.closest('li');
		var list = li.parentElement;
		var next = li.nextElementSibling || li.previousElementSibling;
		var name = rm.getAttribute('aria-label').replace(/^Remove /, '');
		li.remove();
		if (next) $('.ds-tag-remove', next).focus();
		else { var label = document.getElementById(list.getAttribute('aria-labelledby') || ''); if (label) { label.tabIndex = -1; label.focus(); } }
		var table = document.getElementById(list.getAttribute('data-sc-owner-filter') || '');
		if (table) applyFilters(table); else announce(name + ' removed');
	});

	// Busy button demo: the action runs for 1.6 s; the label stays, the spinner shows, repeat clicks are ignored.
	$$('[data-sc-busy]').forEach(function (btn) {
		btn.addEventListener('click', function () {
			btn.setAttribute('aria-busy', 'true');
			setTimeout(function () {
				btn.removeAttribute('aria-busy');
				toast(btn.getAttribute('data-sc-busy'), 'Undo');
			}, 1600);
		});
	});

	// Confirm dialog prototype: <dialog>.showModal(); the danger button closes it with a result.
	$$('[data-sc-dialog]').forEach(function (btn) {
		var dialog = document.getElementById(btn.getAttribute('data-sc-dialog'));
		if (!dialog || typeof dialog.showModal !== 'function') return;
		btn.addEventListener('click', function () {
			// Say how many: the user confirms what they chose, not "the selected" in general.
			var table = document.getElementById(btn.getAttribute('data-sc-table') || '');
			var title = $('h2', dialog);
			if (table && title) {
				var n = $$('tbody .ds-table-select input:checked', table).length;
				title.textContent = 'Delete ' + n + (n === 1 ? ' study?' : ' studies?');
			}
			dialog.returnValue = '';
			dialog.showModal();
		});
		dialog.addEventListener('close', function () {
			if (dialog.returnValue === 'confirm') toast(dialog.getAttribute('data-sc-done') || 'Done');
			btn.focus();
		});
	});

	// Callout close: hide the callout and put focus on the section heading, so keyboard users are not dropped at the top.
	$$('.ds-callout-close').forEach(function (btn) {
		btn.addEventListener('click', function () {
			var callout = btn.closest('.ds-callout');
			var section = callout.closest('section, .ds-tabpanel, main');
			callout.hidden = true;
			// A visible heading only: a visually hidden one would take focus without a visible focus ring.
			var heading = section && $$('h1, h2, h3', section).filter(function (h) { return h.offsetParent && !h.classList.contains('ds-visually-hidden'); })[0];
			if (!heading) heading = $('main h1');
			if (heading) { heading.tabIndex = -1; heading.focus(); }
		});
	});

	// Tooltip prototype: Esc hides an open tooltip without moving focus (WCAG 1.4.13 dismissible).
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') $$('[data-sc-tip]').forEach(function (b) { b.classList.add('sc-tip-off'); });
	});
	$$('[data-sc-tip]').forEach(function (b) {
		b.addEventListener('blur', function () { b.classList.remove('sc-tip-off'); });
		b.addEventListener('mouseleave', function () { b.classList.remove('sc-tip-off'); });
	});

	// Row menu prototype: a popover under its button (top layer, so a scrolling table does not clip it).
	$$('.sc-menu[popover]').forEach(function (menu) {
		// One menu serves many rows: remember which button opened it.
		$$('[popovertarget="' + menu.id + '"]').forEach(function (b) { b.addEventListener('click', function () { menu.scInvoker = b; }); });
		menu.addEventListener('toggle', function (e) {
			var btn = menu.scInvoker;
			if (!btn) return;
			btn.setAttribute('aria-expanded', String(e.newState === 'open'));
			if (e.newState !== 'open') return;
			var r = btn.getBoundingClientRect();
			var w = menu.offsetWidth;
			var rtl = getComputedStyle(btn).direction === 'rtl';
			var left = rtl ? r.left : r.right - w;
			menu.style.left = Math.max(8, Math.min(left, document.documentElement.clientWidth - w - 8)) + 'px';
			menu.style.top = (r.bottom + 4) + 'px';
			var first = $('button', menu);
			if (first) first.focus();
		});
		menu.addEventListener('keydown', function (e) {
			var items = $$('button', menu);
			var i = items.indexOf(document.activeElement);
			var next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
			if (next === undefined) return;
			e.preventDefault();
			items[(next + items.length) % items.length].focus();
		});
		menu.addEventListener('click', function (e) {
			var item = e.target.closest('button');
			if (!item) return;
			var btn = menu.scInvoker;
			menu.hidePopover();
			if (btn) btn.focus();
			var who = btn ? btn.getAttribute('data-sc-who') : '';
			toast((item.getAttribute('data-sc-says') || item.textContent.trim()) + (who ? ': ' + who : ''));
		});
	});

	// The menu is placed once, under its button: close it when the page scrolls, so it never floats away from the row.
	window.addEventListener('scroll', function () { $$('.sc-menu:popover-open').forEach(function (m) { m.hidePopover(); }); }, { passive: true });

	// Print: open every closed <details> (chart data tables) so the printout carries the numbers; restore after.
	// Workaround: Calma's print styles set a white page but keep dark-theme tokens, so cards print dark on white.
	// Print in the light theme, then restore the reader's choice.
	var opened = [];
	var themeBeforePrint = null;
	window.addEventListener('beforeprint', function () {
		opened = $$('details:not([open])');
		opened.forEach(function (d) { d.open = true; });
		themeBeforePrint = document.documentElement.getAttribute('data-theme');
		document.documentElement.setAttribute('data-theme', 'light');
	});
	window.addEventListener('afterprint', function () {
		opened.forEach(function (d) { d.open = false; });
		opened = [];
		if (themeBeforePrint) document.documentElement.setAttribute('data-theme', themeBeforePrint);
		else document.documentElement.removeAttribute('data-theme');
	});
	$$('[data-sc-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

	// Retry demo (error state): the busy state, then the error stays, as a real retry might.
	// The outcome is written into the callout as visible text (sighted users see that something happened).
	$$('[data-sc-retry]').forEach(function (btn) {
		var attempt = 0;
		btn.addEventListener('click', function () {
			var body = btn.closest('.ds-callout-body');
			var status = body && $('[data-sc-attempt]', body);
			if (body && !status) { status = document.createElement('p'); status.setAttribute('data-sc-attempt', ''); body.insertBefore(status, btn.closest('.ds-callout-actions')); }
			btn.setAttribute('aria-busy', 'true');
			if (status) status.textContent = 'Trying again…';
			setTimeout(function () {
				attempt++;
				btn.removeAttribute('aria-busy');
				var text = 'Attempt ' + attempt + ' failed. ' + btn.getAttribute('data-sc-retry');
				if (status) status.textContent = text; else announce(text);
			}, 1600);
		});
	});

	// Mixed checkboxes are set from script: input.indeterminate = true (Calma rule). Rows marked data-sc-mixed start mixed.
	$$('input[data-sc-mixed]').forEach(function (i) { i.indeterminate = true; });
})();
