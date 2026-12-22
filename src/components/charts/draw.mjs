// The two demo charts of the Charts round, drawn for a given width in px. Used at build time and by the redraw script.
export const tasks = [['Find a product', 92], ['Add to basket', 83], ['Choose delivery', 75], ['Pay as a guest', 67], ['Apply a promo code', 42]];
export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const sessions = [18, 22, 21, 30, 34, 41, 38, 29, 47, 55, 61, 68];
export const yMax = 75;
export const yTicks = [0, 25, 50, 75];
export const labels = {
	bars: 'Task completion: ' + tasks.map(([n, v]) => `${n} ${v}%`).join(', ') + '.',
	line: `Completed sessions per month, from ${sessions[0]} in January to ${sessions[11]} in December, with a dip in August.`,
};

const svg = (w, h, name, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}">${body}</svg>`;

function bars(w) {
	const scale = (w - 60) / 100;
	const rows = tasks.map(([n, v], i) => `<text class="ds-chart-text" x="0" y="${12 + i * 36}">${n}</text>` +
		`<rect class="ds-series-1" fill="currentColor" x="0" y="${18 + i * 36}" width="${v * scale}" height="12" rx="2"/>` +
		`<text class="ds-chart-text" x="${v * scale + 6}" y="${28 + i * 36}">${v}%</text>`).join('');
	return svg(w, tasks.length * 36, labels.bars, rows);
}

function line(w) {
	const h = 224, x0 = 36, x1 = w - 32, y0 = 200, y1 = 8;
	const x = (i) => x0 + (i / 11) * (x1 - x0);
	const y = (v) => y0 - (v / yMax) * (y0 - y1);
	const every = (x1 - x0) / 11 >= 30 ? 1 : 3;
	return svg(w, h, labels.line,
		yTicks.map((t) => `<path class="${t ? 'ds-chart-grid' : 'ds-chart-axis'}" d="M${x0} ${y(t)}H${x1}"/><text class="ds-chart-text" x="${x0 - 8}" y="${y(t) + 4}" text-anchor="end">${t}</text>`).join('') +
		months.map((m, i) => (i % every ? '' : `<text class="ds-chart-text" x="${x(i)}" y="${y0 + 18}" text-anchor="middle">${m}</text>`)).join('') +
		`<path class="ds-series-1" d="M${sessions.map((v, i) => `${x(i)} ${y(v)}`).join('L')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>` +
		`<text class="ds-chart-text" x="${x1 + 8}" y="${y(sessions[11]) + 4}">${sessions[11]}</text>`);
}
export const draw = { bars, line };
