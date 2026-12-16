<script setup lang="ts">
import { computed, ref } from "vue";
import TwisterOrbit from "@/components/TwisterOrbit.vue";
import * as globalState from "@/globalState";

const isRegular = computed(
  () => globalState.polytwisterDef.value.symbol.regular,
);
</script>

<template>
  <div class="flex flex-row justify-center h-full w-full p-8 gap-8">
    <TwisterOrbit
      :name="isRegular ? 'Twisters' : 'Twister type A'"
      :orbit="0"
    />
    <TwisterOrbit name="Twister type B" :orbit="1" v-if="!isRegular" />
  </div>
</template>
