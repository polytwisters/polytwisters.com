<script setup lang="ts">
import { computed, toRef } from "vue";
import { SymmetrySymbol, SymmetryKind } from "@/symbol";

let props = defineProps<{ symmetryGroup: SymmetrySymbol }>();
const symmetryGroup = toRef(() => props.symmetryGroup);

const leftGroupLetter = computed(() =>
  symmetryGroup.value.kind === SymmetryKind.Dihedral
    ? "D"
    : symmetryGroup.value.kind === SymmetryKind.Tetrahedral
      ? "T"
      : symmetryGroup.value.kind === SymmetryKind.Octahedral
        ? "O"
        : "I",
);

const leftGroupSubscript = computed(() =>
  symmetryGroup.value.kind === SymmetryKind.Dihedral
    ? "2·" + symmetryGroup.value.n.toString()
    : "",
);
</script>

<template>
  <div>
    &pm;[{{ leftGroupLetter }}<sub>{{ leftGroupSubscript }}</sub>
    &times; S<sup>1</sup>]
  </div>
</template>
