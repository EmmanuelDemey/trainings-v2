// The one file training-kit reads: https://www.npmjs.com/package/@emmanueldemey/training-kit
import { defineConfig } from '@emmanueldemey/training-kit';

export default defineConfig({
  title: 'Angular',
  // Prefixes the downloads: angular-slides.pdf, angular-workshops.pdf, …
  slug: 'angular',
  author: 'Emmanuel Demey',

  // One Markdown file per chapter, in the order of its number.
  slides: 'slides',
  workshops: 'workshops',
  // No solutions: the six workshops build ONE project, created by the learner
  // with `ng new` in workshop 1 — there is nothing to hand out per exercise.
  solutions: false,

  deck: {
    theme: 'seriph',
    headmatter: {
      background: 'https://source.unsplash.com/collection/94734566/1920x1080',
      class: 'text-center',
      highlighter: 'shiki',
      lineNumbers: false,
      info: '## Angular\nAngular 22 training — templates, signals, components, forms, services, RxJS, HTTP and the router.\n',
      drawings: { persist: false },
      transition: 'slide-left',
      css: 'unocss',
    },
  },
});
