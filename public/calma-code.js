/* Calma code: draws the diff and the code block from plain text, and adds the Copy button. A classic script, not a module: it also
   works on a page opened with a double-click. Put it anywhere in the page.

   Diff         <pre class="ds-code ds-diff" role="group" aria-label="Change in settings.json">…</pre>, with text as `git diff` writes it:
                "+" added, "-" removed, a space for a line that stays, "@@ … @@" or "…" where lines are left out.
   Code block   <figure class="ds-code-block"><figcaption class="ds-code-block-name">settings.json</figcaption><pre class="ds-code">…</pre></figure>
   Added later  call calmaCode() after your script puts new blocks on the page, or sets new text in one. */
(function () {
	'use strict';
	if (window.calmaCode) return; // loaded twice: a second Copy button on every block
	var texts = new WeakMap(); // <pre> → the text as written
	var live;

	function el(tag, name, text) {
		var e = document.createElement(tag);
		if (name) e.className = name;
		if (text) e.textContent = text; // text, never HTML: code on show cannot run
		return e;
	}
	function line(text) {
		var s = el('span', 'ds-code-line', text);
		if (!text) s.append(document.createElement('br')); // an empty line stays an empty line when copied
		// Two columns for a tab. At most 12, so a deep indent leaves room for the words on a phone.
		var deep = Math.min(12, text.match(/^[ \t]*/)[0].replace(/\t/g, '  ').length);
		if (deep) s.style.setProperty('--_in', deep);
		return s;
	}
	function drawDiff(pre, text) {
		// The file names above the first change: the card's title says them.
		text = text.replace(/^(?:diff [^\n]*\n(?:(?!---|@@)[^\n]*\n)*)?--- [^\n]*\n\+\+\+ [^\n]*\n(?=@@)/, '');
		var words = { in: 'Added: ', out: 'Removed: ', same: 'Unchanged: ' }, kind = '', group;
		text.split('\n').forEach(function (l, i) {
			if (l.charAt(0) === '\\') return; // "\ No newline at end of file"
			if (/^@@ .*@@|^\s*…\s*$/.test(l)) {
				kind = '';
				if (i === 0 && /^@@ -[01](,\d+)? /.test(l)) return; // starts at line 1: nothing is left out
				var skip = el('span', 'ds-code-line ds-diff-skip');
				skip.append(el('span', 'ds-visually-hidden', 'Lines left out. '));
				pre.append(skip);
				return;
			}
			var sign = l.charAt(0), k = sign === '+' ? 'in' : sign === '-' ? 'out' : 'same';
			if (k !== kind) {
				kind = k;
				group = el('span', 'ds-diff-' + k);
				group.append(el('span', 'ds-visually-hidden', words[k]));
				pre.append(group);
			}
			group.append(line(k === 'same' && sign !== ' ' ? l : l.slice(1)));
		});
	}
	function draw(pre) {
		// Its own lines are still there and nobody changed the text since.
		if (texts.has(pre) && pre.querySelector('.ds-code-line')) return;
		var text = pre.textContent.replace(/\r\n?/g, '\n').replace(/^\n/, '').replace(/\n\s*$/, '');
		texts.set(pre, text);
		pre.textContent = '';
		if (pre.matches('.ds-diff')) drawDiff(pre, text);
		else text.split('\n').forEach(function (l) { pre.append(line(l)); });
	}
	function addCopy(block) {
		var pre = block.querySelector('.ds-code');
		if (!pre || block.querySelector('[data-ds-copy]')) return;
		var name = block.querySelector('.ds-code-block-name');
		var button = el('button', 'ds-btn ds-btn--ghost');
		button.type = 'button';
		button.setAttribute('data-ds-copy', '');
		button.append(el('span', '', 'Copy'), el('span', 'ds-visually-hidden', ' ' + (name ? name.textContent.trim() : 'text')));
		pre.before(button);
	}

	var timers = new WeakMap();
	function say(button, label, message) {
		var word = button.firstChild;
		word.textContent = label;
		live.textContent = '';
		setTimeout(function () { live.textContent = message; }, 50); // the same words twice are read twice
		clearTimeout(timers.get(button));
		timers.set(button, setTimeout(function () { word.textContent = 'Copy'; }, 2000));
	}
	document.addEventListener('click', function (e) {
		var button = e.target.closest && e.target.closest('.ds-code-block [data-ds-copy]');
		if (!button) return;
		var pre = button.parentNode.querySelector('.ds-code');
		var done = navigator.clipboard ? navigator.clipboard.writeText(texts.get(pre)) : Promise.reject();
		done.then(function () { say(button, 'Copied', 'Copied'); }, function () {
			// The browser said no: select the text, so one key press still does it.
			getSelection().selectAllChildren(pre);
			var keys = /Mac|iP/.test(navigator.platform) ? '⌘C' : 'Ctrl+C';
			say(button, 'Press ' + keys, 'The text is selected. Press ' + keys + ' to copy it.');
		});
	});

	window.calmaCode = function () {
		if (!live || !live.isConnected) {
			live = el('span', 'ds-visually-hidden');
			live.setAttribute('role', 'status');
			document.body.append(live);
		}
		document.querySelectorAll('.ds-code').forEach(draw);
		document.querySelectorAll('.ds-code-block').forEach(addCopy);
		// A block that scrolls must be reachable with the keyboard.
		document.querySelectorAll('.ds-code--limit').forEach(function (pre) { pre.tabIndex = 0; });
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', window.calmaCode); else window.calmaCode();
})();
