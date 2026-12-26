<script setup lang="ts">
import { watch } from "vue";
import * as globalState from "@/globalState";
import { tab, setTab, Tab } from "@/globalState";
import { Theme } from "@/globalState";

import MainViewer from "@/components/MainViewer.vue";
import PolytwisterTable from "@/components/PolytwisterTable.vue";
import Gallery from "@/components/Gallery.vue";
import WSlider from "@/components/WSlider.vue";
import TopBar from "@/components/TopBar.vue";
import MainViewerControls from "@/components/MainViewerControls.vue";
import TwisterCrossSections from "@/components/TwisterCrossSections.vue";
import InfoBox from "@/components/InfoBox.vue";
import Icon from "./components/Icon.vue";

const devMode = globalState.devMode;

watch(
  globalState.theme,
  (newValue) => {
    const classes = document.documentElement.classList;
    for (let token of ["modern", "light", "oldschool"]) {
      classes.remove(token);
    }
    if (newValue === Theme.Oldschool) {
      classes.add("oldschool");
    } else {
      classes.add("modern");
      if (newValue === Theme.Light) {
        classes.add("light");
      }
    }
  },
  { immediate: true },
);

const crossSectionW = globalState.crossSectionW;

const expandedView = globalState.expandedView;
</script>

<template>
  <div
    class="w-screen h-screen grid grid-rows-[min-content_minmax(0,1fr)] panel gap-1"
    v-if="expandedView"
  >
    <MainViewerControls />
    <MainViewer />
    <WSlider v-model="crossSectionW" />
  </div>
  <div
    class="w-screen h-screen grid grid-cols-1 grid-rows-[min-content_min-content_minmax(0,1fr)] md:grid-cols-2 md:grid-rows-[min-content_minmax(0,1fr)]"
    v-else
  >
    <div class="panel md:col-span-2 oldschool:bg-(--color-active)">
      <TopBar />
    </div>

    <div class="panel md:order-3 grid grid-rows-[min-content_minmax(0,1fr)]">
      <InfoBox />
      <div
        class="hidden md:grid grid-rows-[min-content_minmax(0,1fr)] relative"
      >
        <nav>
          <ul class="flex flex-row font-ui">
            <li
              :class="{ active: tab === Tab.Gallery, tab: true }"
              @click="setTab(Tab.Gallery)"
            >
              <Icon icon="grid_view" />
              <span>Gallery</span>
            </li>
            <li
              :class="{
                active: tab === Tab.Navigation,
                tab: true,
              }"
              @click="setTab(Tab.Navigation)"
            >
              <Icon icon="list" />
              <span>List</span>
            </li>
            <li
              :class="{ active: tab === Tab.Twisters, tab: true }"
              @click="setTab(Tab.Twisters)"
            >
              <Icon icon="star" />
              <span>Twisters</span>
            </li>
          </ul>
        </nav>
        <TwisterCrossSections v-if="tab === Tab.Twisters" />
        <PolytwisterTable v-if="tab === Tab.Navigation" />
        <Gallery v-if="tab === Tab.Gallery" />
      </div>
    </div>

    <div
      class="panel md:row-span-2 grid grid-cols-1 grid-rows-[min-content_minmax(0,1fr)_min-content] gap-1"
    >
      <MainViewerControls />
      <MainViewer />
      <WSlider v-model="crossSectionW" />
    </div>
  </div>
</template>

<style>
@import "@/style.css";

.tab {
  @apply cursor-pointer flex flex-row items-center gap-1 p-1 bg-(--color-primary);
}

.tab.active {
  @apply bg-(--color-active);
}
</style>
