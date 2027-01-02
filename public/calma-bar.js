/* Calma session bar: the same bar at the top and at the bottom of every page Claude makes, and a place for feedback.
   A classic script, not a module: it also works on a page opened with a double-click. Put it last in <body>.

   Session   <meta name="claude-session" content="local_…"> gives the link and "Copy and open session". Without it: only Copy.
   Decision  Every <fieldset class="ds-decision"> with radios or checkboxes counts in the bar and gets a note field.
   Item      <figure data-ds-note="Armchair by the window"> gets a note field under it. Its note is copied with that name.
   Page      One text area for the whole page comes at the end of <main>.
   Saved     Answers and notes stay in this browser, under the name of the page, the `name` of the inputs and the name of the item.
   Later     A script that draws items after this one, or redraws <main>, calls calmaBar.scan().
   Own text  A script that keeps its own answers calls calmaBar.use({ count, ready, first, message, copied, page }): functions for the
             words in the bar, whether there is something to copy, what to do first, the text, and what to do after a copy. `page` is the
             data-note of the field for the whole page. It then calls calmaBar.show() after each change. calma-hub.js does this. */
(function () {
	'use strict';
	if (window.calmaBar) return; // loaded twice: two bars, and every press would count twice
	var main = document.getElementById('main') || document.querySelector('main');
	if (!main) return;

	function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function find(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
	function words(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
	function make(html) { var t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild; }

	var meta = document.querySelector('meta[name="claude-session"]'), id = meta ? meta.content.trim() : '';
	var SESSION = /^local_[\w-]+$/.test(id) ? 'claude://claude.ai/epitaxy/' + id : '';
	var FILE = decodeURIComponent(location.pathname.split('/').pop() || 'page');
	var KEY = 'calma-bar:' + FILE;

	// ── The parts on the page
	function bar(at) {
		return make('<div class="ds-session-bar ds-session-bar--' + at + '" role="region" aria-label="Session, ' + at + ' of the page">'
			+ (SESSION ? '<a class="ds-link ds-link--standalone" href="' + SESSION + '">Back to the session</a>' : '')
			+ '<p class="ds-session-bar-text"><span data-bar-count></span><span data-bar-said role="status"></span></p>'
			+ '<div class="ds-session-bar-actions"><button class="ds-btn ds-btn--' + (SESSION ? 'secondary' : 'primary') + '" type="button" data-bar-copy>Copy</button>'
			+ (SESSION ? '<button class="ds-btn ds-btn--primary" type="button" data-bar-copy="open">Copy and open session</button>' : '') + '</div></div>');
	}
	var top = bar('top'), bottom = bar('bottom'), bars = [top, bottom];
	var skip = document.querySelector('body > .ds-skip-link');
	if (skip) skip.after(top); else document.body.prepend(top);
	main.after(bottom);
	var end = make('<section class="ds-feedback" aria-label="Feedback"><div class="ds-field"><label class="ds-label" for="ds-feedback-page">Feedback on the whole page <span class="ds-label-note">(optional)</span></label>'
		+ '<textarea class="ds-input" id="ds-feedback-page" rows="2"></textarea></div><details><summary>See the message you copy</summary><pre class="ds-feedback-message" tabindex="0" role="region" aria-label="Message for Claude"></pre></details></section>');
	main.append(end);
	var whole = end.querySelector('textarea'), shown = end.querySelector('pre');

	// ── What can be answered: { key, name, field, inputs }. An item without inputs only has a note.
	var items = [], made = 0, own = null; // own: another script keeps the answers, see calmaBar.use
	function field(name) {
		var fid = 'ds-item-note-' + (++made);
		return make('<div class="ds-field ds-item-note"><label class="ds-label" for="' + fid + '">Note<span class="ds-visually-hidden"> on ' + esc(name) + '</span></label><textarea class="ds-input" id="' + fid + '" rows="1"></textarea></div>');
	}
	function add(el, name, inputs, key) {
		var used = items.filter(function (i) { return i.base === key; }).length, box = field(name);
		el.setAttribute('data-ds-noted', '');
		// Nothing can be written inside a picture, a table or a frame: there the field comes right after it.
		if (el.matches('img, svg, video, canvas, iframe, table, .ds-table-wrap, p, h2, h3, h4, pre')) el.after(box); else el.append(box);
		items.push({ base: key, key: used ? key + ' ' + (used + 1) : key, name: name, inputs: inputs, field: box.querySelector('textarea') });
	}
	function scan() {
		if (!end.isConnected) main.append(end); // <main> was drawn again
		if (own) return show();
		find('fieldset.ds-decision, [data-ds-note]', main).forEach(function (el) {
			if (el.hasAttribute('data-ds-noted') || el.closest('[data-ds-sample]')) return;
			if (el.matches('fieldset.ds-decision')) {
				var inputs = find('input[type="radio"], input[type="checkbox"]', el);
				if (inputs.length) return add(el, words(el.querySelector('legend')).replace(/^\d+[.)]\s*/, ''), inputs, 'pick:' + inputs[0].name);
			}
			if (!el.hasAttribute('data-ds-note')) return;
			var img = el.matches('img') ? el : el.querySelector('img[alt]');
			var name = el.getAttribute('data-ds-note') || words(el.querySelector('h2, h3, h4, figcaption')) || (img ? img.alt : '') || 'Item ' + (items.length + 1);
			add(el, name, [], 'note:' + name);
		});
		// The message and the count follow the page from top to bottom, also for what was added later.
		items = items.filter(function (i) { return i.field.isConnected; }).sort(function (a, b) { return a.field.compareDocumentPosition(b.field) & 4 ? -1 : 1; });
		load(); show();
	}

	// ── Answers: { picks: { key: [value] }, notes: { key: text }, page: text }
	function valueOf(input) { return input.hasAttribute('value') ? input.value : words(input.closest('label')); }
	function labelOf(input) {
		var label = input.closest('label') || (input.labels || [])[0], name = label && label.querySelector('.ds-decision-option > :first-child');
		return words(name || label).replace(/\s*\(suggested\)$/i, '') || input.value;
	}
	function picked(i) { return i.inputs.filter(function (x) { return x.checked; }); }
	function note(i) { return i.field.value.trim(); }
	function load() {
		var s = null;
		try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* nothing saved */ }
		if (!s) return;
		items.forEach(function (i) {
			var was = (s.picks || {})[i.key];
			if (was) i.inputs.forEach(function (x) { x.checked = was.indexOf(valueOf(x)) > -1; });
			if (i.field !== document.activeElement) i.field.value = (s.notes || {})[i.key] || '';
		});
		if (whole !== document.activeElement) whole.value = s.page || '';
	}
	function save() {
		var s = { picks: {}, notes: {}, page: whole.value };
		items.forEach(function (i) {
			if (picked(i).length) s.picks[i.key] = picked(i).map(valueOf);
			if (note(i)) s.notes[i.key] = i.field.value;
		});
		try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
	}

	// ── The message and the bar
	function decisions() { return items.filter(function (i) { return i.inputs.length; }); }
	function notes() { return items.filter(note).length + (whole.value.trim() ? 1 : 0); }
	function ready() { return own ? own.ready() : notes() > 0 || decisions().some(function (d) { return picked(d).length; }); }
	function address() { return location.protocol === 'file:' ? decodeURIComponent(location.pathname).replace(/^\/(?=[A-Za-z]:)/, '') : location.href.split('#')[0]; }
	function message() {
		if (own) return own.message();
		var asked = decisions(), rest = items.filter(function (i) { return !i.inputs.length && note(i); });
		function text(t) { return t.trim().replace(/\n/g, '\n   '); }
		var out = ['My ' + (asked.length ? 'answers' : 'feedback') + ' on the page “' + document.title + '”', 'Page: ' + address()];
		if (asked.length) out.push('');
		asked.forEach(function (d, n) {
			out.push((n + 1) + '. ' + d.name + ' ' + (picked(d).map(labelOf).join(', ') || 'Not decided, ask me.'));
			if (note(d)) out.push('   Note: ' + text(note(d)));
		});
		if (rest.length) out.push('', 'Notes:');
		rest.forEach(function (i) { out.push('- ' + i.name + ': ' + text(note(i))); });
		if (whole.value.trim()) out.push('', 'Whole page: ' + text(whole.value));
		return out.join('\n');
	}
	function count() {
		if (own) return own.count();
		var asked = decisions(), n = notes();
		if (asked.length) return asked.filter(function (d) { return picked(d).length; }).length + ' of ' + asked.length + ' answered';
		return n ? n + (n === 1 ? ' note' : ' notes') : 'No notes yet';
	}
	function show(text) { // `text`: a problem to say in both bars, in place of the count
		bars.forEach(function (b) {
			b.querySelector('[data-bar-count]').textContent = text ? '' : count();
			b.querySelector('[data-bar-said]').textContent = text || '';
		});
		shown.textContent = ready() ? message() : 'Nothing yet. ' + first();
	}
	function first() { return own ? own.first() : decisions().length ? 'Pick an answer or write a note first.' : 'Write a note first.'; }
	function say(b, text) {
		b.querySelector('[data-bar-count]').textContent = '';
		b.querySelector('[data-bar-said]').textContent = text;
	}
	function copy(b, open) {
		show();
		if (!ready()) return say(b, first());
		function blocked() { // the text is at the end of the page, so the bar down there says what to do
			end.querySelector('details').open = true;
			shown.focus();
			getSelection().selectAllChildren(shown);
			say(bottom, 'The browser blocked the copy. Press Ctrl+C: the text is selected.');
		}
		if (!navigator.clipboard) return blocked();
		navigator.clipboard.writeText(message()).then(function () {
			if (own) own.copied();
			say(b, open ? 'Copied. Paste it in the session and press Enter.' : 'Copied. Paste it into the session.');
			if (open) b.querySelector('a').click(); // the link itself: the page stays as it is when the app is missing
		}, blocked);
	}

	document.addEventListener('click', function (e) {
		var button = e.target.closest ? e.target.closest('[data-bar-copy]') : null;
		if (button) copy(button.closest('.ds-session-bar'), button.getAttribute('data-bar-copy') === 'open');
	});
	var LOST = 'Not saved: this browser blocks storage. Copy before you close the page.';
	main.addEventListener('input', function (e) {
		if (own) return;
		if (e.target !== whole && !items.some(function (i) { return i.field === e.target || i.inputs.indexOf(e.target) > -1; })) return;
		show(save() ? '' : LOST);
	});
	addEventListener('storage', function (e) { if (!own && e.key === KEY) { load(); show(); } }); // the same page in another tab
	function use(source) {
		own = source;
		whole.setAttribute('data-note', source.page);
		whole.value = '';
		scan();
	}
	window.calmaBar = { scan: scan, message: message, show: show, use: use, LOST: LOST, field: field };
	scan();
})();
