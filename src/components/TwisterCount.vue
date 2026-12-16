<script setup lang="ts">
import { computed } from "vue";
import MiniTwisterCrossSection from "@/components/MiniTwisterCrossSection.vue";
import * as globalState from "@/globalState";

const polytwister = globalState.polytwister;
const polyhedron = computed(() => polytwister.value.polyhedron);
const numTwisters = computed(() => polyhedron.value.faces.length);
const orbitACount = computed(() => polyhedron.value.numFacesInOrbit(0));
const orbitBCount = computed(() => polyhedron.value.numFacesInOrbit(0));

const isRegular = computed(
  () => globalState.polytwisterDef.value.symbol.regular,
);
const faceIndexA = computed(() =>
  polytwister.value.polyhedron.getFaceIndexFromOrbit(0),
);
const faceIndexB = computed(() =>
  polytwister.value.polyhedron.getFaceIndexFromOrbit(1),
);
</script>

<template>
  <div v-if="isRegular">
    {{ numTwisters }}
    <MiniTwisterCrossSection :face-index="faceIndexA" />
  </div>
  <div v-else>
    {{ numTwisters }} =<br />
    {{ orbitACount }} <MiniTwisterCrossSection :face-index="faceIndexA" /> +
    {{ orbitBCount }} <MiniTwisterCrossSection :face-index="faceIndexB" />
  </div>
</template>
