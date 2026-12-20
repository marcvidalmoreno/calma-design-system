// The small script Calma components need (the same code is in templates/starter.html and CLAUDE-USAGE.md).
// 1. Menu button: toggles aria-expanded; the CSS shows the folded nav when it is "true". Esc closes it.
// 2. Tabs (ARIA tabs pattern): click or arrow keys / Home / End select a tab; only the selected tab is in the Tab order.
//    A panel that holds something focusable leaves the Tab order itself, so there is no extra empty stop.
export function calmaBehaviour(root: ParentNode = document) {
	root.querySelectorAll<HTMLButtonElement>('.ds-header-menu').forEach((btn) => {
		btn.addEventListener('click', () => btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true')));
		(btn.closest('.ds-header') ?? btn.parentElement)?.addEventListener('keydown', (e) => {
			if ((e as KeyboardEvent).key !== 'Escape' || btn.getAttribute('aria-expanded') !== 'true') return;
			btn.setAttribute('aria-expanded', 'false');
			btn.focus();
		});
	});
	const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
	root.querySelectorAll<HTMLElement>('.ds-tabpanel').forEach((panel) => {
		if (panel.querySelector(focusable)) panel.removeAttribute('tabindex');
	});
	root.querySelectorAll<HTMLElement>('.ds-tablist').forEach((list) => {
		const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])')];
		const panelOf = (t: Element) => document.getElementById(t.getAttribute('aria-controls') ?? '');
		const select = (tab: HTMLButtonElement) => {
			const hasPanel = !!panelOf(tab);
			for (const t of tabs) {
				const on = t === tab;
				t.setAttribute('aria-selected', String(on));
				t.tabIndex = on ? 0 : -1;
				const p = panelOf(t);
				if (p && hasPanel) p.hidden = !on;
			}
			tab.focus();
		};
		list.addEventListener('click', (e) => {
			const tab = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]');
			if (tab && tabs.includes(tab)) select(tab);
		});
		list.addEventListener('keydown', (e) => {
			const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
			if (i < 0) return;
			const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
			if (next === undefined) return;
			e.preventDefault();
			select(tabs[(next + tabs.length) % tabs.length]);
		});
	});
}
