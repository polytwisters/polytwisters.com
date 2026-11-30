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
    &pm;[<em>{{ leftGroupLetter }}</em
    ><sub>{{ leftGroupSubscript }}</sub> &times; <em>S</em><sup>1</sup>]
  </div>
</template>
