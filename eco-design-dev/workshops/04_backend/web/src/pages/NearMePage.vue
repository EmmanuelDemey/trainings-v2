<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { fetchTrails } from '../api.ts';
import type { TrailSummary } from '../api.ts';
import TrailCard from '../components/TrailCard.vue';

const trails = ref<TrailSummary[]>([]);
const position = ref<{ lat: number; lon: number } | null>(null);
const error = ref('');

function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

const nearest = computed(() => {
  const here = position.value;
  if (!here) return [];
  return trails.value
    .map((trail) => ({ trail, distance: distanceKm(here, trail) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 12)
    .map(({ trail }) => trail);
});

let watchId: number | undefined;

onMounted(async () => {
  trails.value = await fetchTrails();
  if (!('geolocation' in navigator)) {
    error.value = 'Your browser cannot tell where you are.';
    return;
  }
  watchId = navigator.geolocation.watchPosition(
    ({ coords }) => {
      position.value = { lat: coords.latitude, lon: coords.longitude };
    },
    () => {
      error.value = 'We could not get your position.';
    },
    { enableHighAccuracy: true },
  );
});

onUnmounted(() => {
  if (watchId !== undefined) navigator.geolocation.clearWatch(watchId);
});
</script>

<template>
  <h1>Trails near me</h1>
  <p v-if="error" role="alert">{{ error }}</p>
  <p v-else-if="!position">Looking for your position…</p>
  <div class="grid">
    <TrailCard v-for="trail in nearest" :key="trail.id" :trail="trail" />
  </div>
</template>
