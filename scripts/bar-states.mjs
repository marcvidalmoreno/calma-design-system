// The session bar (calma-bar.js), used the way a reader does: on an ordinary page (the starter, with the bar, a decision and an item
// added here) and on the plan hub. hub-states.mjs tests the hub without the bar, as older hubs have it. a11y.mjs passes `scan` to run axe.
// Nothing leaves the page: the clipboard is replaced, and clicks on claude:// links are noted and stopped.
import { withEventTabs } from './hub-states.mjs';

const SESSION = 'local_00000000-0000-0000-0000-000000000000';
const DECISION = `<fieldset class="ds-decision"><legend class="ds-decision-title">1. Which chair?</legend>
	<label class="ds-check"><input type="radio" name="chair" value="arm"><span class="ds-decision-option"><span>Armchair (suggested)</span><span>Soft.</span></span></label>
	<label class="ds-check"><input type="radio" name="chair" value="bench"><span class="ds-decision-option"><span>Window bench</span><span>Adds storage.</span></span></label></fieldset>`;
const ITEM = '<figure data-ds-note="Lamp &lt;b&gt;by&lt;/b&gt; the door"><p>A lamp</p></figure>';
const starterWith = (content, { session = true, head = '' } = {}) => (html) => html
	.replace('<title>', `${session ? `<meta name="claude-session" content="${SESSION}">` : ''}${head}<title>`)
	.replace('</main>', `${content}</main>`)
	.replace('</body>', '<script src="../public/calma-bar.js"></script></body>');

export async function checkBar(page, origin, add, scan = async () => {}) {
	const pause = (ms) => new Promise((r) => setTimeout(r, ms));
	const expect = async (what, fn, arg) => {
		for (let i = 0; i < 30; i++) { if (await page.evaluate(fn, arg)) return; await pause(50); }
		add(`session bar: ${what}`);
	};
	const press = (selector) => page.evaluate((s) => document.querySelector(s)?.click(), selector); // a missing button shows in the next check
	const type = (selector, text) => page.evaluate(([s, t]) => { const f = document.querySelector(s); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); }, [selector, text]);
	const load = async (name, change = (h) => h, fresh = true) => {
		const path = `**/templates/${name}.html`;
		await page.route(path, async (route) => { const response = await route.fetch(); await route.fulfill({ response, body: change((await response.text()).replaceAll('\r\n', '\n')) }); });
		await page.goto('about:blank');
		await page.goto(`${origin}/templates/${name}.html`, { waitUntil: 'load' });
		if (fresh) { await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'load' }); }
		await page.unroute(path);
		await page.evaluate(() => {
			window.copied = []; window.opened = []; window.blockCopy = false;
			Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => (window.blockCopy ? Promise.reject(new Error('blocked')) : (window.copied.push(t), Promise.resolve())) } });
			document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="claude:"]'); if (a) { e.preventDefault(); window.opened.push(a.getAttribute('href')); } }, true);
		});
	};
	const hubWith = (change) => (html) => withEventTabs(html).replace(/(\n\t<\/script>)/, `\n\t(${change})(window.CALMA_HUB);$1`);
	const TOP = '.ds-session-bar--top', BOTTOM = '.ds-session-bar--bottom';
	// Where the link starts and the last button ends: the same on every kind of page.
	const places = () => page.evaluate(() => [...document.querySelectorAll('.ds-session-bar')].map((b) => [b.querySelector('a').getBoundingClientRect().left, b.querySelector('.ds-session-bar-actions').getBoundingClientRect().right].map(Math.round).join()).join(' '));
	const frame = (what) => expect(`${what}: not one bar above and one below <main>, outside it`, () => {
		const main = document.querySelector('main'), bars = [...document.querySelectorAll('.ds-session-bar')];
		return bars.length === 2 && !main.querySelector('.ds-session-bar') && main.nextElementSibling === bars[1] && document.querySelector('.ds-skip-link').nextElementSibling === bars[0];
	});

	// ── An ordinary page
	await load('starter', starterWith(DECISION + ITEM));
	await frame('page');
	const onPage = await places();
	await expect('page: the count, or a note field, is missing', () => document.querySelector('.ds-session-bar--top [data-bar-count]').textContent === '0 of 1 answered' && document.querySelectorAll('.ds-item-note').length === 2 && document.querySelector('main').lastElementChild.matches('.ds-feedback'));
	await press(`${TOP} [data-bar-copy="open"]`);
	await expect('page: an empty message is copied', () => window.copied.length === 0 && window.opened.length === 0 && /first/.test(document.querySelector('.ds-session-bar--top [data-bar-said]').textContent));
	await press('input[name="chair"][value="bench"]');
	await type('.ds-decision textarea', 'Not too wide');
	await type('figure textarea', 'Too bright');
	await type('#ds-feedback-page', 'Good page');
	await scan('page');
	await press(`${BOTTOM} [data-bar-copy=""]`);
	await expect('page: the copied text is not complete, or copying alone opens the session', () => {
		const t = window.copied[0] ?? '';
		return ['1. Which chair? Window bench', 'Note: Not too wide', '- Lamp <b>by</b> the door: Too bright', 'Whole page: Good page', '/templates/starter.html'].every((x) => t.includes(x)) && !window.opened.length;
	});
	await press(`${TOP} [data-bar-copy="open"]`);
	await expect('page: "Copy and open session" does not copy and open once', (id) => window.copied.length === 2 && window.opened.join() === `claude://claude.ai/epitaxy/${id}`, SESSION);
	await page.evaluate(() => { window.blockCopy = true; });
	await press(`${TOP} [data-bar-copy="open"]`);
	await expect('page: a blocked copy opens the session, or does not select the text', () => window.opened.length === 1 && getSelection().toString().includes('Window bench') && /Ctrl\+C/.test(document.querySelector('.ds-session-bar--bottom').textContent));
	await press('input[name="chair"][value="arm"]');
	await press('input[name="chair"][value="bench"]');
	await press(`${TOP} [data-bar-copy="open"]`);
	await expect('page: after a blocked copy the bar is green before Ctrl+C', () => getSelection().toString().includes('Window bench') && !document.querySelector('.ds-session-bar--answered'));
	await page.evaluate(() => document.dispatchEvent(new ClipboardEvent('copy')));
	await expect('page: Ctrl+C on the message does not count as a copy', () => document.querySelectorAll('.ds-session-bar--answered').length === 2);
	await load('starter', starterWith(DECISION + ITEM), false);
	await expect('page: an answer or a note is gone after a reload', () => document.querySelector('input[value="bench"]').checked && document.querySelector('figure textarea').value === 'Too bright' && document.querySelector('#ds-feedback-page').value === 'Good page');
	// Answered or not. Each step starts from what the one before left in the browser.
	const says = (what, tag, text, green, mark) => expect(`state, ${what}: not "${tag}" in both bars, or the wrong colour, words or mark on the decision`, ([t, x, g, m]) => {
		const bars = [...document.querySelectorAll('.ds-session-bar')], legend = document.querySelector('.ds-decision-title > .ds-tag');
		return bars.every((b) => b.querySelector('[data-bar-state]').textContent === t && b.querySelector('.ds-session-bar-text').textContent.includes(x) && b.classList.contains('ds-session-bar--answered') === g) && (m === null || (legend.hidden ? '' : legend.textContent) === m);
	}, [tag, text, green, mark]);
	const LAMP = DECISION.replaceAll('chair', 'lamp');
	const given = (at) => ({ head: `<meta name="claude-answered" content="${at}"><meta name="claude-answered-note" content="Both are ordered.">` });
	await load('starter', starterWith(DECISION));
	await says('new page', 'Waiting for you', '0 of 1 answered', false, 'Open');
	await press('input[name="chair"][value="bench"]');
	await says('picked', 'Not sent yet', '1 of 1 answered', false, 'Answered');
	await press(`${TOP} [data-bar-copy=""]`);
	await expect('state, copied: the bar is not green at once, or does not say to paste', () => document.querySelector('.ds-session-bar--top.ds-session-bar--answered') && /Paste/.test(document.querySelector('.ds-session-bar--top').textContent));
	await load('starter', starterWith(DECISION), false);
	await says('copied, after a reload', 'Answered', 'Copied on', true, 'Answered');
	await scan('answered page');
	await load('starter', starterWith(DECISION + LAMP), false);
	await says('a question came later', 'Waiting for you', '1 of 2 answered', false, 'Answered');
	await load('starter', starterWith(DECISION), false);
	await press('input[name="chair"][value="arm"]');
	await says('changed after the copy', 'Changed', 'since you copied', false, 'Answered');
	await load('starter', starterWith(DECISION, given('2099-01-02T14:20')), false);
	await says('Claude has it', 'Answered', 'Claude got it on 2 January at 14:20. Both are ordered.', true, 'Answered');
	await load('starter', starterWith(DECISION, given('2026-01-02')));
	await says('Claude has it, another browser', 'Answered', 'Claude got it on 2 January. Both', true, '');
	await press('input[name="chair"][value="arm"]');
	await says('changed after Claude got it', 'Changed', 'since Claude got it', false, 'Answered');
	await load('starter', starterWith(DECISION + LAMP));
	await press('input[name="lamp"][value="bench"]');
	await press(`${TOP} [data-bar-copy=""]`);
	await load('starter', starterWith(DECISION + LAMP), false);
	await says('half of it copied', 'Partly answered', '1 of 2 answered, copied on', false, 'Open');
	await page.evaluate(() => { const k = Object.keys(localStorage).find((x) => x.startsWith('calma-bar:')), s = JSON.parse(localStorage[k]); delete s.sent; delete s.edited; localStorage[k] = JSON.stringify(s); });
	await load('starter', starterWith(DECISION + LAMP), false);
	await says('saved by the older bar', '', '1 of 2 answered', false, 'Open');
	await load('starter', starterWith(ITEM));
	await says('only notes, none yet', '', 'No notes yet', false, null);
	await type('figure textarea', 'Too bright');
	await press(`${TOP} [data-bar-copy=""]`);
	await load('starter', starterWith(ITEM), false);
	await says('only notes, copied', 'Feedback given', 'Copied on', true, null);

	await page.evaluate(() => { document.querySelector('main').innerHTML = '<h1>Drawn again</h1>'; window.calmaBar.scan(); });
	await expect('page: after <main> is drawn again, the feedback field is gone', () => document.querySelector('main .ds-feedback textarea'));
	await load('starter', starterWith('', { session: false }));
	await expect('page: without a session, a link to it is left, or the page has no way to copy', () => !document.querySelector('a[href^="claude:"], [data-bar-copy="open"]') && document.querySelectorAll('[data-bar-copy]').length === 2 && document.querySelector('[data-bar-count]').textContent === 'No notes yet');

	// ── The plan hub
	await load('plan-hub', hubWith('() => {}'));
	await frame('plan hub');
	const onHub = await places();
	if (onHub !== onPage || new Set(onPage.split(' ')).size !== 1) add(`session bar: not in the same place on every page (page ${onPage}, plan hub ${onHub})`);
	await expect('plan hub: it still has its own link, send parts or a second feedback field', () => document.querySelectorAll('a[href^="claude:"]').length === 2 && !document.querySelector('.ds-hub-send, #hub-copy, #hub-notes-copy') && document.querySelectorAll('[data-note="general"]').length === 1);
	await press('#tab-decisions');
	await expect('plan hub: an open decision has no note, or a decided one has', () => document.querySelectorAll('#panel-decisions .ds-item-note').length === 2 && document.querySelector('[data-bar-count]').textContent === '0 of 2 answered');
	await press(`${TOP} [data-bar-copy=""]`);
	await expect('plan hub: an empty message is copied', () => window.copied.length === 0 && /first/.test(document.querySelector('.ds-session-bar--top').textContent));
	await press('[data-pick="chair"][value="bench"]');
	await type('[data-note="decision.chair"]', 'Only in oak');
	await type('[data-note="step.shelf"]', 'Not above the socket');
	await type('[data-note="general"]', 'Clear plan');
	await expect('plan hub: the count does not follow the answers', () => [...document.querySelectorAll('[data-bar-count]')].every((c) => c.textContent === '1 of 2 answered'));
	await scan('plan hub with the bar');
	await press(`${TOP} [data-bar-copy=""]`);
	await expect('plan hub: the copied answers are not complete', () => {
		const t = window.copied[0] ?? '';
		return t.startsWith('My answers for the plan “Reading nook”') && ['- Which chair? Window bench\n  Note: Only in oak', '- Which lamp? Not decided, ask me.', 'Put up the shelf and the lamp”: Not above the socket', '- Whole page: Clear plan', 'plan-hub skill'].every((x) => t.includes(x)) && t.split('Only in oak').length === 2 && !/At the shop/.test(t);
	});
	await expect('plan hub: it does not say that the answers were copied', () => /copied on/.test(document.querySelector('#hub-turn').textContent) && /^Copied/.test(document.querySelector('.ds-session-bar--top [data-bar-said]').textContent));
	await type('#hub-live-notes', 'Two weeks');
	await expect('plan hub: new notes are not asked for', () => /copy your notes/.test(document.querySelector('#hub-turn').textContent));
	await press(`${BOTTOM} [data-bar-copy="open"]`);
	await expect('plan hub: answers and notes are not copied as one text', () => { const t = window.copied[1] ?? ''; return t.startsWith('My answers and notes for the plan') && ['Window bench', 'At the shop', 'Two weeks'].every((x) => t.includes(x)) && window.opened.length === 1; });
	await expect('plan hub: one copy is said twice', () => document.querySelector('#hub-turn').textContent.split('copied on').length === 2);
	await page.evaluate(() => { window.blockCopy = true; });
	await press(`${TOP} [data-bar-copy="open"]`);
	await expect('plan hub: a blocked copy opens the session, or does not select the text', () => window.opened.length === 1 && getSelection().toString().includes('Two weeks'));
	// Claude worked everything in: sent comments are cleared, the notes stay and are not sent again with new answers.
	await load('plan-hub', hubWith('(P) => { P.round = 3; P.decisions[0].decided = "bench"; }'), false);
	await expect('plan hub: after a new round, sent comments stay or notes are lost', () => ['step.shelf', 'general'].every((k) => document.querySelector(`[data-note="${k}"]`).value === '') && document.querySelector('#hub-live-notes').value === 'Two weeks' && document.querySelector('[data-bar-count]').textContent === '0 of 1 answered');
	await press('[data-pick="lamp"][value="wall"]');
	await press(`${TOP} [data-bar-copy=""]`);
	await expect('plan hub: worked-in notes are sent again with new answers', () => /Wall lamp/.test(window.copied[0] ?? '') && !/Two weeks/.test(window.copied[0]));
	await load('plan-hub', hubWith('(P) => { P.decisions = []; }'));
	await expect('plan hub: without decisions it does not count notes', () => document.querySelector('[data-bar-count]').textContent === 'No notes yet');
	await type('#hub-live-notes', 'Bring a tape');
	await press(`${TOP} [data-bar-copy=""]`);
	await expect('plan hub: notes alone are not copied', () => (window.copied[0] ?? '').startsWith('My notes for the plan') && document.querySelectorAll('.ds-session-bar').length === 2);
	await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
	await type('#hub-live-notes', 'Not kept');
	await expect('plan hub: a blocked storage is not reported in the bar', () => /Not saved/.test(document.querySelector('.ds-session-bar--top').textContent));
	await load('plan-hub', hubWith('() => { window.CALMA_HUB = undefined; }'));
	await frame('broken plan hub').catch(() => {});
	await expect('broken plan hub: no feedback field', () => document.querySelector('#main [role="alert"]') && document.querySelector('main .ds-feedback textarea'));
	await page.evaluate(() => localStorage.clear());
	await page.goto('about:blank');
}
