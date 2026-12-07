<script setup lang="ts">
import { ref } from 'vue';
import { postReview } from '../api.ts';
import type { Review } from '../api.ts';

const props = defineProps<{ trailId: number }>();
const emit = defineEmits<{ posted: [review: Review] }>();

const author = ref('');
const rating = ref(5);
const comment = ref('');
const error = ref('');

async function submit() {
  error.value = '';
  try {
    const review = await postReview(props.trailId, { author: author.value, rating: rating.value, comment: comment.value });
    emit('posted', review);
    comment.value = '';
  } catch {
    error.value = 'Your review could not be sent. Try again.';
  }
}
</script>

<template>
  <form class="review-form" @submit.prevent="submit">
    <h3>Write a review</h3>
    <label>Your name <input v-model="author" required /></label>
    <label>
      Rating
      <select v-model.number="rating">
        <option v-for="value in [5, 4, 3, 2, 1]" :key="value" :value="value">{{ value }}</option>
      </select>
    </label>
    <label>Your review <textarea v-model="comment" required rows="3"></textarea></label>
    <button type="submit">Post</button>
    <p v-if="error" role="alert">{{ error }}</p>
  </form>
</template>
