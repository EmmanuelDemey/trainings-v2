<script setup lang="ts">
import { RouterLink } from 'vue-router';
import type { TrailSummary } from '../api.ts';
import { formatDuration, stars } from '../format.ts';

defineProps<{ trail: TrailSummary }>();
</script>

<template>
  <article class="card">
    <RouterLink :to="`/trails/${trail.id}`" class="card-link">
      <img :src="`/photos/${trail.photo}.png`" :alt="trail.name" class="card-photo" />
      <h3>{{ trail.name }}</h3>
    </RouterLink>
    <p class="card-meta">{{ trail.region }} · {{ trail.difficulty }} · {{ trail.length_km }} km · {{ formatDuration(trail.duration_min) }}</p>
    <p class="card-rating">
      <span :aria-label="`Rated ${trail.rating ?? 'not yet'}`">{{ stars(trail.rating) }}</span>
      <span>{{ trail.reviews }} reviews</span>
    </p>
  </article>
</template>
