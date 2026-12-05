<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import spinSheet from '../assets/sprites/dumbbells_spin.png'
import { ui } from '../i18n'
import { destravar, somCarregado, somCarregando, somLigado } from '../game/som'
import { voltou } from '../game/progresso'

const props = withDefaults(
  defineProps<{
    name?: string
    /** quanto tempo a tela de entrada fica no mínimo, em ms */
    minDuration?: number
  }>(),
  { name: 'ISAQUE BRAGA', minDuration: 2600 },
)

const emit = defineEmits<{ done: [] }>()

const progress = ref(0)
const leaving = ref(false)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
// o navegador só deixa tocar som depois de um clique, então com som ligado a intro espera o start
// quem deixou o som desligado entra direto
const esperando = ref(somLigado.value)
// no celular não tem tecla, então a dica fala em tocar na tela
// hover none pega só aparelho em que o toque é o jeito principal, notebook com tela de toque fica de fora
const toque = matchMedia('(hover: none)').matches

let raf = 0
let doneTimer = 0
let assetsReady = false

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = src
  })
}

function carregar() {
  // quem já veio antes não precisa esperar a barra toda de novo
  const duration = reducedMotion ? 800 : voltou ? 900 : props.minDuration
  const start = performance.now()
  let ultimoBip = 0

  const tick = (now: number) => {
    const t = Math.min((now - start) / duration, 1)
    // começa devagar, acelera no meio e freia no final
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
    // segura em 99 enquanto fontes e sprite não terminaram de carregar
    progress.value = Math.floor(eased * (assetsReady ? 100 : 99))

    // um bip a cada 5%, o de 100 é o acorde de pronto
    const bip = Math.floor(progress.value / 5)
    if (bip > ultimoBip && bip < 20) somCarregando(bip)
    ultimoBip = Math.max(ultimoBip, bip)

    if (t >= 1 && assetsReady) {
      progress.value = 100
      somCarregado()
      leaving.value = true
      doneTimer = window.setTimeout(() => emit('done'), reducedMotion ? 400 : 1750)
      return
    }
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

// a barra começa na hora e o áudio liga em paralelo, sem esperar ele
// antes ela esperava o áudio, e no celular isso travava até um segundo toque
function comecar() {
  if (!esperando.value) return
  esperando.value = false
  tirarEscuta()
  destravar()
  carregar()
}

// no celular o navegador só libera o áudio quando o dedo sai da tela, por isso pointerup e não pointerdown
function tirarEscuta() {
  window.removeEventListener('pointerup', comecar)
  window.removeEventListener('keydown', comecar)
}

onMounted(() => {
  // já vai carregando as coisas enquanto espera o start
  Promise.all([document.fonts.ready, loadImage(spinSheet)]).then(() => (assetsReady = true))

  if (!esperando.value) return carregar()
  // qualquer clique ou tecla serve, não precisa acertar o botão
  window.addEventListener('pointerup', comecar)
  window.addEventListener('keydown', comecar)
})

onBeforeUnmount(() => {
  tirarEscuta()
  cancelAnimationFrame(raf)
  clearTimeout(doneTimer)
})
</script>

<template>
  <div
    class="intro"
    :class="{ leaving, reduced: reducedMotion }"
    role="status"
    aria-live="polite"
    :aria-label="ui.carregando(progress)"
  >
    <div class="screen">
      <header class="top">
        <span>PORTFOLIO GYM</span>
        <span class="blink">{{ ui.aquecendo }}</span>
      </header>

      <div class="meio">
        <div class="spinner" :style="{ backgroundImage: `url(${spinSheet})` }" aria-hidden="true" />
        <!-- some assim que a pessoa aperta, aí a barra começa a encher -->
        <button v-if="esperando" class="start">
          <span class="pisca">{{ ui.start }}</span>
          <small>{{ toque ? ui.startDicaToque : ui.startDica }}</small>
        </button>
      </div>

      <footer class="bottom">
        <div class="who">
          <h1 class="name" :aria-label="name">
            <span
              v-for="(ch, i) in name"
              :key="i"
              class="char"
              :style="{ animationDelay: `${150 + i * 45}ms` }"
              aria-hidden="true"
              >{{ ch === ' ' ? ' ' : ch }}</span
            >
          </h1>
          <p class="role">{{ ui.cargoCurto }}</p>
        </div>
        <div class="counter" aria-hidden="true">{{ progress }}%</div>
      </footer>

      <div class="bar" aria-hidden="true">
        <div class="fill" :style="{ transform: `scaleX(${progress / 100})` }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.intro {
  position: fixed;
  inset: 0;
  z-index: 100;
  pointer-events: none;
}

.screen {
  position: absolute;
  inset: 0;
  background: var(--bg);
  pointer-events: auto;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(16px, 3vw, 40px);
  overflow: hidden;
}

/* saída: o texto e os halteres somem, aí abre um buraco com formato de halter
   no meio da tela e ele vai crescendo até mostrar o site inteiro */
.top,
.bottom,
.bar {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.leaving .top {
  opacity: 0;
  transform: translateY(-12px);
}
.leaving .bottom,
.leaving .bar {
  opacity: 0;
  transform: translateY(12px);
}
.leaving .spinner {
  transform: scale(0.4);
  opacity: 0;
  transition:
    transform 0.3s ease-in,
    opacity 0.3s ease-in;
}
.leaving .screen {
  pointer-events: none;
  /* a tela inteira menos o halter, por isso o exclude */
  -webkit-mask:
    linear-gradient(#000 0 0),
    url('../assets/hole-dumbbell.svg') center / 0 auto no-repeat;
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#000 0 0),
    url('../assets/hole-dumbbell.svg') center / 0 auto no-repeat;
  mask-composite: exclude;
  animation: hole 1.4s 0.3s forwards;
}

@keyframes hole {
  0% {
    -webkit-mask-size: 100% 100%, 0 auto;
    mask-size: 100% 100%, 0 auto;
    animation-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  /* aparece do tamanho dos halteres, com um pulinho */
  25% {
    -webkit-mask-size: 100% 100%, 34vmin auto;
    mask-size: 100% 100%, 34vmin auto;
  }
  /* segura um instante antes de crescer */
  40% {
    -webkit-mask-size: 100% 100%, 34vmin auto;
    mask-size: 100% 100%, 34vmin auto;
    animation-timing-function: cubic-bezier(0.7, 0, 0.84, 0);
  }
  /* a barra do halter tem uns 28% da altura, então precisa ficar enorme pra cobrir a tela */
  100% {
    -webkit-mask-size: 100% 100%, 450vmax auto;
    mask-size: 100% 100%, 450vmax auto;
  }
}

/* com "reduzir movimento" ligado não tem buraco crescendo, a tela só some */
.reduced .screen {
  transition: opacity 0.4s;
}
.reduced.leaving .screen {
  -webkit-mask: none;
  mask: none;
  animation: none;
  opacity: 0;
}

/* topo */
.top {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-title);
  font-size: 10px;
  letter-spacing: 1px;
  color: var(--text);
  opacity: 0.55;
}
.blink {
  color: var(--accent);
  animation: blink 1s steps(2, start) infinite;
}

/* meio da tela: halteres e, antes de começar, o start embaixo deles */
.meio {
  place-self: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.start {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
}
.start .pisca {
  display: flex;
  align-items: center;
  gap: 0.9em;
  font: clamp(12px, 1.6vw, 18px) / 1 var(--font-title);
  color: var(--second);
  text-shadow: 3px 3px 0 #0b0908;
  animation: blink 1s steps(2, start) infinite;
}
/* setinhas feitas no css, os caracteres ▶ ◀ não existem na fonte de pixel e ficavam desalinhados */
.start .pisca::before,
.start .pisca::after {
  content: '';
  width: 0.6em;
  height: 0.7em;
  background: currentColor;
}
.start .pisca::before {
  clip-path: polygon(0 0, 100% 50%, 0 100%);
}
.start .pisca::after {
  clip-path: polygon(100% 0, 0 50%, 100% 100%);
}
.start small {
  font-size: 20px;
  opacity: 0.55;
}
.start:focus-visible {
  outline: 2px dashed var(--accent);
  outline-offset: 4px;
}

/* halteres girando: sprite de 8 quadros (64x64 cada) */
.spinner {
  --scale: 4;
  --frame: calc(64px * var(--scale));
  width: var(--frame);
  height: var(--frame);
  background-repeat: no-repeat;
  background-size: calc(var(--frame) * 8) var(--frame);
  image-rendering: pixelated;
  animation: spin 0.8s steps(8) infinite;
}

/* rodapé: nome à esquerda, contador à direita */
.bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.name {
  font-family: var(--font-title);
  font-weight: 400;
  font-size: clamp(22px, 5.5vw, 72px);
  line-height: 1.1;
  color: var(--text);
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
}
.char {
  display: inline-block;
  transform: translateY(110%);
  animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
.role {
  font-size: clamp(20px, 2vw, 28px);
  color: var(--accent);
  margin-top: 6px;
}
.counter {
  font-family: var(--font-title);
  font-size: clamp(14px, 2.2vw, 28px);
  color: var(--accent);
  white-space: nowrap;
}

/* barra de progresso fininha no pé da tela */
.bar {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 6px;
  background: var(--panel);
}
.fill {
  height: 100%;
  background: var(--accent);
  transform-origin: left;
}

@media (max-width: 600px) {
  .spinner {
    --scale: 3;
  }
}

@keyframes spin {
  to {
    background-position-x: calc(var(--frame) * -8);
  }
}
@keyframes rise {
  to {
    transform: translateY(0);
  }
}
@keyframes blink {
  to {
    visibility: hidden;
  }
}

@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 1.6s;
  }
  .char {
    animation: none;
    transform: none;
  }
}
</style>
