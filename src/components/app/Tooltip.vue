<script setup>
const props = defineProps({
  text: { type: String, required: true },
  placement: { type: String, default: 'top' }
})

const placementClass = `c-tooltip-${props.placement}`
</script>

<template>
  <span class="c-tooltip-wrap" :class="placementClass">
    <slot />
    <span class="c-tooltip-bubble" role="tooltip">{{ text }}</span>
  </span>
</template>
