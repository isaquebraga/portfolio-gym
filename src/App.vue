<script setup lang="ts">
import { ref } from 'vue'
import IntroLoader from './components/IntroLoader.vue'
import GameScreen from './components/GameScreen.vue'

const showIntro = ref(true)
</script>

<template>
  <IntroLoader v-if="showIntro" @done="showIntro = false" />
  <GameScreen :pronto="!showIntro" />
</template>
