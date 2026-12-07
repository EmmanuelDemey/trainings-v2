<script setup lang="ts">
import { RouterLink } from 'vue-router';
import type { TrailSummary } from '../api.ts';
import { formatDuration, stars } from '../format.ts';

defineProps<{ trail: TrailSummary }>();

const sizes = '(min-width: 72rem) 22rem, (min-width: 38rem) 50vw, 100vw';
</script>

<template>
  <article class="card">
    <RouterLink :to="`/trails/${trail.id}`" class="card-link">
      <picture>
        <source type="image/avif" :srcset="`/photos/${trail.photo}-320.avif 320w, /photos/${trail.photo}-640.avif 640w`" :sizes="sizes" />
        <source type="image/webp" :srcset="`/photos/${trail.photo}-320.webp 320w, /photos/${trail.photo}-640.webp 640w`" :sizes="sizes" />
        <img
          :src="`/photos/${trail.photo}-640.webp`"
          :alt="trail.name"
          width="640"
          height="427"
          loading="lazy"
          decoding="async"
          class="card-photo"
        />
      </picture>
      <h3>{{ trail.name }}</h3>
    </RouterLink>
    <p class="card-meta">{{ trail.region }} · {{ trail.difficulty }} · {{ trail.length_km }} km · {{ formatDuration(trail.duration_min) }}</p>
    <p class="card-rating">
      <span :aria-label="`Rated ${trail.rating ?? 'not yet'}`">{{ stars(trail.rating) }}</span>
      <span>{{ trail.reviews }} reviews</span>
    </p>
  </article>
</template>
