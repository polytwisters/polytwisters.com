<script setup lang="ts">
import { Theme, theme, animationDuration, devMode } from "@/globalState";
import { renderAll, renderAnimation } from "@/screenshot";
import Button from "./Button.vue";

defineEmits<{
  (e: "close"): void;
}>();
</script>

<template>
  <article>
    <h1>Settings</h1>

    <div class="my-5 flex gap-2">
      Animation duration:
      <input
        type="number"
        min="1"
        max="10"
        step="0.01"
        v-model.number="animationDuration"
      />
      seconds
    </div>

    <div class="my-5 flex gap-5">
      <label class="text-bold" for="theme-selector">UI theme:</label>
      <div class="flex gap-1">
        <input type="radio" id="dark" :value="Theme.Dark" v-model="theme" />
        <label for="dark">Dark</label>
      </div>
      <div class="flex gap-1">
        <input type="radio" id="light" :value="Theme.Light" v-model="theme" />
        <label for="light">Light</label>
      </div>
      <div class="flex gap-1">
        <input
          type="radio"
          id="oldschool"
          :value="Theme.Oldschool"
          v-model="theme"
        />
        <label for="oldschool">Oldschool</label>
      </div>
    </div>

    <div class="my-5 flex gap-2">
      <input type="checkbox" id="dev-mode" v-model="devMode" />
      <label for="dev-mode"> Enable development features </label>
    </div>

    <div class="my-5 flex gap-2" v-if="devMode">
      <Button @click="renderAnimation" text="Render animation" />
      <Button @click="renderAll" text="Render thumbnails" />
    </div>

    <Button icon="check" text="Done" close-modal="settings-modal" />
  </article>
</template>
