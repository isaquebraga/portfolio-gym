<script setup lang="ts">
import { ref } from 'vue'
import IntroLoader from './components/IntroLoader.vue'

const showIntro = ref(true)
</script>

<template>
  <IntroLoader v-if="showIntro" @done="showIntro = false" />

  <!-- provisório, aqui vai entrar a academia com o jogo e o painel do terminal -->
  <main class="site">
    <p class="kicker">&gt; TERMINAL // PORTFOLIO GYM</p>
    <h1>BEM-VINDO À ACADEMIA</h1>
    <p class="lead">A sala de treino vem no próximo passo.</p>
  </main>
</template>

<style scoped>
.site {
  min-height: 100vh;
  display: grid;
  place-content: center;
  gap: 16px;
  text-align: center;
  padding: 24px;
}
.kicker {
  font-family: var(--font-title);
  font-size: 10px;
  color: var(--accent);
}
h1 {
  font-family: var(--font-title);
  font-weight: 400;
  font-size: clamp(18px, 3vw, 32px);
}
.lead {
  opacity: 0.7;
}
</style>
