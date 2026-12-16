import { Vector2 } from "three";

export interface Circle {
  center: Vector2;
  radius: number;
}

export class ArcPolygon {
  circles: Circle[];
  vertices: Vector2[];

  constructor(circles: Circle[], vertices: Vector2[]) {
    this.circles = circles;
    this.vertices = vertices;
  }
}
