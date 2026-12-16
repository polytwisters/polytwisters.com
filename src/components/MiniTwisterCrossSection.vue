<script setup lang="ts">
import * as THREE from "three";
import { computed } from "vue";
import * as globalState from "@/globalState";
import { FillingMethod } from "@/twisterFilling";
import { pathToString } from "@/arcPolygon";

const polytwister = globalState.polytwister;

const canvasWidth = 20;
const canvasHeight = 20;
const center = new THREE.Vector2(canvasWidth / 2, canvasHeight / 2);
const { faceIndex } = defineProps<{ faceIndex: number }>();

const arcPolygon = computed(() =>
  polytwister.value.twisterArcPolygon(faceIndex).normalizeRadius(),
);
const scale = computed(() => canvasWidth / 2 - 3);

const path = computed(() =>
  pathToString(arcPolygon.value.asSVGPath(), scale.value, center),
);

const fillRule = computed(() =>
  globalState.fillingMethod.value === FillingMethod.Binary
    ? "evenodd"
    : "nonzero",
);
</script>

<template>
  <svg
    class="inline"
    xmlns="http://www.w3.org/2000/svg"
    :width="canvasWidth"
    :height="canvasHeight"
  >
    <path
      :d="path"
      stroke="none"
      fill="var(--color-text)"
      :fill-rule="fillRule"
    />
  </svg>
</template>
