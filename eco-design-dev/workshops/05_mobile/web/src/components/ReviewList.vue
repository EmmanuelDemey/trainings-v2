<script setup lang="ts">
import type { Review } from '../api.ts';
import { timeAgo } from '../dates.ts';
import { stars } from '../format.ts';

defineProps<{ reviews: Review[] }>();
</script>

<template>
  <ul class="reviews">
    <li v-for="review in reviews" :key="review.id" class="review">
      <p class="review-head">
        <strong>{{ review.author }}</strong>
        <span :aria-label="`Rated ${review.rating}`">{{ stars(review.rating) }}</span>
        <time :datetime="review.created_at">{{ timeAgo(review.created_at) }}</time>
      </p>
      <p>{{ review.comment }}</p>
    </li>
  </ul>
</template>
