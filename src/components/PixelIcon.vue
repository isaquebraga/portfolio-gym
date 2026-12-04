<script setup lang="ts">
import { computed } from 'vue'
import { iconesPixel, type IconePixel } from '../data/iconesPixel'

const props = defineProps<{ nome: IconePixel }>()

// junta os pixels pintados seguidos de cada linha num retângulo só, fica bem menos elemento no svg
const desenho = computed(() => {
  const mapa = iconesPixel[props.nome]
  const rects: { x: number; y: number; w: number }[] = []
  mapa.forEach((linha, y) => {
    for (const m of linha.matchAll(/#+/g)) rects.push({ x: m.index!, y, w: m[0].length })
  })
  return { w: mapa[0].length, h: mapa.length, rects }
})
</script>

<template>
  <svg
    class="pixel-icon"
    :viewBox="`0 0 ${desenho.w} ${desenho.h}`"
    :width="desenho.w * 1.25"
    :height="desenho.h * 1.25"
    aria-hidden="true"
    shape-rendering="crispEdges"
  >
    <rect v-for="(r, i) in desenho.rects" :key="i" :x="r.x" :y="r.y" :width="r.w" height="1" fill="currentColor" />
  </svg>
</template>
