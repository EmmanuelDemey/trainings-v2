<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { fetchTrail } from '../api.ts';
import type { Review, TrailDetail } from '../api.ts';
import ReviewList from '../components/ReviewList.vue';
import ReviewForm from '../components/ReviewForm.vue';
import { formatDuration, stars } from '../format.ts';
import { shareText } from '../share.ts';
import { showToast } from '../toast.ts';

const props = defineProps<{ id: string }>();

const trail = ref<TrailDetail | null>(null);
const error = ref('');

const showMap = ref(false);
const playVideo = ref(false);

const average = computed(() => {
  const reviews = trail.value?.reviewList ?? [];
  if (!reviews.length) return null;
  return Math.round((reviews.reduce((total, review) => total + review.rating, 0) / reviews.length) * 10) / 10;
});

const mapUrl = computed(() => {
  if (!trail.value) return '';
  const { lat, lon } = trail.value;
  const box = [lon - 0.05, lat - 0.03, lon + 0.05, lat + 0.03].join(',');
  return `https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${lat},${lon}`;
});

async function load(id: string) {
  showMap.value = false;
  playVideo.value = false;
  try {
    trail.value = await fetchTrail(id);
  } catch {
    error.value = 'This trail could not be loaded.';
  }
}

function added(review: Review) {
  trail.value?.reviewList.unshift(review);
}

async function share() {
  if (!trail.value) return;
  const text = shareText(trail.value);
  const url = location.href;
  if (navigator.share) {
    await navigator.share({ title: trail.value.name, text, url }).catch(() => {});
    return;
  }
  await navigator.clipboard.writeText(`${text} ${url}`);
  showToast('Link copied');
}

watch(() => props.id, load, { immediate: true });
</script>

<template>
  <p v-if="error" role="alert">{{ error }}</p>
  <article v-if="trail" class="trail">
    <RouterLink to="/" class="back">← All trails</RouterLink>
    <picture>
      <source type="image/avif" :srcset="`/photos/${trail.photo}-640.avif 640w`" sizes="(min-width: 72rem) 70rem, 100vw" />
      <source type="image/webp" :srcset="`/photos/${trail.photo}-640.webp 640w`" sizes="(min-width: 72rem) 70rem, 100vw" />
      <img
        :src="`/photos/${trail.photo}-640.webp`"
        :alt="trail.name"
        width="640"
        height="427"
        fetchpriority="high"
        decoding="async"
        class="trail-photo"
      />
    </picture>
    <h1>{{ trail.name }}</h1>
    <button type="button" class="share" style="transition: background-color 0.3s ease" @click="share">Share this trail</button>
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
        <iframe v-if="showMap" :src="mapUrl" title="Map of the trail" width="100%" height="320"></iframe>
        <div v-else class="facade facade-map">
          <p>{{ trail.region }} · {{ trail.lat.toFixed(3) }}, {{ trail.lon.toFixed(3) }}</p>
          <button type="button" @click="showMap = true">Show the map</button>
        </div>
      </div>
      <div>
        <h2>Video</h2>
        <iframe
          v-if="playVideo"
          :src="`https://www.youtube-nocookie.com/embed/${trail.video_id}?autoplay=1`"
          title="Video of the trail"
          width="100%"
          height="320"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen
        ></iframe>
        <div v-else class="facade">
          <img
            :src="`/photos/${trail.photo}-640.webp`"
            :alt="`Video of ${trail.name}`"
            width="640"
            height="427"
            loading="lazy"
            decoding="async"
            class="facade-poster"
          />
          <button type="button" class="facade-play" @click="playVideo = true">Play the video</button>
        </div>
      </div>
    </section>

    <section>
      <h2>Reviews</h2>
      <ReviewForm :trail-id="trail.id" @posted="added" />
      <ReviewList :reviews="trail.reviewList" />
    </section>
  </article>
</template>
