<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <header class="site-header">
    <RouterLink to="/" class="brand"><img src="/logo.svg" alt="" width="28" height="28" class="logo" />Trailhead</RouterLink>
    <nav aria-label="Main">
      <RouterLink to="/">Trails</RouterLink>
      <RouterLink to="/near-me">Near me</RouterLink>
      <RouterLink to="/about">About</RouterLink>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
  <footer class="site-footer">
    <p>Trailhead — a training app. Trail data and reviews are made up.</p>
  </footer>
</template>
