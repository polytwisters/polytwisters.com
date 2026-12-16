<script setup lang="ts">
import { computed, toRef } from "vue";
import * as globalState from "@/globalState";
import { faceSymbolToColor } from "@/colors";

const polytwister = globalState.polytwister;

interface Circle {
  x: number;
  y: number;
  radius: number;
}

interface Dot {
  x: number;
  y: number;
}

const canvasWidth = 300;
const canvasHeight = 300;

const { faceIndex } = defineProps<{ faceIndex: number }>();
const face = computed(() => polytwister.value.polyhedron.faces[faceIndex]);
const symbolN = computed(() => face.value.symbol.n);
const symbolDenominator = computed(() => face.value.symbol.d);
const bloated = computed(() => polytwister.value.bloated);

const circlesAndDots = computed(() => {
  const polyhedron = polytwister.value.polyhedron;
  const log = polytwister.value.logs[faceIndex];
  const normalizingTransform = log.normalizingSU2Matrix();
  const k = 1 / log.abs();

  const circles: Circle[] = [];

  for (let adjacentFaceIndex of polyhedron.getAdjacentFaceIndices(faceIndex)) {
    const z = polytwister.value.logs[adjacentFaceIndex]
      .multiplyBySU2Matrix(normalizingTransform)
      .mulReal(k)
      .makeBReal();
    // remove parallel pipes
    if (z.b.abs() < 1e-3) {
      continue;
    }
    const a = z.a;
    const b = z.b.real;
    circles.push({
      x: -a.real / b,
      y: a.imag / b,
      radius: 1 / b,
    });
  }
  const dots: Dot[] = [];
  for (let adjacentVertexIndex of face.value.vertices) {
    let z = polytwister.value.rings[adjacentVertexIndex]
      .multiplyBySU2Matrix(normalizingTransform)
      .mulReal(1 / k)
      .makeAReal();
    dots.push({ x: z.b.real, y: z.b.imag });
  }
  return { circles, dots };
});

const circles = toRef(() => circlesAndDots.value.circles);
const dots = toRef(() => circlesAndDots.value.dots);

const numCircles = computed(() => circles.value.length);

const scale = computed(() => {
  const circle = circles.value[0];
  return (
    canvasWidth / 2 / ((Math.hypot(circle.x, circle.y) + circle.radius) * 1.2)
  );
});

function transformX(x: number) {
  return canvasWidth / 2 + x * scale.value;
}
function transformY(y: number) {
  return canvasHeight / 2 + y * scale.value;
}

const path = computed(() => {
  const points = dots.value.map(({ x, y }) => ({
    x: transformX(x),
    y: transformY(y),
  }));
  const lastPoint = points[points.length - 1];
  const circle = circles.value[0];
  const circleRadius = circle.radius * scale.value;

  const clockwise = points[0].x * points[1].y - points[0].y * points[1].x > 0;

  let sweepFlag = clockwise;
  let largeArcFlag = false;

  if (polytwister.value.bloated) {
    sweepFlag = !sweepFlag;
    largeArcFlag = !largeArcFlag;
  }

  const parts = points.map(
    ({ x, y }) =>
      `A ${circleRadius} ${circleRadius} 0 ${largeArcFlag ? 1 : 0} ${sweepFlag ? 1 : 0} ${x} ${y}`,
  );
  parts.unshift(`M${lastPoint.x} ${lastPoint.y}`);
  return parts.join(" ");
});
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    :width="canvasWidth"
    :height="canvasHeight"
  >
    <path :d="path" stroke="white" stroke-width="2" fill="transparent" />
    <ellipse
      v-for="circle in circles"
      :cx="transformX(circle.x)"
      :cy="transformY(circle.y)"
      :rx="circle.radius * scale"
      :ry="circle.radius * scale"
      stroke="#888"
      stroke-opacity="0.3"
      fill="transparent"
    />
    <ellipse
      v-for="dot in dots"
      :cx="transformX(dot.x)"
      :cy="transformY(dot.y)"
      rx="4"
      ry="4"
      fill="white"
    />
  </svg>
</template>

<style></style>
