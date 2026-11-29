// The single list of what gets published. Adding a training here adds its
// workshops to the site (via site/scripts/sync-workshops.mjs) AND its deck to
// the build (via scripts/build-all.mjs).

export const REPO_URL = 'https://github.com/EmmanuelDemey/trainings-v2';
export const BRANCH = 'main';

// JavaScript, Advanced Vue.js and Angular are no longer here: each is its own
// training-kit project, in javascript/, vuejs-advanced/ and angular/, deployed
// to its own Netlify site. The list is empty until a training is added back.
export const TRAININGS = [];
