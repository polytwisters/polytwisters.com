<script setup lang="ts">
import { computed } from "vue";
import TwisterCrossSection from "@/components/TwisterCrossSection.vue";
import * as globalState from "@/globalState";

const showCircles = false;

const { orbit, name } = defineProps<{
  orbit: number;
  name?: string;
}>();

const faceIndex = computed(() =>
  globalState.polytwister.value.polyhedron.getFaceIndexFromOrbit(orbit),
);
const count = computed(() =>
  globalState.polytwister.value.polyhedron.numFacesInOrbit(orbit),
);
</script>

<template>
  <section class="flex flex-col gap-1 items-center">
    <h1 class="text-lg flex flex-row gap-2 justify-center items-center">
      <span class="font-bold">{{ name ?? "Twisters" }}</span>
      <span class="font-normal text-xl">({{ count }}&times;)</span>
    </h1>
    <TwisterCrossSection :face-index="faceIndex" :show-circles="showCircles" />
  </section>
</template>
