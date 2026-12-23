import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'sindri',
  tagline: 'A message comes in, a pull request comes out',
  favicon: 'img/favicon.svg',
  headTags: [
    {tagName: 'link', attributes: {rel: 'icon', href: '/favicon.ico', sizes: '48x48'}},
    {tagName: 'link', attributes: {rel: 'apple-touch-icon', href: '/img/apple-touch-icon.png'}},
  ],

  future: {
    v4: true,
  },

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
          id: 'sindri',
          routeBasePath: 'sindri',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/tokdio/docs/edit/main/',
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
        docsRouteBasePath: 'sindri',
        docsPluginIdForPreferredVersion: 'sindri',
        indexBlog: false,
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'docs',
      logo: {
        alt: 'Tokdio',
        src: 'img/tokdio-lockup-white.svg',
        width: 117,
        height: 41,
      },
      items: [
        {to: '/sindri/why', label: 'Why sindri', position: 'left'},
        {to: '/sindri/blueprints', label: 'Blueprints', position: 'left'},
        {to: '/sindri/agents', label: 'Agent scripts', position: 'left'},
        {to: '/sindri/quickstart', label: 'Quickstart', position: 'left'},
        {
          type: 'docSidebar',
          sidebarId: 'docs',
          docsPluginId: 'sindri',
          position: 'left',
          label: 'Docs',
        },
        {to: '/sindri/reference/commands', label: 'Reference', position: 'left'},
        {href: 'https://tokdio.com/sindri/', label: 'Get early access', position: 'right'},
      ],
    },
    footer: {
      style: 'dark',
      logo: {
        alt: 'Tokdio home',
        src: 'img/tokdio-lockup-white.svg',
        href: 'https://tokdio.com/',
        width: 160,
        height: 56,
      },
      links: [
        {
          title: 'Decide',
          items: [
            {label: 'Why sindri', to: '/sindri/why'},
            {label: 'Results', to: '/sindri/why/results'},
            {label: 'Security model', to: '/sindri/operate/security-model'},
          ],
        },
        {
          title: 'Start',
          items: [
            {label: 'Agent scripts', to: '/sindri/agents'},
            {label: 'Quickstart', to: '/sindri/quickstart'},
            {label: 'Blueprints', to: '/sindri/blueprints'},
          ],
        },
        {
          title: 'Look up',
          items: [
            {label: 'Commands', to: '/sindri/reference/commands'},
            {label: 'Roadmap', to: '/sindri/roadmap'},
            {label: 'Changelog', to: '/sindri/changelog'},
            {label: 'llms.txt', href: 'https://docs.tokdio.com/llms.txt'},
          ],
        },
        {
          title: 'Tokdio',
          items: [
            {label: 'Tokdio home', href: 'https://tokdio.com/'},
            {label: 'Early access to sindri', href: 'https://tokdio.com/sindri/'},
            {label: 'How sindri works', href: 'https://tokdio.com/blog/how-sindri-works/'},
            {label: 'Blog', href: 'https://tokdio.com/blog/'},
            {label: 'mission@tokdio.com', href: 'mailto:mission@tokdio.com'},
          ],
        },
      ],
      copyright: `Humans set direction. Crews keep it moving.<br />Copyright © ${new Date().getFullYear()} tokdio.com. All rights reserved. sindri itself is licensed under PolyForm Shield 1.0.0.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'toml', 'json'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
