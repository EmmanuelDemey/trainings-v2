<script setup lang="ts">
import { ref } from 'vue';
import { fetchTrails } from '../api.ts';
import type { TrailSummary } from '../api.ts';
import TrailCard from '../components/TrailCard.vue';

const POSITION_OPTIONS: PositionOptions = { enableHighAccuracy: false, maximumAge: 600_000, timeout: 10_000 };

const trails = ref<TrailSummary[]>([]);
const locating = ref(false);
const error = ref('');

function locate() {
  error.value = '';
  if (!('geolocation' in navigator)) {
    error.value = 'Your browser cannot tell where you are.';
    return;
  }
  locating.value = true;
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        trails.value = (await fetchTrails({ near: { lat: coords.latitude, lon: coords.longitude }, limit: 12 })).items;
      } catch {
        error.value = 'The trails near you could not be loaded.';
      } finally {
        locating.value = false;
      }
    },
    () => {
      locating.value = false;
      error.value = 'We could not get your position.';
    },
    POSITION_OPTIONS,
  );
}
</script>

<template>
  <h1>Trails near me</h1>
  <p>Trailhead asks for your position once, when you click, and never follows you.</p>
  <button type="button" class="more" :disabled="locating" @click="locate">Find trails near me</button>
  <p v-if="locating">Looking for your position…</p>
  <p v-if="error" role="alert">{{ error }}</p>
  <div class="grid">
    <TrailCard v-for="trail in trails" :key="trail.id" :trail="trail" />
  </div>
</template>
