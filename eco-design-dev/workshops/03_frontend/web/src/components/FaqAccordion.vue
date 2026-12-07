<script setup lang="ts">
import { ref } from 'vue';

defineProps<{ items: { question: string; answer: string }[] }>();

const open = ref<number | null>(null);

function toggle(index: number) {
  open.value = open.value === index ? null : index;
}
</script>

<template>
  <div class="faq">
    <div v-for="(item, index) in items" :key="item.question" class="faq-item">
      <div class="faq-question" @click="toggle(index)">
        <span>{{ item.question }}</span>
        <span class="faq-icon">{{ open === index ? '−' : '+' }}</span>
      </div>
      <div v-if="open === index" class="faq-answer">{{ item.answer }}</div>
    </div>
  </div>
</template>
