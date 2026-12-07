<script setup lang="ts">
const faq = [
  {
    question: 'Who writes the trail descriptions?',
    answer: 'Volunteers from local hiking clubs. Each description is checked on the ground at least once a year.',
  },
  {
    question: 'How are the ratings computed?',
    answer: 'A trail’s rating is the average of every review posted on it, rounded to one decimal.',
  },
  {
    question: 'Can I use Trailhead offline?',
    answer: 'Not yet. Download the map of your trail before you leave: the signal often drops in the mountains.',
  },
  {
    question: 'Why do you need my position?',
    answer: 'Only for the “Near me” page, to sort the trails by distance. It never leaves your device.',
  },
  {
    question: 'How do I report a closed trail?',
    answer: 'Post a review on the trail with the word “closed”: our volunteers read every one of them.',
  },
  {
    question: 'Is Trailhead free?',
    answer: 'Yes, and without ads. It is run by a non-profit and hosted on a small server.',
  },
];
</script>

<template>
  <article class="about">
    <h1>About Trailhead</h1>
    <p>
      Trailhead lists hiking trails across France, with their length, ascent and difficulty, and the reviews of the walkers who did
      them. Pick a trail, read what others say, and tell us how it went.
    </p>
    <h2>Frequently asked questions</h2>
    <details v-for="item in faq" :key="item.question" class="faq-item">
      <summary>{{ item.question }}</summary>
      <p>{{ item.answer }}</p>
    </details>
  </article>
</template>
