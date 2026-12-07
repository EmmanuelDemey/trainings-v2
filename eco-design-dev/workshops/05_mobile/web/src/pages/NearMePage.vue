<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { fetchTrails } from '../api.ts';
import type { TrailSummary } from '../api.ts';
import TrailCard from '../components/TrailCard.vue';

const trails = ref<TrailSummary[]>([]);
const position = ref<{ lat: number; lon: number } | null>(null);
const error = ref('');

let watchId: number | undefined;

onMounted(() => {
  if (!('geolocation' in navigator)) {
    error.value = 'Your browser cannot tell where you are.';
    return;
  }
  watchId = navigator.geolocation.watchPosition(
    async ({ coords }) => {
      position.value = { lat: coords.latitude, lon: coords.longitude };
      if (!trails.value.length) trails.value = (await fetchTrails({ near: position.value, limit: 12 })).items;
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
    <TrailCard v-for="trail in trails" :key="trail.id" :trail="trail" />
  </div>
</template>
