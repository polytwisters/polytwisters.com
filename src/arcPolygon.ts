import { Vector2 } from "three";

export interface Circle {
  center: Vector2;
  radius: number;
}

export class ArcPolygon {
  circles: Circle[];
  vertices: Vector2[];
  /// true if the arcs are oriented outward, containing points further from
  /// the origin
  outer: boolean;

  constructor(circles: Circle[], vertices: Vector2[], outer: boolean) {
    this.circles = circles;
    this.vertices = vertices;
    this.outer = outer;
    this.normalizeRotation();
  }

  /// Rotate this arc polygon so there is a point of maximum distance to the
  /// origin along the Y axis with a negative coordinate, pointing upward.
  ///
  /// Exception: if there are only two vertices, they will be vertically oriented.
  normalizeRotation() {
    const point =
      this.outer && this.vertices.length !== 2
        ? this.circles[0].center.clone()
        : this.vertices[0].clone();
    point.normalize();
    const a = point.x;
    const b = point.y;
    // Given a unit vector [a, b], the matrix
    //     [-b  a]
    //     [-a -b]
    // rotates it to [0, -1].
    const rotate = (vector: Vector2) => {
      let x = vector.x;
      let y = vector.y;
      vector.set(-b * x + a * y, -a * x + -b * y);
    };
    for (let vertex of this.vertices) {
      rotate(vertex);
    }
    for (let circle of this.circles) {
      rotate(circle.center);
    }
  }

  scale(ratio: number) {
    for (let vertex of this.vertices) {
      vertex.multiplyScalar(ratio);
    }
    for (let circle of this.circles) {
      circle.center.multiplyScalar(ratio);
      circle.radius *= ratio;
    }
  }

  normalizeRadius(): ArcPolygon {
    this.scale(1 / this.radius());
    return this;
  }

  get circleRadius() {
    return this.circles[0].radius;
  }

  /// Furthest distance of any circle to the origin.
  maxCircleDistance() {
    return this.circles[0].center.length() + this.circles[0].radius;
  }

  /// Furthest distance of any point on the arc polygon to the origin.
  radius() {
    if (this.outer) {
      return this.maxCircleDistance();
    }
    return this.vertices[0].length();
  }

  arcFlags() {
    const start = this.vertices[0];
    const end = this.vertices[1];
    const epsilon = 1e-3;
    const circleRadius = this.circles[0].radius;
    const circle = this.circles.find(
      (circle) =>
        Math.abs(circle.center.distanceTo(start) - circleRadius) <= epsilon &&
        Math.abs(circle.center.distanceTo(end) - circleRadius) <= epsilon,
    );
    if (!circle) {
      throw new Error("???");
    }
    let [sweepFlag, largeArcFlag] = arcFlags(start, end, circle);
    if (this.outer) {
      sweepFlag = !sweepFlag;
      largeArcFlag = !largeArcFlag;
    }
    return [sweepFlag, largeArcFlag];
  }

  asSVGPath(): ArcPolygonSVGPath {
    let [sweepFlag, largeArcFlag] = this.arcFlags();
    return {
      points: this.vertices.map((x) => x.clone()),
      circleRadius: this.circleRadius,
      sweepFlag,
      largeArcFlag,
    };
  }
}

export interface ArcPolygonSVGPath {
  points: Vector2[];
  largeArcFlag: boolean;
  sweepFlag: boolean;
  circleRadius: number;
}

export function pathToString(
  { points, largeArcFlag, sweepFlag, circleRadius }: ArcPolygonSVGPath,
  scale: number,
  translate: Vector2,
) {
  const transformedPoints = points.map((point) => {
    return point.clone().multiplyScalar(scale).add(translate);
  });
  const r = circleRadius * scale;
  const laf = largeArcFlag ? 1 : 0;
  const swf = sweepFlag ? 1 : 0;
  const lastPoint = transformedPoints[transformedPoints.length - 1];
  const parts = transformedPoints.map(
    ({ x, y }) => `A ${r} ${r} 0 ${laf} ${swf} ${x} ${y}`,
  );
  parts.unshift(`M${lastPoint.x} ${lastPoint.y}`);
  return parts.join(" ");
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
