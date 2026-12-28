<template>
  <svg
    class="product-artwork"
    :style="{ backgroundColor: palette[0], color: palette[1] }"
    viewBox="0 0 260 160"
    aria-hidden="true"
    focusable="false"
  >
    <ellipse cx="130" cy="135" rx="65" ry="7" fill="currentColor" opacity=".1" />
    <g fill="currentColor">
      <circle cx="65" cy="54" r="3" opacity=".4" />
      <circle cx="201" cy="105" r="2.5" opacity=".5" />
      <path d="M185 20q1 9 9 10-8 1-9 10-1-9-9-10 8-1 9-10M53 91q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7" opacity=".7" />
    </g>
    <!-- 用相同的三个面组合高盒、扁盒和方盒。 -->
    <g :transform="shape" fill="currentColor" stroke-linejoin="round">
      <path d="M130 24 184 50V108L130 134 76 108V50Z" fill="white" />
      <path d="M76 50 130 24 184 50 130 76Z" opacity=".28" />
      <path d="M76 50 130 76V134L76 108Z" opacity=".65" />
      <path d="M130 76 184 50V108L130 134Z" opacity=".95" />
      <path d="M97 40 110 34 164 60V81L157 79 151 87V66Z" fill="#fff" opacity=".87" />
      <g v-if="variant % 2" fill="white" opacity=".85">
        <path d="M97 60 110 66V124L97 118Z" />
        <path d="M97 60 151 34 164 40 110 66Z" />
      </g>
      <g v-else transform="matrix(1 .48 0 1 85 78)">
        <rect width="26" height="21" rx="3" fill="white" />
        <path d="M5 7H21M5 12H15" stroke="currentColor" stroke-width="2.5" />
      </g>
      <path d="M162 109 176 102" stroke="white" stroke-width="3" stroke-linecap="round" opacity=".75" />
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ id: [Number, String] })
const palettes = [
  ['#fff1e6', '#d67739'],
  ['#eeedff', '#6054d8'],
  ['#e3f7f3', '#20968c'],
  ['#e9f2ff', '#477cd2'],
]
const variant = computed(() => Math.abs(parseInt(props.id, 10) || 0) % palettes.length)
const palette = computed(() => palettes[variant.value])
const shape = computed(() => [
  'translate(0 32) scale(1 .76)',
  'translate(0 0)',
  'translate(23 0) scale(.82 1)',
  'translate(-13 27) scale(1.1 .8)',
][variant.value])
</script>

<style scoped>
.product-artwork {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
}
</style>
