<script setup lang="ts">
import * as THREE from "three";
import { computed } from "vue";
import { faceSymbolToColor } from "@/colors";
import * as globalState from "@/globalState";
import { FillingMethod } from "@/twisterFilling";
import { pathToString } from "@/arcPolygon";

const polytwister = globalState.polytwister;

const canvasWidth = 300;
const canvasHeight = 300;
const center = new THREE.Vector2(canvasWidth / 2, canvasHeight / 2);

const { faceIndex, showCircles } = defineProps<{
  faceIndex: number;
  showCircles: boolean;
}>();
const face = computed(() => polytwister.value.polyhedron.faces[faceIndex]);

const color = computed(
  () =>
    "#" +
    new THREE.Color(faceSymbolToColor(face.value.symbol))
      .multiplyScalar(0.7)
      .getHexString(),
);

const arcPolygon = computed(() =>
  polytwister.value.twisterArcPolygon(faceIndex).normalizeRadius(),
);

const scale = computed(() => {
  return canvasWidth / 2 / 1.2;
});

// Coordinate transformation turning mathematical units into pixels.
// Don't use any reflections here, or it will mess up the handedness of sweep flags
// in the elliptic arcs.
function transformX(x: number) {
  return center.x + x * scale.value;
}
function transformY(y: number) {
  return center.y + y * scale.value;
}

const path = computed(() =>
  pathToString(arcPolygon.value.asSVGPath(), scale.value, center),
);

const fillRule = computed(() =>
  globalState.fillingMethod.value === FillingMethod.Binary
    ? "evenodd"
    : "nonzero",
);

const arcThickness = 2;
const dotRadius = 4;
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    class="w-full"
    :width="canvasWidth"
    :height="canvasHeight"
    :viewBox="`0 0 ${canvasWidth} ${canvasHeight}`"
    preserveAspectRatio="xMidYMid meet"
  >
    <path :d="path" :fill="color" :fill-rule="fillRule" />
    <ellipse
      v-if="showCircles"
      v-for="circle in arcPolygon.circles"
      :cx="transformX(circle.center.x)"
      :cy="transformY(circle.center.y)"
      :rx="circle.radius * scale"
      :ry="circle.radius * scale"
      stroke="#888"
      stroke-opacity="0.3"
      fill="transparent"
    />
    <ellipse
      v-for="dot in arcPolygon.vertices"
      :cx="transformX(dot.x)"
      :cy="transformY(dot.y)"
      :rx="dotRadius"
      :ry="dotRadius"
      fill="var(--color-text)"
    />
    <path
      :d="path"
      stroke="var(--color-text)"
      :stroke-width="arcThickness"
      fill="transparent"
    />
  </svg>
</template>
