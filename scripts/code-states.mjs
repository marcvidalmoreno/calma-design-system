// The diff and the code block are drawn by calma-code.js: this checks what it draws and what ends up on the clipboard.
// a11y.mjs runs it and passes `scan` to run axe on the copied state.
export async function checkCode(page, origin, add, scan = async () => {}) {
	const pause = (ms) => new Promise((r) => setTimeout(r, ms));
	const expect = async (what, fn, arg) => {
		for (let i = 0; i < 30; i++) { if (await page.evaluate(fn, arg)) return; await pause(50); }
		add(`code: ${what}`);
	};
	await page.goto(`${origin}/components/diff/`, { waitUntil: 'load' });
	await expect('the diff is not drawn', () => document.querySelectorAll('#diff-demo .ds-diff-in .ds-code-line').length === 4 && document.querySelectorAll('#diff-demo .ds-diff-out .ds-code-line').length === 1);
	await expect('lines left out are not marked twice', () => document.querySelectorAll('#diff-demo .ds-diff-skip').length === 2);
	await expect('a group does not say what it is', () => [...document.querySelectorAll('#diff-demo > :not(.ds-diff-skip)')].every((g) => /^(Added|Removed|Unchanged): $/.test(g.firstChild.textContent)));
	await expect('wrapped text lands under the signs', () => [...document.querySelectorAll('#diff-demo .ds-code-line')].every((l) => {
		const words = [...l.childNodes].find((n) => n.nodeType === 3);
		if (!words) return true;
		const range = document.createRange();
		range.selectNodeContents(words);
		const sign = 2.5 * parseFloat(getComputedStyle(l).fontSize) * 0.5;
		return [...range.getClientRects()].every((r) => r.left >= l.getBoundingClientRect().left + sign);
	}));
	await expect('selected text holds signs or hidden words', () => {
		getSelection().selectAllChildren(document.querySelector('#diff-demo'));
		const text = getSelection().toString();
		getSelection().removeAllRanges();
		return text.includes('Say who will see the recording:\n   - the research team') && !/^[+−-]/m.test(text) && !/Added|Removed|Unchanged|left out/.test(text);
	});
	await expect('redrawing changes the diff', () => { const d = document.querySelector('#diff-demo'), was = d.innerHTML; window.calmaCode(); return d.innerHTML === was; });
	// The cases a page can bring: file names on top, no newline at the end, tabs, an empty line, markup.
	await expect('git output is not read well', () => {
		const pre = document.createElement('pre');
		pre.className = 'ds-code ds-diff';
		pre.textContent = 'diff --git a/x b/x\nindex 1..2 100644\n--- a/x\n+++ b/x\n@@ -1,2 +1,3 @@\n-\told\n\\ No newline at end of file\n+\t<b>new</b>\n+\n+-- kept\n';
		document.querySelector('#diff-demo').after(pre);
		window.calmaCode();
		const lines = (k) => [...pre.querySelectorAll(`.ds-diff-${k} .ds-code-line`)].map((l) => l.textContent);
		const ok = JSON.stringify([lines('out'), lines('in')]) === JSON.stringify([['\told'], ['\t<b>new</b>', '', '-- kept']]) && !pre.querySelector('.ds-diff-skip, b');
		pre.remove();
		return ok;
	});

	await page.goto(`${origin}/components/code-block/`, { waitUntil: 'load' });
	await expect('there is not one Copy button per block', () => [...document.querySelectorAll('.ds-code-block')].every((b) => b.querySelectorAll('[data-ds-copy]').length === 1));
	await expect('a Copy button does not name its text', () => document.querySelector('[data-ds-copy]').textContent === 'Copy Prompt for the interview summary');
	const press = (works) => page.evaluate((ok) => {
		window.copied = null;
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { window.copied = t; return ok ? Promise.resolve() : Promise.reject(); } } });
		document.querySelector('[data-ds-copy]').click();
	}, works);
	await press(true);
	await expect('Copy does not take the text as written', () => window.copied?.startsWith('Read the 6') && window.copied.includes('first.\n\nFor each problem, give:\n  - one') && !window.copied.endsWith('\n'));
	await expect('nothing says that it was copied', () => document.querySelector('[data-ds-copy]').textContent.startsWith('Copied') && [...document.querySelectorAll('[role="status"]')].some((s) => s.textContent === 'Copied'));
	await scan('code block copied');
	await press(false);
	await expect('a blocked copy does not select the text and say so', () => getSelection().toString().startsWith('Read the 6') && /^Press (Ctrl\+C|⌘C)/.test(document.querySelector('[data-ds-copy]').textContent));
	await expect('a long block does not scroll by itself, or the keyboard cannot reach it', () => { const l = document.querySelector('.ds-code--limit'); return l.scrollHeight > l.clientHeight && l.tabIndex === 0; });
}
