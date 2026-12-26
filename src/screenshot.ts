import {
  freeze,
  polytwisterID,
  animationNumFrames,
  crossSectionW,
} from "@/globalState";
import { database } from "./polytwisterDefs";
import * as camera from "@/camera";
import * as zip from "@zip.js/zip.js";

export const screenshotCallbacks: {
  resolve: (x: Blob) => void;
  reject: () => void;
}[] = [];
export function takeScreenshot(): Promise<Blob> {
  return new Promise((resolve, reject) => {
    screenshotCallbacks.push({ resolve, reject });
  });
}

export function takeScreenshotAndOpen() {
  takeScreenshot().then((blob) => {
    let url = URL.createObjectURL(blob);
    window.open(url);
    // Don't revoke the URL or the user can't download it.
  });
}

export async function renderAll() {
  camera.reset();
  freeze.value = true;
  let zipWriter: zip.ZipWriter<Blob> | null = new zip.ZipWriter(
    new zip.BlobWriter("application/zip"),
    { keepOrder: false },
  );
  for (let id of database.ids()) {
    freeze.value = false;
    polytwisterID.value = id;
    freeze.value = true;
    const blob: Blob = await takeScreenshot();
    await zipWriter.add(
      id.replace(/\//g, "s") + ".png",
      new zip.BlobReader(blob),
    );
  }
  const url = URL.createObjectURL(await zipWriter.close());
  window.open(url);
  zipWriter = null;
  freeze.value = false;
}

export async function renderAnimation() {
  freeze.value = true;
  let zipWriter: zip.ZipWriter<Blob> | null = new zip.ZipWriter(
    new zip.BlobWriter("application/zip"),
    { keepOrder: false },
  );
  let numFrames = animationNumFrames.value;
  let padSize = Math.max(Math.ceil(Math.log10(numFrames)), 4);
  for (let i = 0; i < numFrames; i++) {
    freeze.value = false;
    crossSectionW.value = (2 * i) / (numFrames - 1) - 1;
    freeze.value = true;

    const fileStem = i.toString().padStart(padSize, "0");
    const blob: Blob = await takeScreenshot();
    await zipWriter.add(`frame_${fileStem}.png`, new zip.BlobReader(blob));
  }
  const url = URL.createObjectURL(await zipWriter.close());
  window.open(url);
  zipWriter = null;
  freeze.value = false;
}
