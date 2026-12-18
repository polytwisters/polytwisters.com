import * as _ from "lodash";
import { ref, type Ref, computed, watch } from "vue";
import { Polytwister } from "./polytwisters";
import { PolytwisterSymbol } from "./symbol";
import { database } from "./polytwisterDefs";
import { FillingMethod } from "./twisterFilling";
import * as camera from "@/camera";
import * as zip from "@zip.js/zip.js";

const DEFAULT_POLYTWISTER_ID: string = "5/3.3/2.3";
const UNIFORM: string = "uniform=";

function parseHash(hash: string): string | null {
  if (hash[0] !== "#") {
    return null;
  }
  const tmp = hash.substring(1);
  if (tmp.startsWith(UNIFORM)) {
    const id = tmp.substring(UNIFORM.length);
    if (!id) {
      return null;
    }
    return id;
  }
  return null;
}

function getInitialPolytwisterID(): string {
  const hash = location.hash;
  if (hash[0] === "#") {
    const id = parseHash(hash);
    if (id) {
      if (database.has(id)) {
        return id;
      }
    }
  }
  return DEFAULT_POLYTWISTER_ID;
}

export const polytwisterID = ref(getInitialPolytwisterID());
export const polytwisterDef = computed(() => {
  const result = database.findByID(polytwisterID.value);
  if (result === undefined) {
    return database.findByID(DEFAULT_POLYTWISTER_ID)!;
  }
  return result;
});

export const polytwister: Ref<Polytwister> = computed(() =>
  Polytwister.fromDef(polytwisterDef.value).normalized(),
);
export const polytwisterSymbol: Ref<PolytwisterSymbol> = computed(() =>
  PolytwisterSymbol.from(polytwisterDef.value.symbol),
);

watch(polytwisterID, (value) => {
  location.hash = `#${UNIFORM}${value}`;
});

export function next() {
  if (renderingAll.value) {
    return;
  }
  polytwisterID.value = database.getNextPolytwister(polytwisterID.value);
}

export function previous() {
  if (renderingAll.value) {
    return;
  }
  polytwisterID.value = database.getPreviousPolytwister(polytwisterID.value);
}

export function navigateTo(id: string) {
  if (database.has(id)) {
    polytwisterID.value = id;
  }
}

const randomHistory: string[] = [];

export function random() {
  if (randomHistory.length > 10) {
    randomHistory.shift();
  }
  randomHistory.push(polytwisterID.value);
  const allIDs = database.defs.map((def) => def.id());
  const validIDs = allIDs.filter((id) => randomHistory.indexOf(id) === -1);
  if (validIDs.length === 0) {
    polytwisterID.value = _.sample(allIDs)!;
  } else {
    polytwisterID.value = _.sample(validIDs)!;
  }
}

export const canvasSize: Ref<number> = ref(480);

// At initialization -- and only at initialization! -- there's a little offset so the user can see
// the twisty nature a bit better.
export const crossSectionW: Ref<number> = ref(0.02);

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

export const expandedView: Ref<boolean> = ref(false);
export function expandView() {
  expandedView.value = true;
}
export function exitExpandedView() {
  expandedView.value = false;
}

export enum Tab {
  Navigation,
  Twisters,
  Gallery,
}
export const tab: Ref<Tab> = ref(Tab.Navigation);
export function setTab(newTab: Tab) {
  tab.value = newTab;
}

export enum Theme {
  Dark,
  Light,
  Oldschool,
}

// Settings.
export const theme: Ref<Theme> = ref(Theme.Dark);
export const animationDuration: Ref<number> = ref(3);
export const devMode: Ref<boolean> = ref(false);

export const fillingMethod: Ref<FillingMethod> = ref(FillingMethod.Binary);

export const renderingAll: Ref<boolean> = ref(false);
export async function renderAll() {
  renderingAll.value = false;
  camera.reset();
  let zipWriter: zip.ZipWriter<Blob> | null = new zip.ZipWriter(
    new zip.BlobWriter("application/zip"),
    { keepOrder: false },
  );
  for (let id of database.ids()) {
    polytwisterID.value = id;
    const blob: Blob = await takeScreenshot();
    await zipWriter.add(
      id.replace(/\//g, "s") + ".png",
      new zip.BlobReader(blob),
    );
  }
  const url = URL.createObjectURL(await zipWriter.close());
  window.open(url);
  zipWriter = null;
  renderingAll.value = false;
}
