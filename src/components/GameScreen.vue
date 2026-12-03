<script setup lang="ts">
import { ref } from 'vue'
import RoomCanvas from './RoomCanvas.vue'
import TerminalPanel from './TerminalPanel.vue'
import { aparelhos } from '../data/aparelhos'
import type { AparelhoId } from '../game/sala'

const sala = ref<InstanceType<typeof RoomCanvas>>()
// ativo = aparelho onde o boneco tá agora (acende na sala)
// painel = seção aberta no terminal, continua lá mesmo se o boneco sair andando
const ativo = ref<AparelhoId | null>(null)
const painel = ref<AparelhoId | null>(null)
const vistos = ref<AparelhoId[]>([])
const toast = ref('')
let toastTimer = 0

const total = aparelhos.length

function mostrar(id: AparelhoId) {
  painel.value = id
  if (vistos.value.includes(id)) return
  vistos.value.push(id)
  const a = aparelhos.find((x) => x.id === id)!
  avisar(vistos.value.length === total ? 'TREINO COMPLETO! 5/5' : `+1 APARELHO · ${a.secao.toUpperCase()}`)
}

function avisar(msg: string) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toast.value = ''), 1800)
}

function chegou(id: AparelhoId | null) {
  ativo.value = id
  if (id) mostrar(id)
}

// pelo menu o painel já troca na hora e o boneco vai andando até lá
function escolher(id: AparelhoId) {
  mostrar(id)
  sala.value?.irAoAparelho(id)
}

// os botões de seta seguem as diagonais do piso isométrico
const setas: { label: string; d: [number, number]; nome: string }[] = [
  { label: '↖', d: [-1, 0], nome: 'cima e esquerda' },
  { label: '↗', d: [0, -1], nome: 'cima e direita' },
  { label: '↙', d: [0, 1], nome: 'baixo e esquerda' },
  { label: '↘', d: [1, 0], nome: 'baixo e direita' },
]
</script>

<template>
  <main class="game">
    <div class="stage">
      <RoomCanvas ref="sala" :ativo="ativo" :vistos="vistos" @chegou="chegou" />

      <header class="hud">
        <h1 class="name">ISAQUE BRAGA</h1>
        <div class="role">Desenvolvedor Full Stack</div>
        <div class="treino" :aria-label="`Treino do dia: ${vistos.length} de ${total}`">
          Treino do dia&nbsp;<i v-for="n in total" :key="n" :class="{ on: n <= vistos.length }" />&nbsp;{{ vistos.length }}/{{ total }}
        </div>
      </header>

      <Transition name="toast">
        <div v-if="toast" class="toast" role="status">{{ toast }}</div>
      </Transition>

      <div class="pad">
        <button v-for="s in setas" :key="s.label" :aria-label="`Andar pra ${s.nome}`" @click="sala?.andar(...s.d)">
          {{ s.label }}
        </button>
      </div>
      <div class="hint">setas ou WASD pra andar · clique num aparelho</div>
    </div>

    <TerminalPanel :painel="painel" :vistos="vistos" @escolher="escolher" />
  </main>
</template>

<style scoped>
.game {
  height: 100vh;
  display: grid;
  grid-template-columns: 1fr 420px;
}

.stage {
  position: relative;
  overflow: hidden;
  background: radial-gradient(circle at 50% 45%, #2a1f18 0, var(--bg) 70%);
}

.hud {
  position: absolute;
  top: 20px;
  left: 24px;
  pointer-events: none;
}
.name {
  font: 14px var(--font-title);
  font-weight: 400;
}
.role {
  color: var(--accent);
  margin-top: 4px;
}
.treino {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 19px;
  margin-top: 4px;
}
.treino i {
  width: 18px;
  height: 12px;
  border: 2px solid var(--accent);
}
.treino i.on {
  background: var(--accent);
}

.toast {
  position: absolute;
  top: 20px;
  right: 24px;
  background: var(--second);
  color: var(--bg);
  font: 10px var(--font-title);
  padding: 10px 12px;
  box-shadow: 4px 4px 0 #0b0908;
  pointer-events: none;
}
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.pad {
  position: absolute;
  left: 24px;
  bottom: 20px;
  display: grid;
  grid-template-columns: repeat(2, 36px);
  gap: 4px;
}
.pad button {
  height: 36px;
  border: 2px solid #3a2a1f;
  background: var(--panel);
  font: 12px var(--font-title);
}
.pad button:active {
  background: var(--accent);
  color: var(--bg);
}
.hint {
  position: absolute;
  right: 24px;
  bottom: 20px;
  font-size: 18px;
  opacity: 0.55;
}

/* no celular a sala fica em cima e o terminal embaixo, rolando a página */
@media (max-width: 900px) {
  .game {
    height: auto;
    grid-template-columns: 1fr;
  }
  .stage {
    height: 62vh;
    min-height: 360px;
  }
  .hint {
    display: none;
  }
  .pad {
    right: 16px;
    left: auto;
    grid-template-columns: repeat(2, 48px);
  }
  .pad button {
    height: 48px;
  }
  .toast {
    top: auto;
    bottom: 20px;
    left: 16px;
    right: auto;
  }
}
</style>
