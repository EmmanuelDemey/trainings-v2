import { defineConfig } from '@emmanueldemey/training-kit';

export default defineConfig({
  title: 'Eco-design for developers',
  slug: 'eco-design-dev',
  author: 'Emmanuel Demey',

  slides: 'slides',
  workshops: 'workshops',
  solutions: 'solutions',

  playground: {
    template: 'node',
    openFile: ['README.md'],
    extraFiles: {
      '.stackblitzrc': `${JSON.stringify({ installDependencies: true, startCommand: 'npm test' }, null, 2)}\n`,
    },
    limits:
      'The specs run online (`npm test`). Measuring the app — devtools, the GreenIT-Analysis extension, Lighthouse, `scripts/measure-url.mjs` — needs a local clone: the online editor leaves the photos out, so its weights are wrong.',
  },

  deck: {
    theme: 'seriph',
    headmatter: {
      background: 'https://source.unsplash.com/collection/94734566/1920x1080',
      class: 'text-center',
      highlighter: 'shiki',
      lineNumbers: true,
      info: '## Eco-design for developers\nRGESN eco-design for developers and architects — 3 days: measure, front-end, back-end, mobile, CI, compliance.\n',
      drawings: { persist: false },
      transition: 'slide-left',
      css: 'unocss',
    },
  },
});
