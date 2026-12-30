/* Calma plan hub: draws a page about one plan from its content, saves the answers in this browser and copies them for Claude.
   The page holds only window.CALMA_HUB (plain data, see templates/plan-hub.html); everything on screen is built here, so a fix
   reaches every hub. A classic script, not a module: it also works on a page opened with a double-click.

   Tabs     Overview, Evidence, Decisions, Record. A tab, section or block without content is left out.
            A new tab is one more line in TABS below: pages without content for it do not change.
   Text     Plain text with a little markup: **bold**, `code`, [link](https://…).
   Answers  Saved by the id of the decision and of the option, so moving or rewording them never moves an answer.
            A decision with `decided` shows the answer as text and is not asked or sent again.
   Rounds   When Claude has worked in a set of answers, it adds 1 to `round`. Comments that were copied before that are then
            cleared; a comment written after the last copy stays.
   Session  <meta name="claude-session" content="local_…"> gives the link and the button back to Claude. */
(function () {
	'use strict';
	var main = document.getElementById('main');
	var P = window.CALMA_HUB;
	if (!main || main.hasAttribute('data-hub')) return; // loaded twice: a second set of listeners would save and copy twice
	main.setAttribute('data-hub', '');

	// ── Small helpers
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
	function list(v) { return Array.isArray(v) ? v : v == null || v === '' ? [] : [v]; }
	function safe(url) { return /^(https?:|claude:|file:|mailto:|#|\.{0,2}\/)/i.test(url) || !/^[\w+.-]*:/.test(url); }
	function link(label, url) { return safe(url) ? '<a href="' + url + '">' + label + '</a>' : label; }
	function rich(s) {
		return esc(s).replace(/(`[^`]+`)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*/g, function (all, code, label, url, bold) {
			return code ? '<code>' + code.slice(1, -1) + '</code>' : label ? link(label, url) : '<strong>' + bold + '</strong>';
		});
	}
	function plain(s) { var d = document.createElement('div'); d.innerHTML = rich(s); return d.textContent; }
	function tag(word, kind) { return '<span class="ds-tag' + (kind ? ' ds-tag--' + kind : '') + '">' + word + '</span>'; }
	function count(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
	function $(id) { return document.getElementById(id); }
	function each(selector, fn) { Array.prototype.forEach.call(document.querySelectorAll(selector), fn); }

	if (!P || typeof P !== 'object' || !P.id || !P.title) {
		main.className = 'ds-shell';
		main.innerHTML = '<div class="ds-callout ds-callout--danger" role="alert"><div class="ds-callout-body"><h1 class="ds-callout-title">This page can’t show its plan</h1><p>Its content has a mistake. Ask the session that made it to check the page.</p></div></div>';
		return;
	}

	var meta = document.querySelector('meta[name="claude-session"]');
	var id = meta ? meta.content.trim() : '';
	var SESSION = /^local_[\w-]+$/.test(id) ? 'claude://claude.ai/epitaxy/' + id : '';
	var decisions = list(P.decisions), open = decisions.filter(function (d) { return !d.decided; });
	function optionOf(d, key) { return list(d.options).filter(function (o) { return o.id === key; })[0]; }

	// ── What can be on a page. Each block returns '' without content.
	var SURE = { verified: ['Verified', 'success'], inferred: ['Inferred', ''], guessed: ['Guessed', 'warning'] };
	var comments = []; // every comment field: { key, label }
	function dl(rows) { return '<div class="ds-dl-wrap"><dl class="ds-dl">' + rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>'; }).join('') + '</dl></div>'; }
	function paragraphs(v) { return list(v).map(function (t) { return '<p>' + rich(t) + '</p>'; }).join(''); }
	function bullets(v) { return '<ul>' + v.map(function (t) { return '<li>' + rich(t) + '</li>'; }).join('') + '</ul>'; }
	function work(steps) {
		return '<ol class="ds-hub-work">' + steps.map(function (s, i) {
			var key = 'step.' + s.id, name = 'Comment on step ' + (i + 1);
			if (!s.done) comments.push({ key: key, label: 'Step “' + plain(s.title) + '”' });
			return '<li><span class="ds-hub-number" aria-hidden="true">' + (i + 1) + '</span><div><h3>' + rich(s.title) + (s.done ? ' ' + tag('Done', 'success') : '') + '</h3>' + paragraphs(s.text)
				+ (s.done ? '' : '<details><summary>' + name + '</summary><textarea class="ds-input" rows="2" aria-label="' + name + '" data-note="' + esc(key) + '"></textarea></details>') + '</div></li>';
		}).join('') + '</ol>';
	}
	var tables = 0;
	function table(t) {
		var cap = 'hub-table-' + (++tables);
		return '<div class="ds-table-wrap" tabindex="0" role="region" aria-labelledby="' + cap + '"><table class="ds-table"><caption id="' + cap + '">' + rich(t.caption) + '</caption><thead><tr>'
			+ list(t.cols).map(function (c) { return '<th scope="col">' + rich(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
			+ list(t.rows).map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + rich(c) + '</td>' : '<th scope="row">' + rich(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
	}
	function has(v) { return list(v).length > 0; }
	function blocks(s) {
		return paragraphs(s.text)
			+ (has(s.facts) ? dl(s.facts.map(function (f) { return [rich(f[0]), rich(f[1])]; })) : '')
			+ (has(s.claims) ? dl(s.claims.map(function (c) {
				var sure = SURE[c.sure] || ['Not marked', 'danger'];
				return [tag(sure[0], sure[1]), rich(c.text) + (c.source ? '<br><span class="ds-hub-note">' + rich(c.source) + '</span>' : '')];
			})) : '')
			+ (has(s.list) ? bullets(s.list) : '')
			+ (has(s.steps) ? work(s.steps) : '')
			+ (s.table ? table(s.table) : '')
			+ (s.note ? '<p class="ds-hub-note">' + rich(s.note) + '</p>' : '');
	}
	// A section is { title, html }. A tab is a list of sections; an empty list means no tab.
	function sections(v) {
		return list(v).map(function (s) { return { title: s.title, html: blocks(s) }; }).filter(function (s) { return s.html; });
	}

	function decision(d) {
		if (d.decided) {
			var o = optionOf(d, d.decided);
			return '<div class="ds-decision"><h3 class="ds-decision-title">' + rich(d.title) + ' ' + tag('Decided', 'success') + '</h3><p><strong>' + rich(o ? o.label : d.decided) + '</strong>'
				+ (o && o.text ? '. ' + rich(o.text) : '') + '</p>' + (d.note ? '<p class="ds-hub-note">' + rich(d.note) + '</p>' : '') + '</div>';
		}
		return '<fieldset class="ds-decision"' + (has(d.why) ? ' aria-describedby="why-' + esc(d.id) + '"' : '') + '><legend class="ds-decision-title">' + rich(d.title) + '</legend>'
			+ (has(d.why) ? '<div id="why-' + esc(d.id) + '">' + paragraphs(d.why) + '</div>' : '')
			+ list(d.options).map(function (o) {
				return '<label class="ds-check"><input type="radio" name="pick-' + esc(d.id) + '" value="' + esc(o.id) + '" data-pick="' + esc(d.id) + '"><span class="ds-decision-option"><span>'
					+ rich(o.label) + (o.id === d.suggested ? ' (suggested)' : '') + '</span>' + (o.text ? '<span>' + rich(o.text) + '</span>' : '') + '</span></label>';
			}).join('') + '</fieldset>';
	}
	function decisionSections() {
		var out = [];
		decisions.forEach(function (d) { // same group name, same section, in the order of the page
			var title = d.group || 'Your decisions', at = out.filter(function (s) { return s.title === title; })[0];
			if (!at) out.push(at = { title: title, html: '' });
			at.html += decision(d);
		});
		out.forEach(function (s) { s.html = '<div>' + s.html + '</div>'; });
		return out;
	}
	// Above the first group, because it is about all of them.
	var SUGGEST = open.some(function (d) { return optionOf(d, d.suggested); }) ? '<div class="ds-cluster"><button class="ds-btn ds-btn--secondary" type="button" id="hub-suggest">Take the suggestions for the rest</button></div>' : '';
	function send() {
		comments.push({ key: 'general', label: 'General' });
		return { title: 'Send your answers', cls: ' ds-hub-send', html: '<div class="ds-field"><label class="ds-label" for="hub-note">Anything to change? <span class="ds-label-note">(optional)</span></label><textarea class="ds-input" id="hub-note" rows="3" data-note="general"></textarea></div>'
			+ '<p id="hub-count" role="status"></p>'
			+ '<div class="ds-cluster"><button class="ds-btn ds-btn--primary" type="button" id="hub-copy">Copy my ' + (open.length ? 'decisions' : 'comments') + '</button>' + (SESSION ? '<button class="ds-btn ds-btn--secondary" type="button" id="hub-open">Copy and open session</button>' : '') + '</div>'
			+ '<p class="ds-hub-note">Paste the text into the session and press Enter. Your answers stay saved in this browser.</p>'
			+ '<p id="hub-said" role="status"></p>'
			+ '<div class="ds-field" id="hub-fallback" hidden><label class="ds-label" for="hub-text">Copy this text yourself</label><textarea class="ds-input" id="hub-text" rows="8" readonly></textarea></div>'
			+ '<details><summary>See the message</summary><pre class="ds-hub-message" id="hub-message" tabindex="0" role="region" aria-label="Message for Claude"></pre></details>' };
	}
	function record() {
		var out = [];
		if (has(P.record)) out.push({ title: 'What happened', html: '<div class="ds-timeline-wrap"><ol class="ds-timeline">' + P.record.map(function (r) {
			return '<li' + (r.next ? ' class="ds-timeline-next"' : '') + '><span class="ds-timeline-when">' + rich(r.when || (r.next ? 'Next' : '')) + '</span><div>' + paragraphs(r.text) + '</div></li>';
		}).join('') + '</ol></div>' });
		if (has(P.links)) out.push({ title: 'Links', html: '<ul>' + P.links.map(function (l) { return '<li>' + link(rich(l[0]), esc(l[1])) + '</li>'; }).join('') + '</ul>' });
		return out;
	}

	// ── The tabs, in order. Later tabs (Live, Look back, Extra) go here.
	var TABS = [
		['overview', 'Overview', function () { return sections(P.overview); }],
		['evidence', 'Evidence', function () { return sections(P.evidence); }],
		['decisions', 'Decisions', decisionSections],
		['record', 'Record', record],
	].map(function (t) { return { key: t[0], label: t[1], sections: t[2]() }; });
	// Comments need a way out too: without decisions, the send part closes the first tab that has comment fields.
	var sender = TABS.filter(function (t) { return t.key === 'decisions' && t.sections.length; })[0]
		|| (comments.length ? TABS.filter(function (t) { return t.sections.some(function (s) { return /data-note=/.test(s.html); }); })[0] : null);
	if (sender) sender.sections.push(send());
	TABS = TABS.filter(function (t) { return t.sections.length; });

	// ── Frame: header, where the plan stands, tabs, sections with a side list
	document.title = plain(P.title) + ' – plan hub';
	var project = list(P.link).length === 2 ? P.link : null;
	document.body.insertAdjacentHTML('afterbegin', '<a class="ds-skip-link" href="#main">Skip to content</a><header class="ds-header ds-hub-header"><h1 class="ds-header-brand">' + esc(P.title) + (P.about ? ' <span>' + esc(P.about) + '</span>' : '') + '</h1>'
		+ (SESSION || project ? '<div class="ds-header-actions">' + (SESSION ? '<a class="ds-link ds-link--standalone" href="' + SESSION + '">Back to the session</a>' : '') + (project && safe(project[1]) ? '<a class="ds-btn ds-btn--secondary" href="' + esc(project[1]) + '">' + esc(project[0]) + '</a>' : '') + '</div>' : '') + '</header>');
	var steps = list(P.steps).length ? P.steps : ['Idea', 'Checked', 'Decisions', 'Build', 'Done'], at = steps.indexOf(P.step);
	main.className = 'ds-shell ds-shell--wide ds-hub';
	main.innerHTML = '<div class="ds-hub-strip"><ol class="ds-steps" aria-label="Where the plan stands">' + steps.map(function (s, i) {
		return '<li' + (i === at ? ' aria-current="step"' : i < at ? ' class="ds-steps-done"' : '') + '>' + esc(s) + (i < at ? '<span class="ds-visually-hidden"> (done)</span>' : '') + '</li>';
	}).join('') + '</ol><p id="hub-turn"></p></div>'
		+ (TABS.length ? '<div class="ds-tablist" role="tablist" aria-label="Parts of the plan">' + TABS.map(function (t) { return '<button class="ds-tab" role="tab" type="button" id="tab-' + t.key + '" aria-controls="panel-' + t.key + '">' + t.label + '</button>'; }).join('') + '</div>'
			: '<p>This plan has no content yet.</p>')
		+ TABS.map(function (t) {
			var body = '<div class="ds-hub-body">' + (t.key === 'decisions' ? SUGGEST : '') + t.sections.map(function (s, i) { return '<section class="ds-hub-section' + (s.cls || '') + '" aria-labelledby="' + t.key + '-' + (i + 1) + '"><h2 id="' + t.key + '-' + (i + 1) + '" tabindex="-1">' + rich(s.title) + '</h2>' + s.html + '</section>'; }).join('') + '</div>';
			// Two sections are in view together: a side list helps from three on.
			if (t.sections.length > 2) body = '<div class="ds-layout-sidebar"><nav class="ds-sidenav" aria-label="On this page: ' + t.label + '"><ul>' + t.sections.map(function (s, i) { return '<li><a class="ds-nav-link" href="#' + t.key + '-' + (i + 1) + '" data-jump>' + esc(plain(s.title)) + '</a></li>'; }).join('') + '</ul></nav>' + body + '</div>';
			return '<div class="ds-tabpanel" role="tabpanel" id="panel-' + t.key + '" aria-labelledby="tab-' + t.key + '" hidden>' + body + '</div>';
		}).join('');
	each('.ds-tabpanel', function (p) { if (!p.querySelector('a[href], button, input, textarea, summary, [tabindex="0"]')) p.tabIndex = 0; });

	// ── Tabs: click, arrow keys, Home and End. The address keeps the open tab, so a reload comes back to it.
	var tabs = Array.prototype.slice.call(main.querySelectorAll('[role="tab"]'));
	function show(key, focus) {
		tabs.forEach(function (t) {
			var on = t.id === 'tab-' + key;
			t.setAttribute('aria-selected', String(on));
			t.tabIndex = on ? 0 : -1;
			$(t.getAttribute('aria-controls')).hidden = !on;
			if (on) { if (focus) t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
		});
	}
	function known(key) { return TABS.some(function (t) { return t.key === key; }); }
	function remember(key) { try { history.replaceState(null, '', '#' + key); } catch (e) { /* the tab still opens */ } }
	function jump(id) { var h = $(id); h.focus({ preventScroll: true }); h.scrollIntoView(); }
	function route() { // #decisions opens a tab, #overview-2 a section in it
		var hash = location.hash.slice(1), key = hash.replace(/-\d+$/, '');
		if (known(key)) { show(key); if (key !== hash && $(hash)) jump(hash); return true; }
	}
	tabs.forEach(function (t, i) {
		t.addEventListener('click', function () { show(t.id.slice(4)); remember(t.id.slice(4)); });
		t.addEventListener('keydown', function (e) {
			var rtl = getComputedStyle(t).direction === 'rtl';
			var to = { ArrowRight: rtl ? i - 1 : i + 1, ArrowLeft: rtl ? i + 1 : i - 1, Home: 0, End: tabs.length - 1 }[e.key];
			if (to === undefined) return;
			e.preventDefault();
			var key = tabs[(to + tabs.length) % tabs.length].id.slice(4);
			show(key, true); remember(key);
		});
	});
	window.addEventListener('hashchange', route);
	main.addEventListener('click', function (e) {
		var a = e.target.closest('[data-jump], [data-tab]');
		if (!a) return;
		e.preventDefault();
		if (a.hasAttribute('data-tab')) { show(a.dataset.tab, true); remember(a.dataset.tab); } else jump(a.getAttribute('href').slice(1));
	});
	if (TABS.length && !route()) show(TABS[0].key);

	// ── Answers: { round, picks: { decision: option }, notes: { field: text }, sent: { at, picks, notes } }
	var KEY = 'calma-hub:' + P.id, round = P.round || 1, S;
	function load() {
		var old = {};
		try { old = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* start empty */ }
		S = { round: round, picks: old.picks || {}, notes: old.notes || {}, sent: old.sent || null };
		if (old.round && old.round !== round && S.sent) { // Claude has worked in what was copied
			Object.keys(S.sent.notes).forEach(function (k) { if (S.notes[k] === S.sent.notes[k]) delete S.notes[k]; });
			S.sent = null;
		}
		each('[data-pick]', function (i) { i.checked = S.picks[i.dataset.pick] === i.value; });
		each('[data-note]', function (f) {
			if (f !== document.activeElement) f.value = S.notes[f.dataset.note] || '';
			if (f.value && f.closest('details')) f.closest('details').open = true;
		});
	}
	function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
	function picked(d) { return optionOf(d, S.picks[d.id]); }
	function note(key) { return (S.notes[key] || '').trim(); }
	function written() { return comments.filter(function (c) { return note(c.key); }); }
	function address() { return location.protocol === 'file:' ? decodeURIComponent(location.pathname).replace(/^\/(?=[A-Za-z]:)/, '') : location.href.split('#')[0]; }
	function message() {
		var out = ['My answers for the plan “' + plain(P.title) + '”.', 'Page: ' + address()], notes = written();
		if (open.length) out.push('', 'Decisions:');
		open.forEach(function (d) { var o = picked(d); out.push('- ' + plain(d.title) + ' ' + (o ? plain(o.label) : 'Not decided, ask me.')); });
		if (notes.length) out.push('', 'Comments:');
		notes.forEach(function (c) { out.push('- ' + c.label + ': ' + note(c.key)); });
		out.push('', 'Use the plan-hub skill: update that page with these answers, then go on with the plan.');
		return out.join('\n');
	}
	function snapshot() {
		var s = { at: Date.now(), picks: {}, notes: {} };
		open.forEach(function (d) { s.picks[d.id] = picked(d) ? S.picks[d.id] : null; });
		written().forEach(function (c) { s.notes[c.key] = S.notes[c.key]; });
		return s;
	}
	// What the page can tell about sending: nothing yet, copied as it is now, or changed since. It can't see whether you pasted it.
	function sending() {
		if (!S.sent || open.some(function (d) { return !(d.id in S.sent.picks); })) return 'no';
		var now = snapshot();
		var same = open.every(function (d) { return S.sent.picks[d.id] === now.picks[d.id]; })
			&& comments.every(function (c) { return (S.sent.notes[c.key] || '').trim() === note(c.key); });
		return same ? 'copied' : 'changed';
	}
	function refresh() {
		var left = open.filter(function (d) { return !picked(d); }).length, notes = written().length, turn = [], state = sending();
		function go(text) { return '<a href="#panel-' + sender.key + '" data-tab="' + sender.key + '">' + text + '</a>'; }
		if (sender) {
			$('hub-count').textContent = open.length ? (open.length - left) + ' of ' + open.length + ' decided' + (left ? '. Claude will ask you about the rest.' : '.') : notes ? count(notes, 'comment') + ' to send.' : 'Nothing to send: there are no open decisions or comments.';
			$('hub-message').textContent = message();
			if (open.length || notes) {
				turn.push(state === 'copied' ? 'copied on ' + new Date(S.sent.at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '. Paste it in the session if you haven’t yet'
					: state === 'changed' ? go('copy again') + ', you changed something since the last copy'
					: go(left ? count(left, 'decision') : open.length ? 'send your decisions' : 'send your comments'));
			}
		}
		if (P.waiting) turn.push(rich(P.waiting));
		$('hub-turn').innerHTML = turn.length ? '<strong>Your turn:</strong> ' + turn.join(' · ') : '';
	}
	function said(html) { if ($('hub-said')) $('hub-said').innerHTML = html; }
	function changed() {
		var ok = save();
		refresh();
		if ($('hub-fallback')) $('hub-fallback').hidden = true;
		said(ok ? '' : 'Not saved: this browser blocks storage. Copy your answers before you close the page.');
	}
	main.addEventListener('input', function (e) {
		var d = e.target.dataset;
		if (d.pick) S.picks[d.pick] = e.target.value; else if (d.note) S.notes[d.note] = e.target.value; else return;
		changed();
	});
	if ($('hub-suggest')) $('hub-suggest').addEventListener('click', function () {
		open.forEach(function (d) { if (!picked(d) && optionOf(d, d.suggested)) S.picks[d.id] = d.suggested; });
		each('[data-pick]', function (i) { i.checked = S.picks[i.dataset.pick] === i.value; });
		changed();
	});

	// ── Copy, and go to the session only when the copy worked
	function copy(then) {
		if (!open.length && !written().length) { said('Nothing to send yet. Write a comment first.'); return; }
		var text = message();
		function done() {
			S.sent = snapshot();
			save(); refresh();
			$('hub-fallback').hidden = true;
			said(then ? 'Copied. Paste it in the session and press Enter.' : 'Copied. Paste it into the session.');
			if (then) then();
		}
		function blocked() {
			$('hub-fallback').hidden = false;
			$('hub-text').value = text;
			$('hub-text').focus(); $('hub-text').select();
			said('The browser blocked the copy. The text is selected: press Ctrl+C' + (then ? ', then <a href="' + SESSION + '">open the session</a>.' : '.'));
		}
		if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, blocked); else blocked();
	}
	if (sender) {
		$('hub-copy').addEventListener('click', function () { copy(); });
		// A link click, not location.href: the page stays as it is when the app is missing.
		if (SESSION) $('hub-open').addEventListener('click', function () { copy(function () { var a = document.createElement('a'); a.href = SESSION; document.body.append(a); a.click(); a.remove(); }); });
	}

	load(); save(); refresh();
	window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); refresh(); } }); // the same page in another tab
})();
