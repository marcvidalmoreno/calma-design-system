// OKLCH → sRGB hex, plus WCAG 2.x contrast. No dependencies.
// Ramps are generated in OKLCH because equal lightness steps there look like equal steps to the eye.

const clamp01 = (x) => Math.min(1, Math.max(0, x));

export function oklchToHex(L, C, hDeg) {
	const h = (hDeg * Math.PI) / 180;
	const a = C * Math.cos(h);
	const b = C * Math.sin(h);
	const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
	const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
	const s_ = L - 0.0894841775 * a - 1.291485548 * b;
	const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
	const lin = [
		4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
	];
	const gamma = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
	return (
		'#' +
		lin
			.map((x) => Math.round(clamp01(gamma(clamp01(x))) * 255).toString(16).padStart(2, '0'))
			.join('')
	);
}

export function hexToRgb(hex) {
	let h = hex.replace('#', '');
	if (h.length === 3) h = [...h].map((c) => c + c).join('');
	return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function luminance(hex) {
	const [r, g, b] = hexToRgb(hex).map((v) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

// Full-strength colour blindness (Machado, Oliveira and Fernandes 2009), on linear RGB.
const VISION = {
	normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
	'red-blind': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
	'green-blind': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
};
export const VISIONS = Object.keys(VISION);

function oklab(hex, vision) {
	const rgb = hexToRgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
	const [r, g, b] = VISION[vision].map((m) => clamp01(m[0] * rgb[0] + m[1] * rgb[1] + m[2] * rgb[2]));
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
	const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
	const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
}

/** How far apart two colours look: ΔE in OKLab × 100. 0 is the same colour. */
export function difference(a, b, vision = 'normal') {
	const [x, y] = [oklab(a, vision), oklab(b, vision)];
	return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** 11-step ramp, 50 (lightest) … 950 (darkest). Chroma tapers at the ends so tints stay clean. */
export const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const LIGHTNESS = [0.975, 0.945, 0.89, 0.81, 0.71, 0.6, 0.51, 0.43, 0.35, 0.27, 0.21];
// Tints and shades carry less chroma than the middle; otherwise light tints clip to neon.
const CHROMA_SHAPE = [0.12, 0.22, 0.4, 0.62, 0.85, 1, 1, 0.92, 0.75, 0.55, 0.4];

export function ramp(hue, peakChroma, { taper = true } = {}) {
	const out = {};
	STEPS.forEach((step, i) => {
		const c = taper ? peakChroma * CHROMA_SHAPE[i] : peakChroma;
		out[step] = oklchToHex(LIGHTNESS[i], Math.max(0, c), hue);
	});
	return out;
}
