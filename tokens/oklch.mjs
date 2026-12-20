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
