import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// Preview only. The address, the licence and the host are the owner's to
// decide (design Q1 to Q3); nothing here publishes.
const config: Config = {
  title: 'sindri',
  tagline: 'A message comes in, a pull request comes out',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  // TODO(owner): the address is docs.tokdio.com once publishing is decided.
  url: 'https://docs.tokdio.com',
  baseUrl: '/',

  onBrokenLinks: 'throw',
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          // TODO(owner): set editUrl when the repository's home is chosen
          // (design Q5). Without it there is no "edit this page" link.
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        docsRouteBasePath: '/',
        indexBlog: false,
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'sindri',
      logo: {
        alt: 'sindri',
        src: 'img/logo.svg',
      },
      items: [
        {to: '/quickstart', label: 'Quickstart', position: 'left'},
        {
          type: 'docSidebar',
          sidebarId: 'docs',
          position: 'left',
          label: 'Docs',
        },
        {to: '/reference/commands', label: 'Reference', position: 'left'},
        {to: '/roadmap', label: 'Roadmap', position: 'left'},
        {to: '/changelog', label: 'Changelog', position: 'left'},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Learn',
          items: [
            {label: 'What is sindri', to: '/'},
            {label: 'Quickstart', to: '/quickstart'},
            {label: 'Concepts', to: '/concepts/vocabulary'},
          ],
        },
        {
          title: 'Look up',
          items: [
            {label: 'Commands', to: '/reference/commands'},
            {label: 'Roadmap', to: '/roadmap'},
          ],
        },
      ],
      // TODO(licence): no licence is stated until the owner decides (Q3).
      copyright: 'Preview build. Licence to be decided.',
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'toml', 'json'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
