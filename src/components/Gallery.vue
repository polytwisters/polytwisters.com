<script setup lang="tsx">
import { onMounted, useTemplateRef, watch } from "vue";
import * as globalState from "@/globalState";
import { database } from "@/polytwisterDefs";

const entries = database.defs.map((def) => def.asFields());

const rowElementsRef = useTemplateRef("row-elements");

onMounted(() => {
  watch(
    globalState.polytwisterID,
    (id) => {
      for (let element of rowElementsRef.value!) {
        if (element.dataset.id === id) {
          element.scrollIntoView({
            block: "center",
          });
        }
      }
    },
    { immediate: true },
  );
});
</script>

<template>
  <ul
    class="overflow-y-scroll scroll-auto h-full flex flex-wrap modern:gap-5 p-5 justify-center"
  >
    <li
      ref="row-elements"
      v-for="entry in entries"
      :data-active="entry.id === globalState.polytwisterID.value"
      :data-id="entry.id"
      @click="globalState.navigateTo(entry.id)"
      class="entry"
    >
      <img :src="`/gallery-thumbnails/${entry.fileName}.png`" />
      <h2 class="name">{{ entry.symbolString }}</h2>
    </li>
  </ul>
</template>

<style scoped>
@import "@/style.css";

.entry {
  @apply w-40 h-50 flex flex-col align-middle text-center justify-center gap-2 my-round p-2 cursor-pointer hover:brightness-110;

  @variant oldschool {
    @apply gap-0;
    border: 3px #eee inset;
  }
}

.entry:not([data-active="true"]) .name {
  @variant oldschool {
    @apply text-(--color-link) underline;
  }
}

.entry[data-active="true"] {
  @apply bg-(--color-primary);

  @variant oldschool {
    .name {
      @apply font-bold;
    }
  }
}
</style>
