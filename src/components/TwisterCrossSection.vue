<script setup lang="ts">
import * as THREE from "three";
import { Vector2 } from "three";
import { computed, toRef } from "vue";
import { faceSymbolToColor } from "@/colors";
import * as globalState from "@/globalState";
import { FillingMethod } from "@/arcPolygon";

const polytwister = globalState.polytwister;

interface Circle {
  center: Vector2;
  radius: number;
}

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
      center: new Vector2(-a.real / b, a.imag / b),
      radius: 1 / b,
    });
  }
  const dots: Vector2[] = [];
  for (let adjacentVertexIndex of face.value.vertices) {
    let z = polytwister.value.rings[adjacentVertexIndex]
      .multiplyBySU2Matrix(normalizingTransform)
      .mulReal(1 / k)
      .makeAReal();
    dots.push(new Vector2(z.b.real, z.b.imag));
  }
  return { circles, dots };
});

const circles = toRef(() => circlesAndDots.value.circles);
const dots = toRef(() => circlesAndDots.value.dots);

const numCircles = computed(() => circles.value.length);

const scale = computed(() => {
  const circle = circles.value[0];
  return (
    canvasWidth /
    2 /
    ((Math.hypot(circle.center.x, circle.center.y) + circle.radius) * 1.2)
  );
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

/**
 * Given the points start & end, and a circle with the given center and radius,
 * there are two complementary circular arcs with endpoints (start, end) which
 * are a subset of the given circle. Assume the center is not at 0. One of these
 * arcs has a midpoint closer to the origin than the other. Pick that one.
 *
 * The selected arc is represented using the SVG elliptical arc command, which
 * has two Boolean flags: "sweep flag" and "large arc flag." Return both these
 * flags.
 */
function arcFlags(
  start: Vector2,
  end: Vector2,
  circle: Circle,
): [boolean, boolean] {
  // Displacements from the centers to the two endpoints.
  const displacement1 = new Vector2(
    start.x - circle.center.x,
    start.y - circle.center.y,
  );
  const displacement2 = new Vector2(
    end.x - circle.center.x,
    end.y - circle.center.y,
  );
  // Z-coordinate of the cross product of the two displacement vectors gives us the
  // handedness of the smaller arc.
  const smallArcIsClockwise =
    displacement1.x * displacement2.y - displacement1.y * displacement2.x > 0;
  // Compute the midpoints of the smaller and larger arcs.
  const smallArcMidpointDisplacement = displacement1
    .clone()
    .add(displacement2)
    .normalize()
    .multiplyScalar(circle.radius);
  const smallArcMidpoint = circle.center
    .clone()
    .add(smallArcMidpointDisplacement);
  const largeArcMidpoint = circle.center
    .clone()
    .sub(smallArcMidpointDisplacement);
  // Determine whether the larger or smaller arc has a closer midpoint to the origin.
  const largeArcFlag =
    smallArcMidpoint.lengthSq() > largeArcMidpoint.lengthSq();
  const sweepFlag = smallArcIsClockwise !== largeArcFlag;
  return [sweepFlag, largeArcFlag];
}

const path = computed(() => {
  const lastPoint = dots.value[dots.value.length - 1];

  const start = dots.value[0];
  const end = dots.value[1];
  const epsilon = 1e-3;
  const circleRadius = circles.value[0].radius;
  const circle = circles.value.find(
    (circle) =>
      Math.abs(circle.center.distanceTo(start) - circleRadius) <= epsilon &&
      Math.abs(circle.center.distanceTo(end) - circleRadius) <= epsilon,
  );
  if (!circle) {
    throw new Error("???");
  }

  let [sweepFlag, largeArcFlag] = arcFlags(start, end, circle);
  if (polytwister.value.bloated) {
    sweepFlag = !sweepFlag;
    largeArcFlag = !largeArcFlag;
  }

  const parts = dots.value.map(
    ({ x, y }) =>
      `A ${circleRadius * scale.value} ${circleRadius * scale.value} 0 ${largeArcFlag ? 1 : 0} ${sweepFlag ? 1 : 0} ${transformX(x)} ${transformY(y)}`,
  );
  parts.unshift(`M${transformX(lastPoint.x)} ${transformY(lastPoint.y)}`);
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
      v-for="circle in circles"
      :cx="transformX(circle.center.x)"
      :cy="transformY(circle.center.y)"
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
    <path :d="path" stroke="white" stroke-width="2" fill="transparent" />
  </svg>
</template>

<style></style>
