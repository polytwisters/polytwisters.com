<script setup lang="ts">
import Button from "./Button.vue";
const { id } = defineProps<{ id: string }>();
</script>

<template>
  <dialog
    :id="id"
    ref="dialog"
    closedby="any"
    class="p-5 m-auto md:w-3xl max-w-3xl bg-(--color-modal-bg) my-round my-shadow modern:backdrop:bg-transparent modern:backdrop:backdrop-blur-sm"
  >
    <slot />
    <div class="fixed top-2 right-2">
      <Button icon="close" :close-modal="id" />
    </div>
  </dialog>
</template>
