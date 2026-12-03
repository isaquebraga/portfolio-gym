<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import {
  W,
  H,
  andavel,
  aparelhoNoTile,
  areaDaPeca,
  caminho,
  carregarSprites,
  desenhar,
  inicio,
  pecaDoAparelho,
  pecas,
  telaParaTile,
  type AparelhoId,
  type Tile,
} from '../game/sala'

const props = defineProps<{ ativo: AparelhoId | null; vistos: AparelhoId[] }>()
const emit = defineEmits<{ chegou: [id: AparelhoId | null] }>()

const canvas = ref<HTMLCanvasElement>()

// quanto tempo leva pra andar um tile, em ms
const PASSO = 150

let tile: Tile = [...inicio]
let anim: { de: Tile; para: Tile; inicio: number } | null = null
let rota: Tile[] = []
let destino: Tile | null = null
let ondeEstou: AparelhoId | null = null
let raf = 0
let sprites = new Map<string, HTMLImageElement>()

// de onde sai a próxima rota: se tá no meio de um passo, conta a partir de onde ele vai parar
const pontoDePartida = (): Tile => (anim ? anim.para : tile)

function irPara(alvo: Tile) {
  rota = caminho(pontoDePartida(), alvo)
  destino = rota.length ? alvo : null
}

function irAoAparelho(id: AparelhoId) {
  const p = pecaDoAparelho(id)
  if (p.usa) irPara(p.usa)
}

// um passo só, usado pelo teclado e pelos botões de seta
function andar(dx: number, dy: number) {
  if (anim) return
  const prox: Tile = [tile[0] + dx, tile[1] + dy]
  if (!andavel(...prox)) return
  rota = [prox]
  destino = null
}

function clicou(e: PointerEvent) {
  // o canvas usa object-fit contain, então desconta as bordas vazias antes de converter
  const r = canvas.value!.getBoundingClientRect()
  const escala = Math.min(r.width / W, r.height / H)
  const sx = (e.clientX - r.left - (r.width - W * escala) / 2) / escala
  const sy = (e.clientY - r.top - (r.height - H * escala) / 2) / escala

  // primeiro vê se clicou num aparelho (o desenho dele sobe acima do piso)
  for (const p of [...pecas].reverse()) {
    if (!p.aparelho) continue
    const a = areaDaPeca(p)
    if (sx >= a.x && sx <= a.x + a.w && sy >= a.y && sy <= a.y + a.h) return irAoAparelho(p.aparelho)
  }

  const [tx, ty] = telaParaTile(sx, sy)
  const noTile = pecas.find((p) => p.x === tx && p.y === ty && p.aparelho)
  if (noTile?.aparelho) return irAoAparelho(noTile.aparelho)
  if (andavel(tx, ty)) irPara([tx, ty])
}

const teclas: Record<string, Tile> = {
  ArrowUp: [0, -1],
  w: [0, -1],
  ArrowRight: [1, 0],
  d: [1, 0],
  ArrowDown: [0, 1],
  s: [0, 1],
  ArrowLeft: [-1, 0],
  a: [-1, 0],
}

function tecla(e: KeyboardEvent) {
  const d = teclas[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  if (!d) return
  e.preventDefault()
  andar(...d)
}

function loop(agora: number) {
  // terminou o passo atual?
  if (anim && agora - anim.inicio >= PASSO) {
    tile = anim.para
    anim = null
    if (!rota.length) {
      destino = null
      ondeEstou = aparelhoNoTile(...tile)
      emit('chegou', ondeEstou)
    }
  }
  // começa o próximo passo da rota
  if (!anim && rota.length) {
    if (ondeEstou) {
      ondeEstou = null
      emit('chegou', null)
    }
    anim = { de: tile, para: rota.shift()!, inicio: agora }
  }

  let bx = tile[0]
  let by = tile[1]
  let passo = 0
  if (anim) {
    const t = Math.min((agora - anim.inicio) / PASSO, 1)
    bx = anim.de[0] + (anim.para[0] - anim.de[0]) * t
    by = anim.de[1] + (anim.para[1] - anim.de[1]) * t
    passo = t < 0.5 ? 1 : 2
  }

  const ctx = canvas.value?.getContext('2d')
  if (ctx) desenhar(ctx, sprites, { boneco: { x: bx, y: by, passo }, ativo: props.ativo, vistos: props.vistos, destino, agora })
  raf = requestAnimationFrame(loop)
}

onMounted(async () => {
  window.addEventListener('keydown', tecla)
  sprites = await carregarSprites()
  raf = requestAnimationFrame(loop)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', tecla)
  cancelAnimationFrame(raf)
})

defineExpose({ irAoAparelho, andar })
</script>

<template>
  <canvas
    ref="canvas"
    class="room"
    :width="W"
    :height="H"
    aria-label="Sala da academia. Ande com as setas ou clique num aparelho."
    @pointerdown="clicou"
  />
</template>

<style scoped>
.room {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  image-rendering: pixelated;
  cursor: pointer;
  touch-action: manipulation;
}
</style>
