/* Calma charts: draws a chart at the width its box really has, so chart text keeps its size on every screen.
   The only script Calma's charts need. A classic script, not a module: it also works on a page opened with a double-click.

   <div class="ds-chart" id="tasks"></div>
   calmaChart('#tasks', function (width, text) { return '<svg viewBox="0 0 ' + width + ' 200" role="img" aria-label="…">…</svg>'; });

   draw(width, text) returns the SVG as a string. width = the box in px, and the viewBox must use it, so 1 unit = 1px.
   text = the size of ds-chart-text in px: build row heights and margins from it, so larger browser text still fits.
   The string goes in as HTML: escape any name that comes from users. */
(function () {
	'use strict';
	var charts = new Map(); // element → { draw, width }

	function render(el, width) {
		var chart = charts.get(el);
		chart.width = width;
		el.innerHTML = chart.draw(width, chart.text);
	}
	function measure(el) {
		var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
		var xs = getComputedStyle(el).getPropertyValue('--ds-text-xs').trim();
		return /rem$/.test(xs) ? parseFloat(xs) * rem : parseFloat(xs) || 12;
	}
	// A box in a hidden tab has no width yet: it is drawn when it shows.
	var observer = new ResizeObserver(function (entries) {
		entries.forEach(function (entry) {
			var chart = charts.get(entry.target);
			var width = Math.round(entry.contentRect.width);
			var text = measure(entry.target);
			if (!width || (width === chart.width && text === chart.text)) return;
			chart.text = text;
			render(entry.target, width);
		});
	});

	// Paper: draw every chart at full size (40rem), also those in hidden tabs, then go back to the screen width.
	window.addEventListener('beforeprint', function () {
		charts.forEach(function (chart, el) {
			chart.text = measure(el);
			chart.screen = chart.width;
			render(el, 40 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16));
		});
	});
	window.addEventListener('afterprint', function () {
		charts.forEach(function (chart, el) {
			if (chart.screen) render(el, chart.screen);
			else { chart.width = 0; el.innerHTML = ''; }
		});
	});

	window.calmaChart = function (target, draw) {
		var el = typeof target === 'string' ? document.querySelector(target) : target;
		if (!el) return;
		charts.set(el, { draw: draw, width: 0, text: 0 });
		observer.unobserve(el);
		observer.observe(el);
	};
})();
