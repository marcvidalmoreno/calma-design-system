// Calma showcase – the four charts. calma-charts.js calls each function with the real width (px) and the chart text
// size (px), and calls it again when the width changes. All sizes below are multiples of the text size `t`.
// The same numbers sit in the table under each chart: change both.
(function () {
	'use strict';
	if (!window.calmaChart) return;
	function svg(w, h, label, body) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + label + '">' + body + '</svg>'; }
	function text(x, y, s, anchor) { return '<text class="ds-chart-text" x="' + x + '" y="' + y + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + s + '</text>'; }
	function mark(cls, x, y, w, h, r) { return '<rect class="' + cls + '" fill="currentColor" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) + '"/>'; }
	function line(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }

	// Study: one bar per task, the name above it and the value after it.
	var tasks = [['Find a product', 92], ['Add to basket', 83], ['Choose delivery', 75], ['Pay as a guest', 67], ['Apply a promo code', 42]];
	calmaChart('#tasks-chart', function (w, t) {
		var row = 3 * t, end = tasks.length * row, k = (w - 3 * t) / 100;
		return svg(w, end + 1.6 * t, 'Task completion: ' + tasks.map(function (d) { return d[0] + ' ' + d[1] + '%'; }).join(', ') + '.',
			[25, 50, 75, 100].map(function (v) { return line('ds-chart-grid', 'M' + v * k + ' 0V' + end); }).join('') +
			tasks.map(function (d, i) {
				var y = i * row;
				return text(0, y + t, d[0]) + mark('ds-series-1', 0, y + 1.5 * t, d[1] * k, t, 2) + text(d[1] * k + 0.5 * t, y + 2.35 * t, d[1] + '%');
			}).join('') +
			line('ds-chart-axis', 'M0 0V' + end + 'H' + 100 * k) +
			text(0, end + 1.4 * t, '0%') + text(50 * k, end + 1.4 * t, '50%', 'middle') + text(100 * k, end + 1.4 * t, '100%', 'end'));
	});

	// Study: agreement, centred on the middle of "Neither".
	var steps = ['ds-div-1', 'ds-div-2', 'ds-div-4', 'ds-div-6', 'ds-div-7'];
	var agree = [['Checkout felt quick', [5, 10, 15, 40, 30]], ['I trusted the payment page', [3, 7, 20, 45, 25]], ['The promo code field was easy to find', [25, 35, 15, 15, 10]], ['I would buy as a guest again', [8, 12, 20, 35, 25]]];
	calmaChart('#likert-chart', function (w, t) {
		function left(v) { return v[0] + v[1] + v[2] / 2; }
		var most = Math.max.apply(null, agree.map(function (d) { return left(d[1]); }));
		var right = Math.max.apply(null, agree.map(function (d) { return 100 - left(d[1]); }));
		var k = w / (most + right), mid = most * k, row = 3.3 * t;
		return svg(w, agree.length * row, 'Agreement with four statements. Checkout felt quick: 70% agree. I trusted the payment page: 70% agree. The promo code field was easy to find: 60% disagree. I would buy as a guest again: 60% agree.',
			agree.map(function (d, i) {
				var x = mid - left(d[1]) * k, y = i * row + 1.5 * t;
				return text(0, y - 0.5 * t, d[0]) + line('ds-chart-axis', 'M' + mid + ' ' + (y - 2) + 'V' + (y + 1.2 * t + 2)) +
					d[1].map(function (v, n) { var r = mark(steps[n], x, y, v * k, 1.2 * t); x += v * k; return r; }).join('');
			}).join(''));
	});

	// Reports: answers per month, stacked by source, in thousands.
	var sources = ['ds-series-1', 'ds-series-2', 'ds-series-3', 'ds-series-4', 'ds-series-5', 'ds-series-6', 'ds-series-other'];
	var months = [['January', [140, 90, 60, 40, 30, 20, 20], 400], ['February', [170, 120, 80, 50, 45, 30, 25], 520], ['March', [190, 150, 90, 60, 50, 35, 35], 610]];
	calmaChart('#sources-chart', function (w, t) {
		var k = (w - 3.2 * t) / 610, row = 3.6 * t, end = months.length * row;
		return svg(w, end + 1.6 * t, 'Answers per month by source. January 400 thousand, February 520 thousand, March 610 thousand. The customer panel is the largest source each month; the in-app intercept grew from 90 to 150 thousand.',
			[200, 400, 600].map(function (v) { return line('ds-chart-grid', 'M' + v * k + ' 0V' + end) + text(v * k, end + 1.4 * t, v + 'k', 'middle'); }).join('') + text(0, end + 1.4 * t, '0') +
			months.map(function (d, i) {
				var x = 0, y = i * row + 1.5 * t;
				return text(0, y - 0.5 * t, d[0]) + '<g style="stroke: var(--ds-color-surface); stroke-width: 1px">' +
					d[1].map(function (v, n) { var r = mark(sources[n], x, y, v * k, 1.3 * t); x += v * k; return r; }).join('') + '</g>' +
					text(x + 0.5 * t, y + t, d[2] + 'k');
			}).join('') +
			line('ds-chart-axis', 'M0 0V' + end + 'H' + 610 * k));
	});

	// Reports: answers per weekday and 3-hour block. A narrow chart names only the start hour.
	var from = [0, 15, 25, 35, 50];
	var hours = ['06–09', '09–12', '12–15', '15–18', '18–21', '21–24'];
	var days = [['Mon', [12, 30, 41, 28, 55, 20]], ['Tue', [10, 28, 39, 30, 58, 22]], ['Wed', [11, 27, 44, 29, 61, 25]], ['Thu', [9, 25, 40, 31, 63, 27]], ['Fri', [8, 20, 35, 26, 40, 18]], ['Sat', [4, 15, 22, 24, 30, 26]], ['Sun', [5, 14, 20, 27, 49, 31]]];
	calmaChart('#when-chart', function (w, t) {
		var x0 = 2.6 * t, y0 = 1.6 * t, gap = 3, cell = (w - x0) / 6, h = 1.9 * t;
		return svg(w, y0 + days.length * (h + gap), 'Answers by weekday and time of day in March. The busiest block is 18 to 21 h on weekdays, up to 63 thousand on Thursday; the quietest is early Saturday morning, 4 thousand.',
			hours.map(function (s, i) { return text(x0 + (i + 0.5) * cell, t, cell < 3.6 * t ? s.slice(0, 2) + ' h' : s, 'middle'); }).join('') +
			days.map(function (d, i) {
				var y = y0 + i * (h + gap);
				return text(0, y + 1.3 * t, d[0]) + d[1].map(function (v, n) {
					return mark('ds-seq-' + from.filter(function (f) { return v >= f; }).length, x0 + n * cell, y, cell - gap, h, 2);
				}).join('');
			}).join(''));
	});
})();
