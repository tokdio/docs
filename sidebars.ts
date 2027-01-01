import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docs: [
    'index',
    {
      type: 'category',
      label: 'Why sindri',
      link: {type: 'doc', id: 'why/index'},
      items: [
        'why/who-it-fits',
        'why/product-owners',
        'why/engineering-teams',
        'why/results',
        'why/questions-to-ask',
      ],
    },
    'quickstart',
    'agents/index',
    {
      type: 'category',
      label: 'Blueprints',
      link: {type: 'doc', id: 'blueprints/index'},
      items: [
        'blueprints/direct-fix',
        'blueprints/urgent-bug',
        'blueprints/researched-fix',
        'blueprints/write-your-own',
        'blueprints/catalogue',
      ],
    },
    {
      type: 'category',
      label: 'Set up',
      link: {type: 'doc', id: 'setup/index'},
      items: [
        'setup/controller-and-hosts',
        'setup/git-providers',
        'setup/identity',
        'setup/people-and-levels',
        'setup/choose-a-model',
        'setup/doctor',
      ],
    },
    {
      type: 'category',
      label: 'Use',
      link: {type: 'doc', id: 'use/index'},
      items: [
        'use/give-it-work',
        'use/read-a-record',
        'use/hand-off',
        'use/instruct',
        'use/stop-or-take-over',
        'use/roadmap',
        'use/red-base',
        'use/fleet',
      ],
    },
    {
      type: 'category',
      label: 'Concepts',
      items: [
        'concepts/vocabulary',
        'concepts/rules',
        'concepts/autonomy-levels',
        'concepts/record-and-judge',
        'concepts/needs-a-human',
        'concepts/what-leaves-your-machines',
      ],
    },
    {
      type: 'category',
      label: 'Operate',
      items: [
        'operate/updates-and-releases',
        'operate/outages',
        'operate/tokens',
        'operate/security-model',
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      link: {type: 'doc', id: 'reference/index'},
      items: [
        'reference/commands',
        'reference/estate-toml',
        'reference/policy-files',
        'reference/environment',
        'reference/record-events',
        'reference/forge-support',
      ],
    },
    'roadmap',
    'changelog',
  ],
};

export default sidebars;
