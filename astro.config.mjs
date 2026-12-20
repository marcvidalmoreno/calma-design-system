// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
	integrations: [
		starlight({
			title: 'Calma',
			description: 'Calma – Marc Vidal Moreno’s design system: warm tokens, calm components, one linkable CSS file.',
			customCss: ['./src/styles/layer-order.css', './src/styles/generated/design-system.css', './src/styles/site.css'],
			tableOfContents: false,
			sidebar: [
				{ label: 'Overview', link: '/' },
				{ label: 'Token inventory', link: '/inventory/' },
				{ label: 'Decision rounds', items: [{ autogenerate: { directory: 'rounds' } }] },
				{ label: 'Foundations', items: [{ autogenerate: { directory: 'foundations' } }] },
				{ label: 'Components', items: [{ autogenerate: { directory: 'components' } }] },
			],
		}),
	],
});
