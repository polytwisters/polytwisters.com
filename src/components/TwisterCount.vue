<script setup lang="ts">
import { computed } from "vue";
import * as globalState from "@/globalState";

const polytwister = globalState.polytwister;
const polyhedron = computed(() => polytwister.value.polyhedron);
const numTwisters = computed(() => polyhedron.value.faces.length);
const orbitACount = computed(() => polyhedron.value.numFacesInOrbit(0));
const orbitBCount = computed(() => polyhedron.value.numFacesInOrbit(1));

const isRegular = computed(
  () => globalState.polytwisterDef.value.symbol.regular,
);
</script>

<template>
  <span v-if="isRegular">
    {{ numTwisters }}
  </span>
  <span v-else>
    {{ numTwisters }} = {{ orbitACount }}<sub>A</sub> + {{ orbitBCount
    }}<sub>B</sub>
  </span>
</template>

<style scoped>
@import "@/style.css";
sub:before {
  content: "(";
}
sub:after {
  content: ")";
}
</style>
