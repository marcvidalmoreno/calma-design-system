// Touch: when a finger is the main pointer, every control must be at least 44 × 44px and the page must not scroll sideways;
// with a mouse the controls keep their compact 32px. a11y.mjs runs this at 375 and 768px on the starter, the plan hub and the showcase.
// A checkbox or radio is measured on its label, because the label is what you press. Links inside running text are left out (WCAG 2.5.5).
export const touchPages = ['starter', 'plan-hub', 'showcase/index', 'showcase/study', 'showcase/participants', 'showcase/reports'].map((p) => `/templates/${p}.html`);

export async function checkTouch(browser, origin, add, { width = 375, pages = touchPages } = {}) {
	const context = await browser.newContext({ viewport: { width, height: 812 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
	const page = await context.newPage();
	let total = 0;
	for (const path of pages) {
		await page.goto(origin + path, { waitUntil: 'load', timeout: 90_000 });
		const r = await page.evaluate(() => {
			const size = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
			const small = new Map();
			let total = 0;
			// Closed parts hold controls too: open the menu, the folds and every tab panel.
			document.querySelectorAll('.ds-header-menu').forEach((b) => b.setAttribute('aria-expanded', 'true'));
			document.querySelectorAll('details').forEach((d) => { d.open = true; });
			document.querySelectorAll('.ds-tabpanel[hidden]').forEach((p) => { p.hidden = false; });
			for (const el of document.querySelectorAll('button, select, textarea, summary, input:not([type="hidden"]), a.ds-nav-link, a.ds-btn')) {
				const target = el.closest('label.ds-check') ?? el;
				if (!target.checkVisibility({ visibilityProperty: true }) || target.closest('.ds-visually-hidden')) continue;
				const [w, h] = size(target);
				if (!w || !h) continue;
				total++;
				if (w < 44 || h < 44) { const name = `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`; small.set(name, `${w}×${h}`); }
			}
			return { coarse: matchMedia('(pointer: coarse)').matches, total, small: [...small], over: document.documentElement.scrollWidth - innerWidth };
		});
		total += r.total;
		if (!r.coarse) add('touch: the browser does not report (pointer: coarse), so nothing was checked', path);
		for (const [name, s] of r.small) add(`touch: ${name} is ${s}, smaller than 44 × 44`, `${path} @${width}`);
		if (r.over > 1) add('touch: page scrolls sideways (WCAG 1.4.10)', `${path} @${width} +${r.over}px`);
	}
	await context.close();

	const mouse = await browser.newContext({ viewport: { width: 1280, height: 900 } });
	const desk = await mouse.newPage();
	await desk.goto(origin + '/templates/starter.html', { waitUntil: 'load' });
	const height = await desk.evaluate(() => document.querySelector('.ds-page-head .ds-btn').getBoundingClientRect().height);
	if (height !== 32) add(`mouse: a button is ${height}px high, not 32`, '/templates/starter.html @1280');
	await mouse.close();
	return total;
}
