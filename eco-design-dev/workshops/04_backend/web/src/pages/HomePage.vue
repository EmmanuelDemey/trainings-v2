<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { fetchTrails } from '../api.ts';
import type { TrailSummary } from '../api.ts';
import TrailCard from '../components/TrailCard.vue';

const PAGE_SIZE = 12;

const trails = ref<TrailSummary[]>([]);
const query = ref('');
const region = ref('');
const difficulty = ref('');
const sort = ref<'name' | 'length_km' | 'rating'>('rating');
const shown = ref(PAGE_SIZE);
const error = ref('');

let typing: ReturnType<typeof setTimeout> | undefined;

function setQuery(value: string) {
  clearTimeout(typing);
  typing = setTimeout(() => {
    query.value = value;
    shown.value = PAGE_SIZE;
  }, 300);
}

const regions = computed(() => [...new Set(trails.value.map((trail) => trail.region))].sort());

const filtered = computed(() => {
  const words = query.value.trim().toLowerCase();
  const matching = trails.value.filter(
    (trail) =>
      (!words || trail.name.toLowerCase().includes(words) || trail.description.toLowerCase().includes(words)) &&
      (!region.value || trail.region === region.value) &&
      (!difficulty.value || trail.difficulty === difficulty.value),
  );
  const key = sort.value;
  return matching.toSorted((a, b) => {
    if (key === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
    if (key === 'name') return a.name.localeCompare(b.name);
    return a.length_km - b.length_km;
  });
});

const visible = computed(() => filtered.value.slice(0, shown.value));

async function load() {
  try {
    trails.value = await fetchTrails();
    error.value = '';
  } catch {
    error.value = 'The trails could not be loaded.';
  }
}

onMounted(load);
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
      <p>{{ trails.length }} hiking trails, rated by walkers like you.</p>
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
  <p class="count">{{ filtered.length }} trails</p>
  <div class="grid">
    <TrailCard v-for="trail in visible" :key="trail.id" :trail="trail" />
  </div>
  <button v-if="visible.length < filtered.length" class="more" @click="shown += PAGE_SIZE">Show more trails</button>
</template>
