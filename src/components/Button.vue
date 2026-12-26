<script setup lang="ts">
import Icon from "./Icon.vue";

defineEmits<{ (e: "click"): void }>();
defineProps<{
  active?: boolean;
  icon?: string;
  text?: string;
  help?: string;
  wide?: boolean;
  closeModal?: string;
}>();
</script>

<template>
  <div class="h-8">
    <button
      :class="{
        square: !text && !wide,
        active,
        flex: true,
        'gap-1': true,
        'items-center': true,
        'justify-center': true,
        'w-24': wide,
      }"
      @click="$emit('click')"
      :command="closeModal ? 'close' : ''"
      :commandfor="closeModal"
    >
      <Icon v-if="icon" :icon="icon" />
      <div v-if="text">
        {{ text }}
      </div>
    </button>
  </div>
</template>
