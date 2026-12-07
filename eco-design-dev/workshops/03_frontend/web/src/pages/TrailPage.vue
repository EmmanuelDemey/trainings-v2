<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import _ from 'lodash';
import { fetchTrail } from '../api.ts';
import type { Review, TrailDetail } from '../api.ts';
import ReviewList from '../components/ReviewList.vue';
import ReviewForm from '../components/ReviewForm.vue';
import { formatDuration, stars } from '../format.ts';

const props = defineProps<{ id: string }>();

const trail = ref<TrailDetail | null>(null);
const error = ref('');

const average = computed(() => (trail.value?.reviewList.length ? _.round(_.meanBy(trail.value.reviewList, 'rating'), 1) : null));

const mapUrl = computed(() => {
  if (!trail.value) return '';
  const { lat, lon } = trail.value;
  const box = [lon - 0.05, lat - 0.03, lon + 0.05, lat + 0.03].join(',');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${lat},${lon}`;
});

async function load(id: string) {
  try {
    trail.value = await fetchTrail(id);
  } catch {
    error.value = 'This trail could not be loaded.';
  }
}

function added(review: Review) {
  trail.value?.reviewList.unshift(review);
}

watch(() => props.id, load, { immediate: true });
</script>

<template>
  <p v-if="error" role="alert">{{ error }}</p>
  <article v-if="trail" class="trail">
    <RouterLink to="/" class="back">← All trails</RouterLink>
    <img :src="`/photos/${trail.photo}.png`" :alt="trail.name" class="trail-photo" />
    <h1>{{ trail.name }}</h1>
    <ul class="facts">
      <li>{{ trail.region }}</li>
      <li>{{ trail.difficulty }}</li>
      <li>{{ trail.length_km }} km</li>
      <li>{{ trail.elevation_m }} m of ascent</li>
      <li>{{ formatDuration(trail.duration_min) }}</li>
      <li>{{ stars(average) }} ({{ trail.reviewList.length }} reviews)</li>
    </ul>
    <p class="description">{{ trail.description }}</p>

    <section class="media">
      <div>
        <h2>Map</h2>
        <iframe :src="mapUrl" title="Map of the trail" width="100%" height="320"></iframe>
      </div>
      <div>
        <h2>Video</h2>
        <iframe
          :src="`https://www.youtube-nocookie.com/embed/${trail.video_id}?autoplay=1&mute=1`"
          title="Video of the trail"
          width="100%"
          height="320"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    </section>

    <section>
      <h2>Reviews</h2>
      <ReviewForm :trail-id="trail.id" @posted="added" />
      <ReviewList :reviews="trail.reviewList" />
    </section>
  </article>
</template>
