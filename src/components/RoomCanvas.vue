<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  W,
  H,
  acoes,
  andavel,
  aparelhoNoTile,
  caminho,
  carregarSprites,
  desenhar,
  entrada,
  inicio,
  letreiroApagado,
  noPoster,
  pecaDoAparelho,
  pecaNoPonto,
  telaParaTile,
  type AparelhoId,
  type Direcao,
  type Tile,
  viradoPara,
} from '../game/sala'
import type { Lado } from '../game/boneco'
import { DURACAO, folha, pancadas, quadroAlongando, type Acao, type Dir } from '../game/folhaBoneco'
import { somAlongar, somHeadshot, somLetreiro, somPasso, somSegredo, somSoco } from '../game/som'
import { nomes, ui } from '../i18n'

const props = defineProps<{ ativo: AparelhoId | null; vistos: AparelhoId[]; pronto: boolean }>()
const emit = defineEmits<{ chegou: [id: AparelhoId | null]; segredo: [tipo: 'konami' | 'headshot'] }>()

const canvas = ref<HTMLCanvasElement>()
const hover = ref<AparelhoId | null>(null)

// quanto tempo leva pra andar um tile no clique, em ms
const PASSO = 170
// velocidade andando pelas setas, em px da tela por segundo
const VELOCIDADE = 200
// meia largura do boneco em tiles, pra ele não entrar dentro dos aparelhos
const RAIO = 0.3

// posição em tiles, mas pode ficar quebrada porque as setas andam livre pelo piso
let pos: Tile = [...inicio]
let anim: { de: Tile; para: Tile; inicio: number } | null = null
let peloTeclado = false
let ultimoQuadro = 0
let rota: Tile[] = []
let destino: Tile | null = null
let ondeEstou: AparelhoId | null = null
let lado: Lado = 'frente'
let dir: Dir = 'baixo'
let andouDesde = 0
let parouDesde = 0
// pra tocar o som só na virada: passo novo ou neon apagando
let ultimoPe = -1
let neonApagado = false
let ultimaFalha = 0
let ultimoAlonga = -1
let raf = 0
// soco no saco ou corrida na esteira acontecendo agora
let acao: { tipo: Acao['tipo']; inicio: number } | null = null
let ultimoSomAcao = -1
// easter eggs: o código konami faz uma festa e cinco cliques no pôster trocam ele por um alvo
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const FESTA = 2600
let teclasDigitadas: string[] = []
let festaDesde = -Infinity
let cliquesPoster = 0
let ultimoCliquePoster = 0
let alvoAte = 0
// quando ele pega a carta do correio, pra animação dela saindo
let cartaPegaEm = -Infinity
watch(
  () => props.vistos.includes('contato'),
  (viu, antes) => {
    if (viu && !antes) cartaPegaEm = performance.now()
  },
)
// no celular a plaquinha fala em tocar em vez de apertar E
// começa pelo jeito principal de usar o aparelho e depois segue o último que a pessoa usou,
// assim notebook com tela de toque mostra o E pra quem tá no teclado
let toque = matchMedia('(hover: none)').matches
let sprites = new Map<string, HTMLImageElement>()

// direções seguradas agora (teclado e botões da tela juntos)
const seguradas = new Set<Direcao>()

const arredondar = (t: Tile): Tile => [Math.round(t[0]), Math.round(t[1])]
const pontoDePartida = (): Tile => (anim ? anim.para : arredondar(pos))

// onde o boneco tá nesse instante, contando o meio do passo
function posAgora(agora: number): Tile {
  if (!anim) return pos
  const t = Math.min((agora - anim.inicio) / PASSO, 1)
  return [anim.de[0] + (anim.para[0] - anim.de[0]) * t, anim.de[1] + (anim.para[1] - anim.de[1]) * t]
}

// cabe ali? olha os quatro cantos do boneco
function livre(x: number, y: number) {
  for (const ax of [x - RAIO, x + RAIO]) for (const ay of [y - RAIO, y + RAIO]) if (!andavel(Math.round(ax), Math.round(ay))) return false
  return true
}

function saiuDoAparelho() {
  if (!ondeEstou) return
  ondeEstou = null
  emit('chegou', null)
}

function parou() {
  // chegou da entrada, vira de frente pra quem tá vendo
  if (entrando) {
    entrando = false
    dir = 'baixo'
    lado = 'frente'
  }
  destino = null
  ondeEstou = aparelhoNoTile(...arredondar(pos))
  // na primeira vez num aparelho que dá pra usar ele já mostra o que faz, depois é com E ou tocando
  const primeiraVez = ondeEstou && !props.vistos.includes(ondeEstou)
  emit('chegou', ondeEstou)
  if (primeiraVez) usar()
}

// usa o aparelho onde ele tá parado, se for um dos que têm animação
function usar() {
  if (!ondeEstou || anim || rota.length || seguradas.size) return false
  const tipo = acoes[ondeEstou]
  if (!tipo) return false
  dir = viradoPara(ondeEstou)
  acao = { tipo, inicio: performance.now() }
  ultimoSomAcao = -1
  return true
}

function irPara(alvo: Tile) {
  acao = null
  mexeu = true
  entrando = false
  rota = caminho(pontoDePartida(), alvo)
  destino = rota.length ? alvo : null
}

function irAoAparelho(id: AparelhoId) {
  const p = pecaDoAparelho(id)
  if (p.usa) irPara(p.usa)
}

// quando a intro some ele entra andando, a não ser que a pessoa já tenha mexido nele
let mexeu = false
let entrando = false
function entrar() {
  if (mexeu) return
  rota = caminho(pontoDePartida(), entrada)
  entrando = true
}
watch(
  () => props.pronto,
  (v) => v && entrar(),
  { immediate: true },
)

function segurar(d: Direcao) {
  seguradas.add(d)
  acao = null
  mexeu = true
  entrando = false
  // teclado assume o controle e cancela o caminho do clique
  rota = []
  destino = null
}
function soltar(d: Direcao) {
  seguradas.delete(d)
}

// as setas andam livre na direção da tela, então duas juntas dão uma diagonal de 45° de verdade
// em vez de seguir a linha do piso, que é bem mais deitada
function andarPelasSetas(dt: number) {
  const vx = (seguradas.has('dir') ? 1 : 0) - (seguradas.has('esq') ? 1 : 0)
  const vy = (seguradas.has('baixo') ? 1 : 0) - (seguradas.has('cima') ? 1 : 0)
  if (!vx && !vy) return false
  const passo = (VELOCIDADE * dt) / 1000 / Math.hypot(vx, vy)
  // px da tela pra tiles, é a conta do iso ao contrário (tile tem 64 x 32)
  const a = (vx * passo) / 32
  const b = (vy * passo) / 16
  const dx = (a + b) / 2
  const dy = (b - a) / 2
  // tenta cada eixo separado, assim ele escorrega encostado nos aparelhos em vez de travar
  const antes: Tile = [...pos]
  if (livre(pos[0] + dx, pos[1])) pos[0] += dx
  if (livre(pos[0], pos[1] + dy)) pos[1] += dy
  if (vy) lado = vy > 0 ? 'frente' : 'costas'
  dir = vx > 0 ? 'dir' : vx < 0 ? 'esq' : vy > 0 ? 'baixo' : 'cima'
  return pos[0] !== antes[0] || pos[1] !== antes[1]
}

function pontoNoCanvas(e: PointerEvent): Tile {
  // o canvas usa object-fit contain, então desconta as bordas vazias antes de converter
  const r = canvas.value!.getBoundingClientRect()
  const escala = Math.min(r.width / W, r.height / H)
  return [(e.clientX - r.left - (r.width - W * escala) / 2) / escala, (e.clientY - r.top - (r.height - H * escala) / 2) / escala]
}

function clicouNoPoster() {
  const agora = performance.now()
  if (agora < alvoAte) {
    // com o alvo na parede cada clique é mais um tiro
    somHeadshot()
    return
  }
  // os cinco cliques têm que vir em sequência, parou um tempinho começa de novo
  cliquesPoster = agora - ultimoCliquePoster < 1200 ? cliquesPoster + 1 : 1
  ultimoCliquePoster = agora
  if (cliquesPoster < 5) return
  cliquesPoster = 0
  alvoAte = agora + 8000
  somHeadshot()
  emit('segredo', 'headshot')
}

function clicou(e: PointerEvent) {
  // enquanto a intro tá na tela a sala não responde
  if (!props.pronto) return
  toque = e.pointerType === 'touch'
  const [sx, sy] = pontoNoCanvas(e)
  if (noPoster(sx, sy)) return clicouNoPoster()
  const p = pecaNoPonto(sx, sy)
  // clicar no aparelho em que ele já tá faz ele usar o aparelho de novo
  if (p?.aparelho && p.aparelho === ondeEstou && usar()) return
  if (p?.aparelho) return irAoAparelho(p.aparelho)
  const [tx, ty] = telaParaTile(sx, sy)
  if (andavel(tx, ty)) irPara([tx, ty])
}

function moveu(e: PointerEvent) {
  hover.value = pecaNoPonto(...pontoNoCanvas(e))?.aparelho ?? null
}

const teclas: Record<string, Direcao> = {
  ArrowUp: 'cima',
  w: 'cima',
  ArrowDown: 'baixo',
  s: 'baixo',
  ArrowLeft: 'esq',
  a: 'esq',
  ArrowRight: 'dir',
  d: 'dir',
}
const qualTecla = (e: KeyboardEvent) => teclas[e.key.length === 1 ? e.key.toLowerCase() : e.key]

function apertou(e: KeyboardEvent) {
  // a tecla que a pessoa aperta pra passar da intro não pode mexer no boneco escondido atrás dela
  if (!props.pronto) return
  toque = false
  const alvo = e.target instanceof HTMLElement ? e.target : null
  if (alvo?.closest('input, textarea')) return
  if (!e.repeat) {
    teclasDigitadas = [...teclasDigitadas, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length)
    if (teclasDigitadas.join() === KONAMI.join()) {
      teclasDigitadas = []
      festaDesde = performance.now()
      somSegredo()
      emit('segredo', 'konami')
    }
  }
  // E ou espaço usam o aparelho. com botão ou link focado o espaço é dele, e só segura a tecla se usou mesmo,
  // pra não travar a rolagem da página à toa
  const usa = e.key === 'e' || e.key === 'E' || e.key === ' '
  if (usa && !e.repeat && !alvo?.closest('button, a') && usar()) return e.preventDefault()
  const d = qualTecla(e)
  if (!d) return
  e.preventDefault()
  segurar(d)
}
function largou(e: KeyboardEvent) {
  const d = qualTecla(e)
  if (d) soltar(d)
}
// se a janela perde o foco com tecla apertada, o keyup nunca chega
const limpar = () => seguradas.clear()

function loop(agora: number) {
  const dt = ultimoQuadro ? Math.min(agora - ultimoQuadro, 50) : 0
  ultimoQuadro = agora
  let andando = false

  if (seguradas.size) {
    // setas seguradas: se tava no meio de um passo do clique, para ali mesmo e segue livre
    if (anim) {
      pos = posAgora(agora)
      anim = null
    }
    peloTeclado = true
    andando = andarPelasSetas(dt)
    if (andando) saiuDoAparelho()
  } else {
    if (peloTeclado) {
      peloTeclado = false
      parou()
    }
    // terminou o passo atual?
    if (anim && agora - anim.inicio >= PASSO) {
      pos = anim.para
      anim = null
      if (!rota.length) parou()
    }
    // próximo passo da rota do clique
    if (!anim) {
      const prox = rota.shift()
      if (prox) {
        saiuDoAparelho()
        // descendo na tela mostra a frente, subindo mostra as costas
        const desce = prox[0] - pos[0] + (prox[1] - pos[1])
        if (desce > 0.01) lado = 'frente'
        if (desce < -0.01) lado = 'costas'
        // se o passo mexe pro lado na tela usa o perfil, senão frente ou costas
        const lateral = prox[0] - pos[0] - (prox[1] - pos[1])
        dir = lateral > 0.01 ? 'dir' : lateral < -0.01 ? 'esq' : desce > 0 ? 'baixo' : 'cima'
        anim = { de: [...pos], para: prox, inicio: agora }
      }
    }
    andando = !!anim
  }

  if (andando && !andouDesde) andouDesde = agora
  if (!andando) andouDesde = 0
  // em cima de aparelho ele só respira, o alongamento é só no meio da sala
  if (!andando && !ondeEstou && !parouDesde) parouDesde = agora
  if (andando || ondeEstou) parouDesde = 0
  const [bx, by] = posAgora(agora)
  // ciclo de 4 quadros que continua de um passo pro outro sem resetar
  const quadro = andando ? Math.floor((agora - andouDesde) / 95) % 4 : 0
  const respira = Math.floor(agora / 700) % 2

  // o pé bate no chão a cada 4 quadros do passo da folha (70ms cada)
  const pe = andando ? Math.floor((agora - andouDesde) / 280) : -1
  if (pe !== ultimoPe && pe >= 0) somPasso()
  ultimoPe = pe
  const apagado = letreiroApagado(agora)
  // só na primeira apagada de cada falha, a segunda já tá dentro do mesmo som
  if (apagado && !neonApagado && agora - ultimaFalha > 1000) {
    ultimaFalha = agora
    somLetreiro()
  }
  neonApagado = apagado

  // acabou o tempo da ação, ele volta a ficar parado no aparelho
  if (acao && agora - acao.inicio > DURACAO[acao.tipo]) acao = null
  const acaoAgora = acao ? { tipo: acao.tipo, ha: agora - acao.inicio } : undefined
  if (acaoAgora) {
    // som em cada pancada no saco, ou em cada pisada na esteira
    const n = acaoAgora.tipo === 'soco' ? pancadas.filter((t) => acaoAgora.ha >= t).length - 1 : Math.floor(acaoAgora.ha / 200)
    if (n !== ultimoSomAcao && n >= 0) acaoAgora.tipo === 'soco' ? somSoco() : somPasso()
    ultimoSomAcao = n
  }
  const tipoAqui = ondeEstou ? acoes[ondeEstou] : undefined
  const dica =
    tipoAqui && !acao && !andando
      ? toque
        ? { texto: ui.value.toqueAcao(ui.value.acoes[tipoAqui]) }
        : { tecla: 'E', texto: ui.value.acoes[tipoAqui] }
      : undefined

  // alongamento: sobe o som quando os braços abrem (quadro 4) e desce quando ele relaxa (quadro 6)
  // na festa ele faz o alongamento completo na hora, onde estiver
  const festa = agora - festaDesde < FESTA
  const paradoHa = festa && !andando ? folha.alongar.espera + agora - festaDesde : parouDesde ? agora - parouDesde : 0
  const alonga = andando ? -1 : quadroAlongando(paradoHa)
  if (alonga !== ultimoAlonga && (alonga === 4 || alonga === 6)) somAlongar(alonga === 4)
  ultimoAlonga = alonga

  const ctx = canvas.value?.getContext('2d')
  if (ctx)
    desenhar(ctx, sprites, {
      boneco: { x: bx, y: by, lado, dir, andando, andandoHa: andouDesde ? agora - andouDesde : 0, paradoHa, quadro, respira, acao: acaoAgora },
      dica,
      festa,
      alvo: agora < alvoAte,
      cartaHa: agora - cartaPegaEm,
      ativo: props.ativo,
      hover: hover.value,
      vistos: props.vistos,
      nomes: nomes.value,
      destino,
      agora,
    })
  raf = requestAnimationFrame(loop)
}

onMounted(async () => {
  window.addEventListener('keydown', apertou)
  window.addEventListener('keyup', largou)
  window.addEventListener('blur', limpar)
  sprites = await carregarSprites()
  raf = requestAnimationFrame(loop)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', apertou)
  window.removeEventListener('keyup', largou)
  window.removeEventListener('blur', limpar)
  cancelAnimationFrame(raf)
})

defineExpose({ irAoAparelho, segurar, soltar })
</script>

<template>
  <canvas
    ref="canvas"
    class="room"
    :class="{ apontando: hover }"
    :width="W"
    :height="H"
    :aria-label="ui.salaAria"
    @pointerdown="clicou"
    @pointermove="moveu"
    @pointerleave="hover = null"
  />
</template>

<style scoped>
.room {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  image-rendering: pixelated;
  touch-action: manipulation;
}
.apontando {
  cursor: url('../assets/cursor/mao.png') 9 0, pointer;
}
</style>
