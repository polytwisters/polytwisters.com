<script setup lang="tsx">
import { onMounted, useTemplateRef, watch } from "vue";
import * as globalState from "@/globalState";
import { database } from "@/polytwisterDefs";

const entries = database.defs.map((def) => def.asFields());

const rowElementsRef = useTemplateRef("row-elements");
const outerRef = useTemplateRef("outer");

onMounted(() => {
  watch(
    globalState.polytwisterID,
    (id) => {
      const outer = outerRef.value!;
      for (let element of rowElementsRef.value!) {
        if (element.dataset.id === id) {
          outer.scrollTop = element.offsetTop - outer.clientHeight / 2;
        }
      }
    },
    { immediate: true },
  );
});
</script>

<template>
  <ul
    class="overflow-y-scroll scroll-auto h-full flex flex-wrap gap-5 p-5 justify-center"
    ref="outer"
  >
    <li
      ref="row-elements"
      v-for="entry in entries"
      :data-active="entry.id === globalState.polytwisterID.value"
      :data-id="entry.id"
      @click="globalState.navigateTo(entry.id)"
      class="entry w-40 h-50 flex flex-col align-middle text-center justify-center gap-2 my-round p-2 cursor-pointer hover:brightness-110"
    >
      <img :src="`/gallery-thumbnails/${entry.fileName}.png`" />
      <h2>{{ entry.symbolString }}</h2>
    </li>
  </ul>
</template>

<style scoped>
@import "@/style.css";

.entry[data-active="true"] {
  @apply bg-(--color-primary);
}
</style>
