// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// `astro dev` does not open index.html for a folder in public/, so /showcase/ is a 404 there. The built site opens it. Dev only.
const showcaseIndex = {
	name: 'calma-showcase-index',
	configureServer(server) {
		server.middlewares.use((req, res, next) => {
			if (!/^\/showcase\/?(\?|$)/.test(req.url ?? '')) return next();
			res.writeHead(302, { Location: '/showcase/index.html' }).end();
		});
	},
};

export default defineConfig({
	// Calma's own port: 4321 is the Astro default and clashes with other local servers.
	server: { port: 4325 },
	vite: { plugins: [showcaseIndex] },
	integrations: [
		starlight({
			title: 'Calma',
			description: 'Calma – Marc Vidal Moreno’s design system: warm tokens, calm components, one linkable CSS file.',
			customCss: ['./src/styles/layer-order.css', './src/styles/generated/design-system.css', './src/styles/site.css'],
			tableOfContents: false,
			// Code blocks wrap instead of scrolling sideways: a scrolling <pre> cannot be reached by keyboard (axe
			// scrollable-region-focusable) and long lines are easier to read at 375px.
			expressiveCode: { defaultProps: { wrap: true } },
			sidebar: [
				{ label: 'Overview', link: '/' },
				{ label: 'Token inventory', link: '/inventory/' },
				{ label: 'Decision rounds', items: [{ autogenerate: { directory: 'rounds' } }] },
				{ label: 'Foundations', items: [{ autogenerate: { directory: 'foundations' } }] },
				{ label: 'Components', items: [{ autogenerate: { directory: 'components' } }] },
				{ label: 'Showcase', link: '/showcase/' },
			],
		}),
	],
});
