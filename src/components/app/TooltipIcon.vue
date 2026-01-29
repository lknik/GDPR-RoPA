<script setup>
import Tooltip from './Tooltip.vue'

defineProps({
  text: { type: String, required: true }
})
</script>

<template>
  <Tooltip :text="text">
    <button class="c-tip" type="button" aria-label="Help">?</button>
  </Tooltip>
</template>
