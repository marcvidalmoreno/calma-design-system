// The plan hub (templates/plan-hub.html, drawn by calma-hub.js) without the session bar, as older hubs have it and as it looks when
// calma-bar.js does not load (bar-states.mjs tests it with the bar). Used the way a reader does: tabs by keyboard, picks that stay
// after a reload, the copied message, the button that opens the session, and hubs with less content. a11y.mjs passes `scan` to run axe.
// Nothing leaves the page: the clipboard is replaced, and clicks on claude:// links are noted and stopped.
export const withEventTabs = (html) => html.replace(/\/\* Three more tabs[^\n]*\n([\s\S]*?)\n\t*\*\//, '$1');
export async function checkHub(page, origin, add, scan = async () => {}) {
	const url = `${origin}/templates/plan-hub.html`;
	const pause = (ms) => new Promise((r) => setTimeout(r, ms));
	const expect = async (what, fn, arg) => {
		for (let i = 0; i < 30; i++) { if (await page.evaluate(fn, arg)) return; await pause(50); }
		add(`plan hub: ${what}`);
	};
	const key = (k) => page.keyboard.press(k);
	const click = (selector) => page.evaluate((s) => document.querySelector(s).click(), selector);
	const type = (selector, text) => page.evaluate(([s, t]) => { const f = document.querySelector(s); f.value = t; f.dispatchEvent(new Event('input', { bubbles: true })); }, [selector, text]);
	const watch = () => page.evaluate(() => {
		window.copied = []; window.opened = []; window.blockCopy = false;
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => (window.blockCopy ? Promise.reject(new Error('blocked')) : (window.copied.push(t), Promise.resolve())) } });
		document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="claude:"]'); if (a) { e.preventDefault(); window.opened.push(a.getAttribute('href')); } }, true);
	});
	const load = async (hash = '') => {
		await page.goto('about:blank'); // else a new #hash is no new page
		await page.goto(url + hash, { waitUntil: 'load' });
		await watch();
	};
	// The same page with other content: `change` runs on the content before the script draws it.
	const variant = async (change, html = (h) => h) => {
		await page.route('**/templates/plan-hub.html', async (route) => {
			const response = await route.fetch();
			await route.fulfill({ response, body: html(await response.text()).replace(/(\n\t<\/script>)/, `\n\t(${change})(window.CALMA_HUB);$1`) });
		});
		await load();
		await page.unroute('**/templates/plan-hub.html');
	};

	// The template holds the three event tabs as a comment: `seven` takes it out of the comment.
	const seven = withEventTabs;

	await page.route('**/calma-bar.js', (route) => route.abort());
	await load();
	await page.evaluate(() => localStorage.clear());
	await load();
	await expect('without calma-bar.js a bar is left', () => !document.querySelector('.ds-session-bar') && document.querySelector('.ds-hub-send'));
	await expect('does not draw four tabs with Overview open', () => [...document.querySelectorAll('[role="tab"]')].map((t) => t.textContent).join() === 'Overview,Evidence,Decisions,Record' && !document.querySelector('#panel-overview').hidden && document.querySelectorAll('[role="tabpanel"]:not([hidden])').length === 1);
	await expect('the head has no link back to the session', () => /^claude:\/\/claude\.ai\/epitaxy\/local_/.test(document.querySelector('.ds-hub-header a').getAttribute('href')));
	await expect('the strip does not count the open decisions', () => document.querySelector('#hub-turn').textContent === 'Your turn: 2 decisions');
	await expect('the current step or the done steps are not marked', () => document.querySelector('.ds-steps [aria-current="step"]').textContent === 'Decisions' && document.querySelectorAll('.ds-steps-done').length === 2);

	// Keyboard: arrows move between tabs, Home and End jump, and only the open tab is a Tab stop.
	await page.evaluate(() => document.querySelector('#tab-overview').focus());
	await key('ArrowRight');
	await expect('ArrowRight does not open the next tab', () => document.activeElement.id === 'tab-evidence' && !document.querySelector('#panel-evidence').hidden && location.hash === '#evidence');
	await expect('a claim has no mark', () => ['Verified', 'Inferred', 'Guessed'].every((w) => [...document.querySelectorAll('#panel-evidence dt')].some((d) => d.textContent === w)));
	await scan('Evidence');
	await key('End');
	await expect('End does not open the last tab', () => document.activeElement.id === 'tab-record');
	await scan('Record');
	await key('ArrowRight');
	await expect('ArrowRight does not wrap to the first tab', () => document.activeElement.id === 'tab-overview');
	await expect('more than one tab is a Tab stop', () => document.querySelectorAll('[role="tab"][tabindex="0"]').length === 1);
	await page.evaluate(() => document.querySelector('#hub-turn a').focus());
	await key('Enter');
	await expect('the "Your turn" link does not open Decisions', () => !document.querySelector('#panel-decisions').hidden && document.activeElement.id === 'tab-decisions');

	// Decided: text only. Open: pick with the keyboard, reload, still there.
	await expect('a decided question can still be changed, or does not show its answer', () => !document.querySelector('[data-pick="colour"]') && /Which wall colour\? Decided/.test(document.querySelector('#panel-decisions').textContent) && /Warm white/.test(document.querySelector('#panel-decisions').textContent));
	await page.evaluate(() => document.querySelector('[data-pick="chair"][value="armchair"]').focus());
	await key('ArrowDown');
	await expect('arrow keys do not pick an option', () => document.querySelector('[data-pick="chair"]:checked')?.value === 'bench' && /1 of 2 decided/.test(document.querySelector('#hub-count').textContent));
	await type('[data-note="step.shelf"]', 'Not above the socket');
	await page.reload({ waitUntil: 'load' });
	await watch();
	await expect('the open tab, a pick or a comment is gone after a reload', () => !document.querySelector('#panel-decisions').hidden && document.querySelector('[data-pick="chair"]:checked')?.value === 'bench' && document.querySelector('[data-note="step.shelf"]').value === 'Not above the socket' && document.querySelector('[data-note="step.shelf"]').closest('details').open);
	await click('#hub-suggest');
	await expect('"Take the suggestions for the rest" changes a pick or leaves one open', () => document.querySelector('[data-pick="chair"]:checked').value === 'bench' && document.querySelector('[data-pick="lamp"]:checked').value === 'floor');
	await scan('Decisions');

	// Copy
	await click('#hub-copy');
	await expect('the copied message is not complete', () => {
		const t = window.copied[0] ?? '';
		return ['“Reading nook”', '/templates/plan-hub.html', '- Which chair? Window bench', '- Which lamp? Floor lamp', '- Step “Put up the shelf and the lamp”: Not above the socket', 'plan-hub skill'].every((x) => t.includes(x)) && !/wall colour/i.test(t);
	});
	await expect('copying alone opens the session, or does not say what to do next', () => window.opened.length === 0 && /Copied/.test(document.querySelector('#hub-said').textContent) && /copied on/.test(document.querySelector('#hub-turn').textContent));
	await click('[data-pick="lamp"][value="wall"]');
	await expect('a change after the copy is not noticed', () => /changed something/.test(document.querySelector('#hub-turn').textContent));
	await click('#hub-open');
	await expect('"Copy and open session" does not copy first and then open the session once', () => /Wall lamp/.test(window.copied[1] ?? '') && window.opened.length === 1 && /epitaxy\/local_/.test(window.opened[0]));
	await page.evaluate(() => { window.blockCopy = true; });
	await click('#hub-open');
	await expect('a blocked copy opens the session, or does not offer the text', () => window.opened.length === 1 && !document.querySelector('#hub-fallback').hidden && document.activeElement.id === 'hub-text' && document.querySelector('#hub-text').value.includes('Window bench') && getSelection().toString().length > 0);
	await scan('copy blocked');

	// Claude worked the answers in: decided, not sent again, copied comments cleared. A later comment stays.
	await type('[data-note="general"]', 'Written after the copy');
	await variant(`(P) => { P.round = 3; P.decisions[0].decided = 'bench'; P.decisions.push({ id: 'rug', title: 'Which rug?', suggested: 'none', options: [{ id: 'none', label: 'No rug' }, { id: 'wool', label: 'Wool' }] }); }`);
	await expect('after a new round, a copied comment is still there or a new one is lost', () => document.querySelector('[data-note="step.shelf"]').value === '' && document.querySelector('[data-note="general"]').value === 'Written after the copy');
	await expect('after a new round, an earlier pick moved or the new decision is not counted', () => document.querySelector('[data-pick="lamp"]:checked').value === 'wall' && !document.querySelector('[data-pick="chair"]') && /1 decision$/.test(document.querySelector('#hub-turn').textContent));

	// Less content
	await page.evaluate(() => localStorage.clear());
	await variant('(P) => { P.evidence = []; P.record = [{ when: "", text: "" }]; delete P.links; P.record.length = 0; }');
	await expect('a tab without content is shown', () => [...document.querySelectorAll('[role="tab"]')].map((t) => t.textContent).join() === 'Overview,Decisions');
	await scan('two tabs');
	await variant('(P) => { P.decisions = []; }');
	await expect('without decisions, comments have no way out', () => !document.querySelector('#tab-decisions') && document.querySelector('#panel-overview #hub-copy') && document.querySelector('#hub-turn').textContent === '');
	await click('#hub-copy');
	await expect('an empty message is copied', () => window.copied.length === 0 && /Nothing to send/.test(document.querySelector('#hub-said').textContent));
	await variant('(P) => { P.later = [{ title: "Later", text: "A tab this version does not know" }]; P.overview[0].text = "<img src=x onerror=alert(1)> [bad](javascript:alert(1)) [good](https://example.com/) **strong**"; }', (h) => h.replace(/<meta name="claude-session"[^>]*>/, ''));
	await expect('content for an unknown tab breaks the page', () => document.querySelectorAll('[role="tab"]').length === 4);
	await expect('text can add its own HTML or script links', () => { const p = document.querySelector('#panel-overview p'); return !p.querySelector('img') && p.querySelectorAll('a').length === 1 && p.querySelector('strong'); });
	await expect('without a session, a link or button to it is left', () => !document.querySelector('#hub-open') && !document.querySelector('a[href^="claude:"]') && document.querySelector('#hub-copy'));
	await variant('() => { window.CALMA_HUB = undefined; }');
	await expect('missing content gives an empty page', () => document.querySelector('#main [role="alert"] h1'));

	// The three event tabs: Live, Look back and Extra, with their own labels.
	await page.evaluate(() => localStorage.clear());
	await variant('() => {}', seven);
	await expect('the three event tabs are missing, or do not take their labels', () => [...document.querySelectorAll('[role="tab"]')].map((t) => t.textContent).join() === 'Overview,Evidence,Decisions,At the shop,After the shop,Record,Room plan');
	await expect('another page loads before its tab opens', () => { const f = document.querySelector('#panel-extra-starter iframe'); return f && !f.hasAttribute('src'); });
	await page.evaluate(() => document.querySelector('#tab-decisions').focus());
	await key('ArrowRight');
	await expect('ArrowRight does not open Live', () => document.activeElement.id === 'tab-live' && !document.querySelector('#panel-live').hidden && location.hash === '#live');
	await expect('unsent notes are asked for before there are any', () => !/notes/.test(document.querySelector('#hub-turn').textContent));
	await click('#tab-lookback');
	await click('#hub-notes-copy');
	await expect('empty notes are copied', () => window.copied.length === 0 && /Nothing to send/.test(document.querySelector('#hub-notes-said').textContent));
	await click('#tab-live');
	await page.evaluate(() => document.querySelector('[data-tick="return"]').focus());
	await key('Space');
	await type('#hub-live-notes', 'Delivery is slow');
	await expect('the notes in Look back are not the notes from Live', () => document.querySelector('#hub-back-notes').value === 'Delivery is slow');
	await scan('Live');
	await click('#tab-lookback');
	await type('#hub-back-learned', 'They sell the bench too');
	await expect('"Your turn" does not ask for the notes', () => /send your notes/.test(document.querySelector('#hub-turn').textContent));
	await scan('Look back');
	await click('#hub-notes-copy');
	await expect('the copied notes are not complete, or hold the decisions', () => {
		const t = window.copied[0] ?? '';
		return ['My notes for the plan “Reading nook”', '/templates/plan-hub.html', 'At the shop', '- [x] Can it go back', '- [ ] How long does delivery', 'Delivery is slow', 'After the shop', '- What did you learn? They sell the bench too', '- What happens next? (no answer)', 'plan-hub skill'].every((x) => t.includes(x)) && !/Which chair/.test(t);
	});
	await expect('the page does not say the notes were copied', () => /notes copied on/.test(document.querySelector('#hub-turn').textContent) && window.opened.length === 0);
	await click('#hub-copy');
	await expect('live notes end up between the answers', () => window.copied.length === 2 && !/Delivery is slow|They sell/.test(window.copied[1]));
	await type('#hub-live-notes', 'Delivery is slow, two weeks');
	await expect('changed notes are not noticed', () => /copy your notes again/.test(document.querySelector('#hub-turn').textContent));
	await click('#hub-notes-open');
	await expect('"Copy and open session" does not send the notes', () => /two weeks/.test(window.copied[2] ?? '') && window.opened.length === 1);
	await click('#tab-extra-starter');
	await expect('Extra does not show the other page', () => document.querySelector('#panel-extra-starter iframe').contentDocument?.querySelector('main') && document.querySelector('#panel-extra-starter a[target="_blank"]').getAttribute('href') === 'starter.html');
	await scan('Extra');
	await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
	await type('#hub-live-notes', 'Not kept');
	await expect('a blocked storage is not reported beside the notes', () => /Not saved/.test(document.querySelector('#panel-live [data-saved]').textContent));

	// A new round, with a question reworded: the notes stay, and are not asked for again.
	await variant('(P) => { P.round = 3; P.live.questions[0].text = "How slow is delivery?"; }', seven);
	await expect('a new round clears the notes or ticks', () => document.querySelector('#hub-live-notes').value === 'Delivery is slow, two weeks' && document.querySelector('[data-tick="return"]').checked && document.querySelector('#hub-back-learned').value !== '');
	await expect('a new round asks for the same notes again', () => !/notes/.test(document.querySelector('#hub-turn').textContent));
	await variant('(P) => { delete P.lookBack; delete P.live.label; P.extra = [{ id: "bad", label: "Bad", src: "javascript:alert(1)" }, { id: "one", label: "One", src: "starter.html" }, { id: "two", label: "Two", src: "starter.html" }]; }', seven);
	await expect('without Look back, the notes have no way out', () => document.querySelector('#panel-live #hub-notes-copy') && document.querySelector('#tab-live').textContent === 'Live');
	await expect('Extra takes a script link, or not two pages', () => [...document.querySelectorAll('[role="tab"]')].slice(-2).map((t) => t.textContent).join() === 'One,Two' && !document.querySelector('#tab-extra-bad'));
	await variant('(P) => { P.live = { questions: [] }; P.lookBack = { questions: [] }; P.extra = []; }', seven);
	await expect('an event tab without content is shown', () => document.querySelectorAll('[role="tab"]').length === 4 && !document.querySelector('#hub-notes-copy'));

	// Without the script the page says so.
	await page.route('**/calma-hub.js', (route) => route.abort());
	await load();
	await expect('without internet the page does not say so', () => !document.querySelector('#offline').hidden && /needs internet/.test(document.querySelector('#main').innerText));
	await page.unroute('**/calma-hub.js');
	await load();
	await page.evaluate(() => localStorage.clear());
	await page.goto('about:blank');
	await page.unroute('**/calma-bar.js');
}
