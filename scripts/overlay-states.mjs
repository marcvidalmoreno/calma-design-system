// The floating parts (dialog, toast, row menu, tooltip) are closed when a page loads, so the page run of a11y.mjs never sees
// them. This opens each one on its docs page and checks how it behaves; a11y.mjs passes `scan` to run axe on the open state.
// Uses only goto, evaluate, keyboard.press and mouse.move/click of the Playwright page, so another browser driver can stand in.
export async function checkOverlays(page, origin, add, scan = async () => {}) {
	const pause = (ms) => new Promise((r) => setTimeout(r, ms));
	const expect = async (what, fn, arg) => {
		for (let i = 0; i < 30; i++) { if (await page.evaluate(fn, arg)) return; await pause(50); }
		add(`overlay: ${what}`);
	};
	const centre = (selector) => page.evaluate(async (s) => {
		const el = document.querySelector(s);
		el.scrollIntoView({ block: 'center', behavior: 'instant' });
		// An anchored menu follows a scroll one frame later: measure after that.
		await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
		const r = el.getBoundingClientRect();
		return [r.left + r.width / 2, r.top + r.height / 2];
	}, selector);
	const click = async (selector) => { const [x, y] = await centre(selector); await page.mouse.move(x, y); await page.mouse.click(x, y); };
	const key = (k) => page.keyboard.press(k);
	const inView = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; };
	const open = async (name) => {
		await page.goto(`${origin}/components/${name}/`, { waitUntil: 'load' });
		await expect(`${name}: script did not start`, () => typeof window.calmaToast === 'function' && !!document.querySelector('.ds-toasts:popover-open'));
	};

	// Dialog
	await open('dialog');
	await page.evaluate(() => { window.confirmed = 0; document.addEventListener('ds-confirm', () => window.confirmed++); });
	const opener = '[data-ds-dialog="dialog-demo"]';
	await click(opener);
	await expect('dialog does not open on the safe button', () => document.querySelector('#dialog-demo:modal') && document.activeElement.value === 'cancel');
	await expect('dialog is not inside the window', inView, '#dialog-demo');
	await expect('phone sheet: the safe button is not lowest, or the sheet is not at the bottom', () => {
		if (innerWidth > 480) return true;
		const [safe, risky] = [...document.querySelectorAll('.ds-dialog-actions .ds-btn')].map((b) => b.getBoundingClientRect());
		return safe.top >= risky.bottom && safe.height >= 44 && Math.abs(document.querySelector('#dialog-demo').getBoundingClientRect().bottom - innerHeight) <= 1;
	});
	await scan('dialog open');
	await key('Escape');
	await expect('Esc does not close the dialog and return focus', (s) => !document.querySelector('#dialog-demo').open && document.activeElement === document.querySelector(s), opener);
	await click(opener);
	await click('#dialog-demo [value="confirm"]');
	await expect('confirm does not fire ds-confirm once', () => window.confirmed === 1);
	await expect('no toast after confirm', () => document.querySelectorAll('.ds-toasts .ds-toast').length === 1);
	await page.evaluate(() => { const d = document.querySelector('#dialog-demo'); d.showModal(); d.close(); }); // a page may do this itself
	await pause(200);
	await expect('closing without an answer, after an earlier confirm, counts as confirm', () => window.confirmed === 1);

	await page.evaluate(() => { document.querySelector('[data-ds-dialog="dialog-demo"]').click(); window.calmaToast('Late news'); });
	await expect('a toast shows over an open dialog, where its buttons are dead', () => !/Late news/.test(document.querySelector('.ds-toasts').textContent));
	await key('Escape');
	await expect('a toast that waited for the dialog does not show after it', () => /Late news/.test(document.querySelector('.ds-toasts').textContent));

	// Toast
	await open('toast');
	await click('#toast-demo-archive');
	await click('#toast-demo-invite');
	await expect('two toasts do not stack inside the window', () => { const t = [...document.querySelectorAll('.ds-toasts .ds-toast')].map((e) => e.getBoundingClientRect()); return t.length === 2 && t[0].bottom < t[1].top && t[1].bottom <= innerHeight && t[0].left >= 0 && t[0].right <= innerWidth; });
	await expect('toast takes focus', () => !document.activeElement.closest('.ds-toast'));
	await scan('two toasts open');
	await page.evaluate(() => document.querySelector('.ds-toasts .ds-toast button').focus());
	await key('Enter');
	await expect('Undo does not undo, close its toast and move focus to the next', () => document.querySelector('#toast-demo-state').textContent.startsWith('Running') && document.querySelectorAll('.ds-toasts .ds-toast').length === 1 && document.activeElement.closest('.ds-toast'));
	await key('Escape');
	await expect('Esc on the last toast does not close it and return focus', () => !document.querySelector('.ds-toasts .ds-toast') && document.activeElement.id === 'toast-demo-invite');

	// Row menu
	await open('menu');
	const row = 'tbody tr:nth-child(2) [popovertarget]';
	await click(row);
	await page.mouse.move(2, 2); // off the row: hover has the same tint
	await pause(200);
	await expect('menu does not open with the row name, tint and focus on the first item', (s) => {
		const m = document.querySelector('#menu-demo'), b = document.querySelector(s);
		return m.matches(':popover-open') && m.querySelector('.ds-menu-title').textContent === 'Jordi Roca' && b.getAttribute('aria-expanded') === 'true'
			&& document.activeElement === m.querySelector('[role="menuitem"]') && getComputedStyle(b.closest('tr')).backgroundColor !== getComputedStyle(b.closest('tr').nextElementSibling).backgroundColor;
	}, row);
	await expect('menu is not under its button, inside the window', (s) => {
		const m = document.querySelector('#menu-demo').getBoundingClientRect(), b = document.querySelector(s).getBoundingClientRect();
		return Math.abs(m.right - b.right) <= 1 && m.top >= b.bottom && m.top - b.bottom <= 8 && m.left >= 0 && m.bottom <= innerHeight;
	}, row);
	await scan('menu open');
	await key('ArrowUp');
	await expect('ArrowUp does not wrap to the last item', () => document.activeElement.textContent.trim() === 'Remove from study');
	await key('s');
	await expect('first letter does not move', () => document.activeElement.textContent.trim() === 'Send a message');
	await key('Escape');
	await expect('Esc does not close the menu and return focus', (s) => !document.querySelector('#menu-demo').matches(':popover-open') && document.activeElement === document.querySelector(s) && document.activeElement.getAttribute('aria-expanded') === 'false', row);
	await key('ArrowDown');
	await expect('ArrowDown does not open the menu', () => document.querySelector('#menu-demo').matches(':popover-open') && document.activeElement.matches('[role="menuitem"]'));
	await key('End');
	await key('Enter');
	await expect('a pick does not close the menu and say what happened', (s) => !document.querySelector('#menu-demo').matches(':popover-open') && document.activeElement === document.querySelector(s) && /Removed from study/.test(document.querySelector('.ds-toasts').textContent) && /Jordi Roca/.test(document.querySelector('.ds-toasts').textContent), row);

	// Another row's button while a menu is open: one click moves the menu there.
	const other = 'tbody tr:nth-child(1) [popovertarget]';
	await click(row);
	await expect('menu does not open again', () => document.querySelector('#menu-demo').matches(':popover-open'));
	await click(other);
	await pause(200);
	await expect('clicking another row does not move the menu to it', (q) => document.querySelector('#menu-demo').matches(':popover-open') && document.querySelector('.ds-menu-title').textContent === 'Marta Puig'
		&& document.querySelector(q[0]).getAttribute('aria-expanded') === 'true' && document.querySelector(q[1]).getAttribute('aria-expanded') === 'false', [other, row]);
	await key('Escape');
	// A page whose rows are clickable stops the click from bubbling; and an item that does not apply is disabled.
	await page.evaluate((q) => {
		document.querySelector(q).addEventListener('click', (e) => e.stopPropagation());
		document.querySelector('#menu-demo [role="menuitem"]').disabled = true;
	}, row);
	await click(row);
	await expect('a row button that stops its click gives the wrong row', () => document.querySelector('.ds-menu-title').textContent === 'Jordi Roca');
	await expect('focus does not skip a disabled first item', () => document.activeElement.textContent.trim() === 'Reschedule a session');
	await key('Escape');
	// An item that opens a dialog must not count as picked before the answer.
	await page.evaluate(() => {
		window.picked = 0; window.answered = '';
		document.addEventListener('ds-pick', () => window.picked++);
		document.addEventListener('ds-confirm', (e) => { window.answered = e.detail.opener.dataset.dsRow; });
		document.body.insertAdjacentHTML('beforeend', '<dialog class="ds-dialog" id="ask"><form method="dialog"><h2 class="ds-dialog-title">Delete?</h2><div class="ds-dialog-body"><p class="ds-dialog-item"><strong>–</strong></p></div><div class="ds-dialog-actions"><button class="ds-btn ds-btn--secondary" value="cancel" autofocus>Keep</button><button class="ds-btn ds-btn--danger" value="confirm">Delete</button></div></form></dialog>');
		document.querySelector('#menu-demo .ds-menu-item--danger').setAttribute('data-ds-dialog', 'ask');
	});
	await click(other);
	await click('#menu-demo .ds-menu-item--danger');
	await expect('an item with a dialog does not open it with the row name, or counts as picked', () => document.querySelector('#ask:modal') && document.querySelector('#ask strong').textContent === 'Marta Puig' && window.picked === 0);
	await click('#ask [value="confirm"]');
	await expect('confirming from a menu does not name the row and return focus to it', (q) => window.answered === 'Marta Puig' && document.activeElement === document.querySelector(q), other);
	// A page that draws itself again loses the message region: the next message brings it back.
	await page.evaluate(() => { document.querySelectorAll('.ds-toasts').forEach((e) => e.remove()); window.calmaToast('After a redraw'); });
	await expect('no toast after the page was redrawn', () => /After a redraw/.test(document.querySelector('.ds-toasts:popover-open')?.textContent));

	// Tooltip
	await open('tooltip');
	const tip = '[data-ds-tip]';
	const [x, y] = await centre(tip);
	await page.mouse.move(x, y);
	await expect('tooltip does not show on hover, by its button', (s) => {
		const t = document.querySelector('.ds-tooltip'), b = document.querySelector(s).getBoundingClientRect();
		if (!t || !t.matches(':popover-open') || t.textContent !== 'Copy linkAnyone in your team can open it.') return false;
		const r = t.getBoundingClientRect();
		return r.left >= 0 && r.right <= innerWidth && (Math.abs(r.top - b.bottom - 8) <= 1 || Math.abs(b.top - r.bottom - 8) <= 1);
	}, tip);
	await scan('tooltip open');
	const [tx, ty] = await page.evaluate(() => { const r = document.querySelector('.ds-tooltip').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
	await page.mouse.move(tx, ty);
	await pause(300);
	await expect('tooltip closes when the pointer moves onto it', () => document.querySelector('.ds-tooltip').matches(':popover-open'));
	await key('Escape');
	await expect('Esc does not hide the tooltip', () => !document.querySelector('.ds-tooltip').matches(':popover-open'));
	await page.mouse.move(2, 2);
	await page.evaluate((s) => document.querySelectorAll(s)[1].focus(), tip);
	await key('Tab');
	await expect('tooltip does not show on keyboard focus, or shows an empty second line', () => document.querySelector('.ds-tooltip').matches(':popover-open') && document.querySelector('.ds-tooltip').innerHTML === '<strong>Print</strong>');
}
