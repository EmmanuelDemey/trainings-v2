<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import _ from 'lodash';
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

const setQuery = _.debounce((value: string) => {
  query.value = value;
  shown.value = PAGE_SIZE;
}, 300);

const regions = computed(() => _.uniq(trails.value.map((trail) => trail.region)).sort());

const filtered = computed(() => {
  const words = query.value.trim().toLowerCase();
  const matching = trails.value.filter(
    (trail) =>
      (!words || trail.name.toLowerCase().includes(words) || trail.description.toLowerCase().includes(words)) &&
      (!region.value || trail.region === region.value) &&
      (!difficulty.value || trail.difficulty === difficulty.value),
  );
  const sorted = _.sortBy(matching, (trail) => (sort.value === 'rating' ? -(trail.rating ?? 0) : trail[sort.value]));
  return sorted;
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

let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  load();
  timer = setInterval(load, 10_000);
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <section class="hero">
    <img src="/photos/hero.png" alt="Mountains and a lake at sunrise" class="hero-image" />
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
