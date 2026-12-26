<script setup lang="ts">
import iconCamera from "@/assets/icons/camera.png";
import iconExpand from "@/assets/icons/expand.png";
import iconContract from "@/assets/icons/contract.png";
import iconLeft from "@/assets/icons/left.png";
import iconRight from "@/assets/icons/right.png";
import iconRandom from "@/assets/icons/random.png";
import iconStop from "@/assets/icons/stop.png";
import iconPause from "@/assets/icons/pause.png";
import iconPlus from "@/assets/icons/plus.png";
import iconMinus from "@/assets/icons/minus.png";
import iconHome from "@/assets/icons/home.png";
import iconPlay from "@/assets/icons/play.png";
import iconClose from "@/assets/icons/close.png";
import iconCheck from "@/assets/icons/check.png";
import iconGrid from "@/assets/icons/grid.png";
import iconList from "@/assets/icons/list.png";
import iconStar from "@/assets/icons/star.png";

const map = new Map();
map.set("home", iconHome);
map.set("add", iconPlus);
map.set("remove", iconMinus);
map.set("photo_camera", iconCamera);
map.set("open_in_full", iconExpand);
map.set("close_fullscreen", iconContract);
map.set("skip_next", iconRight);
map.set("skip_previous", iconLeft);
map.set("casino", iconRandom);
map.set("stop", iconStop);
map.set("play_arrow", iconPlay);
map.set("pause", iconPause);
map.set("repeat", iconCamera);
map.set("close", iconClose);
map.set("check", iconCheck);
map.set("grid_view", iconGrid);
map.set("list", iconList);
map.set("star", iconStar);

defineEmits<{ (e: "click"): void }>();
const props = defineProps<{
  icon?: string;
}>();

const iconSource = map.get(props.icon ?? "stop");
</script>

<template>
  <div class="material inline-block! oldschool:hidden!">
    {{ icon }}
  </div>
  <div class="hidden oldschool:block size-fit">
    <img :src="iconSource" class="block" />
  </div>
</template>
