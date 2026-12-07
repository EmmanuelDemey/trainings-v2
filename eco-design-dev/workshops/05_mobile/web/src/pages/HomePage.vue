<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { fetchRegions, fetchTrails } from '../api.ts';
import type { TrailSummary } from '../api.ts';
import TrailCard from '../components/TrailCard.vue';

const PAGE_SIZE = 12;

const trails = ref<TrailSummary[]>([]);
const total = ref(0);
const regions = ref<string[]>([]);
const query = ref('');
const region = ref('');
const difficulty = ref('');
const sort = ref<'name' | 'length_km' | 'rating'>('rating');
const loading = ref(false);
const error = ref('');

let typing: ReturnType<typeof setTimeout> | undefined;
let latest = 0;

function setQuery(value: string) {
  clearTimeout(typing);
  typing = setTimeout(() => {
    query.value = value.trim();
  }, 300);
}

async function load(offset: number) {
  const request = ++latest;
  loading.value = true;
  try {
    const page = await fetchTrails({
      q: query.value,
      region: region.value,
      difficulty: difficulty.value,
      sort: sort.value,
      limit: PAGE_SIZE,
      offset,
    });
    if (request !== latest) return;
    trails.value = offset ? [...trails.value, ...page.items] : page.items;
    total.value = page.total;
    error.value = '';
  } catch {
    if (request === latest) error.value = 'The trails could not be loaded.';
  } finally {
    if (request === latest) loading.value = false;
  }
}

watch([query, region, difficulty, sort], () => load(0));

onMounted(() => {
  load(0);
  fetchRegions()
    .then((names) => {
      regions.value = names;
    })
    .catch(() => {});
});
</script>

<template>
  <section class="hero">
    <picture>
      <source type="image/avif" srcset="/photos/hero-1200.avif" />
      <source type="image/webp" srcset="/photos/hero-1200.webp" />
      <img
        src="/photos/hero-1200.webp"
        alt="Mountains and a lake at sunrise"
        width="1200"
        height="450"
        fetchpriority="high"
        decoding="async"
        class="hero-image"
      />
    </picture>
    <div class="hero-text">
      <h1>Find your next trail</h1>
      <p>Hiking trails, rated by walkers like you.</p>
    </div>
  </section>

  <section class="filters" aria-label="Search">
    <label>
      Search
      <input type="search" placeholder="Lake, ridge, waterfall…" @input="setQuery(($event.target as HTMLInputElement).value)" />
    </label>
    <label>
      Region
      <select v-model="region">
        <option value="">All</option>
        <option v-for="name in regions" :key="name">{{ name }}</option>
      </select>
    </label>
    <label>
      Difficulty
      <select v-model="difficulty">
        <option value="">All</option>
        <option>easy</option>
        <option>moderate</option>
        <option>hard</option>
      </select>
    </label>
    <label>
      Sort by
      <select v-model="sort">
        <option value="rating">Best rated</option>
        <option value="name">Name</option>
        <option value="length_km">Length</option>
      </select>
    </label>
  </section>

  <p v-if="error" role="alert">{{ error }}</p>
  <p class="count">{{ total }} trails</p>
  <div class="grid">
    <TrailCard v-for="trail in trails" :key="trail.id" :trail="trail" />
  </div>
  <button v-if="trails.length < total" class="more" :disabled="loading" @click="load(trails.length)">Show more trails</button>
</template>
