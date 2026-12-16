<script setup lang="ts">
import * as THREE from "three";
import { computed, toRef } from "vue";
import { faceSymbolToColor } from "@/colors";
import * as globalState from "@/globalState";
import { FillingMethod } from "@/twisterFilling";

const polytwister = globalState.polytwister;

const canvasWidth = 300;
const canvasHeight = 300;

const { faceIndex } = defineProps<{ faceIndex: number }>();
const face = computed(() => polytwister.value.polyhedron.faces[faceIndex]);

const color = computed(
  () =>
    "#" +
    new THREE.Color(faceSymbolToColor(face.value.symbol))
      .multiplyScalar(0.5)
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
  return canvasWidth / 2 + x * scale.value;
}
function transformY(y: number) {
  return canvasHeight / 2 + y * scale.value;
}

const path = computed(() => {
  const { circleRadius, points, largeArcFlag, sweepFlag } =
    arcPolygon.value.asSVGPath();
  for (let point of points) {
    point.set(transformX(point.x), transformY(point.y));
  }
  const radius = circleRadius * scale.value;
  const lastPoint = points[points.length - 1];
  const parts = points.map(
    ({ x, y }) =>
      `A ${radius} ${radius} 0 ` +
      `${largeArcFlag ? 1 : 0} ${sweepFlag ? 1 : 0} ` +
      `${x} ${y}`,
  );
  parts.unshift(`M${lastPoint.x} ${lastPoint.y}`);
  return parts.join(" ");
});

const fillRule = computed(() =>
  globalState.fillingMethod.value === FillingMethod.Binary
    ? "evenodd"
    : "nonzero",
);
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="canvasWidth"
    :height="canvasHeight"
  >
    <path :d="path" :fill="color" :fill-rule="fillRule" />
    <ellipse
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
      rx="4"
      ry="4"
      fill="white"
    />
    <path :d="path" stroke="white" stroke-width="2" fill="transparent" />
  </svg>
</template>

<style></style>
