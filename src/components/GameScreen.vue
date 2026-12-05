<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import RoomCanvas from './RoomCanvas.vue'
import TerminalPanel from './TerminalPanel.vue'
import { aparelhos, escolherIdioma, idioma, idiomas, textos, ui, type Idioma } from '../i18n'
import type { AparelhoId, Direcao } from '../game/sala'
import { alternarSom, destravar, liberarMusica, somConcluido, somLigado, somTreino } from '../game/som'
import { lerVistos, salvarVistos, voltou } from '../game/progresso'
import { track } from '@vercel/analytics'
import beltIcon from '../assets/icons/championship_belt.png'
import flagBr from '../assets/flags/br.png'
import flagUs from '../assets/flags/us.png'

// fica true quando a intro termina, aí o boneco entra na garagem e a música começa
const props = defineProps<{ pronto: boolean }>()
const sala = ref<InstanceType<typeof RoomCanvas>>()
watch(
  () => props.pronto,
  (p) => {
    if (!p) return
    inicioTreino = performance.now()
    liberarMusica()
    if (voltou) avisar(ui.value.bemVindo, 2600)
    // com o som desligado o botão pisca e mostra um balãozinho por uns segundos, pra ninguém ficar sem saber
    if (!somLigado.value) {
      convidarSom.value = true
      convidarTimer = window.setTimeout(() => (convidarSom.value = false), 6000)
    }
    // abriu com #projetos (ou outro aparelho) no link, então ele já vai andando pra lá
    seguirLink()
  },
)
// aparelho onde o boneco tá agora, acende na sala e abre a seção no painel
// fora de qualquer aparelho o painel volta pro texto de boas-vindas
const ativo = ref<AparelhoId | null>(null)
// quem já veio antes continua com os aparelhos que tinha visto
const vistos = ref<AparelhoId[]>(lerVistos())
watch(vistos, (v) => salvarVistos(v), { deep: true })
const toast = ref('')
const convidarSom = ref(false)
let convidarTimer = 0
function trocarSom() {
  convidarSom.value = false
  clearTimeout(convidarTimer)
  alternarSom()
}
// painel grande no meio da sala quando ele termina todos os aparelhos
const campeao = ref(false)
let toastTimer = 0
let campeaoTimer = 0
// o cronômetro do treino começa quando a intro some e para no último aparelho
// o tempo só vale se a pessoa fez o treino todo de uma vez, então quem voltou no meio fica sem tempo
let inicioTreino = 0
let treinoDoZero = vistos.value.length === 0
const tempoTreino = ref('')

function formatarTempo(ms: number) {
  const s = Math.round(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

const total = aparelhos.value.length
// depois do treino completo, fora dos aparelhos o painel mostra o contato em vez das boas-vindas
const painel = computed(() => ativo.value ?? (vistos.value.length === total ? 'contato' : null))
// os pdfs ficam na pasta public, então vão com o nome certinho pra quem baixar
// quem tá vendo em inglês pega o currículo em inglês
const curriculoPdf = computed(() => `${import.meta.env.BASE_URL}${ui.value.curriculo}`)

const bandeiras: Record<Idioma, string> = { pt: flagBr, en: flagUs }

function mostrar(id: AparelhoId) {
  if (vistos.value.includes(id)) return
  vistos.value.push(id)
  // pra saber quais seções as pessoas abrem de verdade
  track('aparelho', { id })
  if (vistos.value.length === total) {
    toast.value = ''
    comemorar()
    return
  }
  const a = aparelhos.value.find((x) => x.id === id)!
  avisar(ui.value.maisUm(a.secao.toUpperCase()))
}

function avisar(msg: string, ms = 1800) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => (toast.value = ''), ms)
}

function achouSegredo(tipo: 'konami' | 'headshot') {
  avisar(ui.value.segredos[tipo])
  track('segredo', { tipo })
}

// zera o treino pra fazer de novo, aí o cronômetro também começa do zero
function recomecar() {
  // se ele tá parado num aparelho, esse já conta, senão teria que sair e voltar
  vistos.value = ativo.value ? [ativo.value] : []
  treinoDoZero = true
  inicioTreino = performance.now()
  avisar(ui.value.recomecado)
}

function comemorar() {
  tempoTreino.value = treinoDoZero ? formatarTempo(performance.now() - inicioTreino) : ''
  track('treino completo', { tempo: tempoTreino.value || 'em mais de uma visita' })
  campeao.value = true
  somConcluido()
  // espera um pouquinho antes de deixar fechar, senão o mesmo clique que levou ele no aparelho já fecha
  window.setTimeout(() => {
    window.addEventListener('pointerdown', fecharCampeao)
    window.addEventListener('keydown', fecharCampeao)
  }, 600)
  campeaoTimer = window.setTimeout(fecharCampeao, 6000)
}

function fecharCampeao() {
  campeao.value = false
  clearTimeout(campeaoTimer)
  window.removeEventListener('pointerdown', fecharCampeao)
  window.removeEventListener('keydown', fecharCampeao)
}

// endereço de cada aparelho no link, cada idioma com o seu, mas os dois funcionam em qualquer um
const enderecos: Record<Idioma, Record<AparelhoId, string>> = {
  pt: { projetos: 'projetos', carreira: 'carreira', educacao: 'educacao', habilidades: 'habilidades', sobre: 'sobre', contato: 'contato' },
  en: { projetos: 'projects', carreira: 'career', educacao: 'education', habilidades: 'skills', sobre: 'about', contato: 'contact' },
}

function aparelhoDoLink(): AparelhoId | null {
  const h = decodeURIComponent(location.hash.slice(1)).toLowerCase()
  for (const i of idiomas) {
    const achou = Object.entries(enderecos[i]).find(([, e]) => e === h)
    if (achou) return achou[0] as AparelhoId
  }
  return null
}

function seguirLink() {
  const id = aparelhoDoLink()
  if (id && id !== ativo.value) sala.value?.irAoAparelho(id)
}

// a barra de endereço acompanha onde ele tá, assim dá pra copiar e mandar o link da seção
// replaceState não cria entrada no histórico, senão o voltar do navegador ficaria passeando pela sala
function atualizarLink(id: AparelhoId | null) {
  const hash = id ? `#${enderecos[idioma.value][id]}` : ''
  if (location.hash !== hash) history.replaceState(null, '', `${location.pathname}${location.search}${hash}`)
}
watch(idioma, () => atualizarLink(ativo.value))

// o título da aba mostra a seção aberta, no idioma atual
watchEffect(() => {
  const a = aparelhos.value.find((x) => x.id === ativo.value)
  document.title = a ? `${a.secao} | Isaque Braga` : 'Isaque Braga | Portfolio Gym'
})

function chegou(id: AparelhoId | null) {
  ativo.value = id
  atualizarLink(id)
  if (!id) return
  mostrarPainel()
  somTreino()
  mostrar(id)
}

// o navegador só libera o áudio depois de um clique ou tecla, aí a música começa
onMounted(() => {
  // pointerup porque no celular o áudio só pode ligar quando o dedo sai da tela
  window.addEventListener('pointerup', destravar)
  window.addEventListener('keydown', destravar)
  // colar outro link com # na mesma aba também leva ele até lá
  window.addEventListener('hashchange', seguirLink)
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerup', destravar)
  window.removeEventListener('keydown', destravar)
  window.removeEventListener('hashchange', seguirLink)
  pararPeloDedo()
  clearTimeout(rolarTimer)
  fecharCampeao()
  clearTimeout(convidarTimer)
})

const palco = ref<HTMLElement>()
const terminal = ref<InstanceType<typeof TerminalPanel>>()

// pelo menu o boneco vai andando até lá e a seção abre quando ele chega
function escolher(id: AparelhoId) {
  clearTimeout(rolarTimer)
  depoisDeRolar = null
  // no celular o menu fica lá embaixo, então sobe a página pra pessoa ver ele andando
  if (palco.value && palco.value.getBoundingClientRect().top < -40) rolarAte(0)
  sala.value?.irAoAparelho(id)
}

// no celular o painel fica embaixo da sala, então quando ele chega a página desce sozinha até a seção
// o tempinho é pra dar pra ver ele parando no aparelho antes de rolar
let rolarTimer = 0

// rolagem feita na mão porque a do navegador no celular é rápida e seca demais
// essa acelera devagar, freia devagar e para na hora se a pessoa encostar na tela
let rolagem = 0
let rolando = false
// rolagem que ficou esperando a atual terminar (a descida até o painel espera a subida)
let depoisDeRolar: (() => void) | null = null
let pausaTimer = 0
const reduzirMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches
const fimDaPagina = () => document.documentElement.scrollHeight - innerHeight

function pararRolagem() {
  cancelAnimationFrame(rolagem)
  rolando = false
  removeEventListener('touchstart', pararPeloDedo)
  removeEventListener('wheel', pararPeloDedo)
}
// a pessoa mexeu na tela: para tudo e não rola mais nada sozinho
function pararPeloDedo() {
  depoisDeRolar = null
  clearTimeout(pausaTimer)
  pararRolagem()
}

function rolarAte(destino: number) {
  pararRolagem()
  clearTimeout(pausaTimer)
  if (reduzirMovimento) return scrollTo(0, Math.min(destino, fimDaPagina()))
  rolando = true
  addEventListener('touchstart', pararPeloDedo, { passive: true })
  addEventListener('wheel', pararPeloDedo, { passive: true })
  // o ponto de partida é lido no primeiro quadro, porque o painel pode ter trocado de conteúdo
  // e a página mudado de altura logo depois do toque
  let de = 0
  let distancia = 0
  let duracao = 0
  let inicio = 0
  const passo = (agora: number) => {
    if (!inicio) {
      inicio = agora
      de = scrollY
      distancia = Math.min(destino, fimDaPagina()) - de
      // distância maior demora um pouco mais, mas sem passar de 1 segundo
      duracao = Math.min(1000, 550 + Math.abs(distancia) * 0.6)
    }
    const t = Math.abs(distancia) < 2 ? 1 : Math.min((agora - inicio) / duracao, 1)
    // começa e termina devagar, rápido só no meio
    const suave = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    scrollTo(0, de + distancia * suave)
    if (t < 1) return (rolagem = requestAnimationFrame(passo))
    pararRolagem()
    // tinha outra esperando: dá uma pausinha pra ver ele no aparelho e segue
    const proxima = depoisDeRolar
    depoisDeRolar = null
    if (proxima) pausaTimer = window.setTimeout(proxima, 350)
  }
  rolagem = requestAnimationFrame(passo)
}
function mostrarPainel() {
  clearTimeout(rolarTimer)
  rolarTimer = window.setTimeout(() => {
    const el = terminal.value?.$el as HTMLElement | undefined
    const sala = palco.value?.getBoundingClientRect()
    // no computador os dois ficam lado a lado e não tem pra onde rolar
    if (!el || !sala || el.getBoundingClientRect().top < sala.bottom - 4) return
    const descer = () => rolarAte(scrollY + el.getBoundingClientRect().top)
    // se ainda tá subindo pra mostrar ele andando, espera terminar em vez de cortar no meio
    if (rolando) depoisDeRolar = descer
    else descer()
  }, 450)
}

// direcional da tela: dá pra segurar, e no celular dá pra apertar dois juntos pra ir na diagonal
const setas: { label: string; d: Direcao }[] = [
  { label: '▲', d: 'cima' },
  { label: '◀', d: 'esq' },
  { label: '▶', d: 'dir' },
  { label: '▼', d: 'baixo' },
]
</script>

<template>
  <main class="game">
    <div ref="palco" class="stage">
      <RoomCanvas ref="sala" :ativo="ativo" :vistos="vistos" :pronto="pronto" @chegou="chegou" @segredo="achouSegredo" />

      <header class="hud">
        <h1 class="name">ISAQUE BRAGA</h1>
        <div class="role">{{ ui.cargo }}</div>
        <div class="treino" :aria-label="ui.treinoAria(vistos.length, total)">
          {{ ui.treino }}&nbsp;<i v-for="n in total" :key="n" :class="{ on: n <= vistos.length }" />&nbsp;{{ vistos.length }}/{{ total }}
          <button v-if="vistos.length" class="recomecar" :title="ui.recomecar" :aria-label="ui.recomecar" @click="recomecar">↺</button>
        </div>
        <!-- atalho pra quem não quer jogar e só quer ler o currículo -->
        <div class="curriculo">
          <a :href="curriculoPdf" target="_blank" rel="noopener" @click="track('curriculo', { acao: 'ver', idioma })">{{ ui.verCurriculo }}</a>
          <a :href="curriculoPdf" download @click="track('curriculo', { acao: 'baixar', idioma })">{{ ui.baixarPdf }}</a>
        </div>
      </header>

      <div class="cantos">
        <!-- liga e desliga música e efeitos juntos, a escolha fica salva -->
        <button
          class="som"
          :class="{ on: somLigado, convida: convidarSom }"
          :aria-pressed="somLigado"
          :title="somLigado ? ui.desligarSom : ui.ligarSom"
          :aria-label="somLigado ? ui.desligarSom : ui.ligarSom"
          @click="trocarSom"
        >
          <svg viewBox="0 0 11 8" aria-hidden="true">
            <path d="M0 2h2v4H0zM2 2h1v4H2zM3 1h1v6H3zM4 0h1v8H4z" />
            <path v-if="somLigado" d="M6 3h1v2H6zM8 1h1v1H8zM9 2h1v4H9zM8 6h1v1H8z" />
            <path v-else d="M6 2h1v1H6zM7 3h1v2H7zM8 2h1v1H8zM6 5h1v1H6zM8 5h1v1H8z" />
          </svg>
        </button>
        <!-- balãozinho convidando a ligar o som, fica no grupo todo pra no celular caber embaixo das bandeiras -->
        <Transition name="some">
          <span v-if="convidarSom" class="convite" aria-hidden="true">{{ ui.convidarSom }}</span>
        </Transition>
        <!-- troca de idioma, a bandeira em uso fica acesa -->
        <div class="idiomas" role="group" :aria-label="ui.idioma">
          <button
            v-for="i in idiomas"
            :key="i"
            :class="{ on: i === idioma }"
            :aria-pressed="i === idioma"
            :title="textos[i].nomeIdioma"
            :aria-label="textos[i].nomeIdioma"
            @click="escolherIdioma(i)"
          >
            <img :src="bandeiras[i]" alt="" />
          </button>
        </div>
      </div>

      <Transition name="toast">
        <div v-if="toast" class="toast" role="status">{{ toast }}</div>
      </Transition>

      <!-- treino completo: o fundo escurece e o cinturão aparece grande no meio da sala -->
      <Transition name="campeao">
        <div v-if="campeao" class="campeao" role="status">
          <div class="placa">
            <img :src="beltIcon" alt="" />
            <strong>{{ ui.completo }}</strong>
            <span class="conta">{{ total }}/{{ total }} · {{ ui.campeao }}</span>
            <span v-if="tempoTreino" class="tempo">{{ ui.tempo(tempoTreino) }}</span>
            <p>{{ ui.campeaoTexto }}</p>
          </div>
        </div>
      </Transition>

      <div class="pad">
        <button
          v-for="s in setas"
          :key="s.d"
          :class="s.d"
          :aria-label="ui.andar[s.d]"
          @pointerdown.prevent="sala?.segurar(s.d)"
          @pointerup="sala?.soltar(s.d)"
          @pointerleave="sala?.soltar(s.d)"
          @pointercancel="sala?.soltar(s.d)"
        >
          {{ s.label }}
        </button>
      </div>
      <div class="hint">{{ ui.dica }}</div>
    </div>

    <TerminalPanel ref="terminal" :painel="painel" :vistos="vistos" @escolher="escolher" />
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
/* botãozinho de zerar o treino, o hud não pega clique então ele precisa liberar */
.recomecar {
  pointer-events: auto;
  margin-left: 4px;
  width: 20px;
  height: 20px;
  line-height: 14px;
  font-size: 18px;
  background: var(--panel);
  border: 2px solid #3a2a1f;
  opacity: 0.7;
}
.recomecar:hover,
.recomecar:focus-visible {
  border-color: var(--second);
  opacity: 1;
}

/* o hud não pega clique pra não atrapalhar a sala, mas os botões do currículo precisam */
.curriculo {
  display: flex;
  gap: 6px;
  margin-top: 12px;
  pointer-events: auto;
}
.curriculo a {
  font: 8px var(--font-title);
  color: var(--text);
  text-decoration: none;
  padding: 8px 10px;
  background: var(--panel);
  border: 2px solid #3a2a1f;
}
.curriculo a:first-child {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--bg);
}
.curriculo a:hover {
  border-color: var(--second);
}

/* som e troca de idioma no canto de cima, a bandeira apagada é a que não tá em uso */
.cantos {
  position: absolute;
  top: 20px;
  right: 24px;
  display: flex;
  gap: 14px;
}
.idiomas {
  display: flex;
  gap: 6px;
}
.cantos button {
  display: block;
  padding: 3px;
  background: var(--panel);
  border: 2px solid #3a2a1f;
}
.idiomas img {
  display: block;
  width: 32px;
  height: 22px;
  image-rendering: pixelated;
  opacity: 0.45;
  filter: grayscale(0.6);
}
.idiomas button.on {
  border-color: var(--accent);
}
/* botão do som, do mesmo tamanho das bandeiras */
.som svg {
  display: block;
  width: 32px;
  height: 22px;
  padding: 2px 4px;
  fill: var(--text);
  opacity: 0.45;
  shape-rendering: crispEdges;
}
.som.on svg,
.som:hover svg {
  fill: var(--accent);
  opacity: 1;
}
/* convite pra ligar o som: a borda pisca em laranja e aparece um balãozinho embaixo */
.som.convida {
  animation: chama 0.5s steps(2, start) 6;
}
.som.convida svg {
  fill: var(--accent);
  opacity: 1;
}
@keyframes chama {
  to {
    border-color: var(--accent);
  }
}
/* no computador o balão fica do lado esquerdo, embaixo é onde aparecem os avisos de +1 aparelho */
.convite {
  position: absolute;
  top: 50%;
  right: calc(100% + 10px);
  transform: translateY(-50%);
  white-space: nowrap;
  font: 8px var(--font-title);
  color: var(--bg);
  background: var(--accent);
  padding: 6px 8px;
  box-shadow: 3px 3px 0 #0b0908;
  pointer-events: none;
}
/* setinha do balão apontando pro botão */
.convite::before {
  content: '';
  position: absolute;
  left: 100%;
  top: 50%;
  margin-top: -5px;
  border: 5px solid transparent;
  border-left-color: var(--accent);
}
.some-enter-active,
.some-leave-active {
  transition: opacity 0.3s;
}
.some-enter-from,
.some-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .som.convida {
    animation: none;
  }
}
.idiomas button.on img,
.idiomas button:hover img {
  opacity: 1;
  filter: none;
}

.toast {
  position: absolute;
  top: 66px;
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

/* treino completo no meio da sala, com o fundo escurecido pra chamar atenção */
.campeao {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(11, 9, 8, 0.6);
  z-index: 5;
}
.placa {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  width: min(100%, 440px);
  padding: 24px 20px 22px;
  background: var(--panel);
  border: 4px solid var(--accent);
  box-shadow:
    8px 8px 0 #0b0908,
    0 0 40px rgba(255, 140, 42, 0.35);
  text-align: center;
}
.placa img {
  width: 112px;
  height: 112px;
  image-rendering: pixelated;
  animation: brilha 1.2s steps(2, start) infinite;
}
.placa strong {
  font: 20px/1.4 var(--font-title);
  font-weight: 400;
  color: var(--second);
  text-shadow: 3px 3px 0 #0b0908;
}
.placa .conta {
  font: 10px var(--font-title);
  color: var(--accent);
}
/* o tempo fica numa tarja amarela pra parecer placar de fliperama */
.placa .tempo {
  font: 10px var(--font-title);
  color: var(--bg);
  background: var(--second);
  padding: 6px 8px;
}
.placa p {
  font-size: 22px;
  line-height: 1.2;
  margin-top: 4px;
}
@keyframes brilha {
  to {
    filter: brightness(1.35) drop-shadow(0 0 8px rgba(255, 210, 63, 0.6));
  }
}
/* a placa entra dando um pulo e o fundo escurece junto */
.campeao-enter-active {
  transition: opacity 0.2s;
}
.campeao-enter-active .placa {
  animation: pula 0.45s steps(5, end);
}
.campeao-leave-active {
  transition: opacity 0.35s;
}
.campeao-enter-from,
.campeao-leave-to {
  opacity: 0;
}
@keyframes pula {
  0% {
    transform: scale(0.4);
  }
  70% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  .placa img,
  .campeao-enter-active .placa {
    animation: none;
  }
}

.pad {
  position: absolute;
  left: 24px;
  bottom: 20px;
  display: grid;
  grid-template-columns: repeat(3, 36px);
  grid-template-rows: repeat(3, 36px);
  gap: 2px;
}
/* cruz do direcional, cada botão na sua casa */
.pad .cima { grid-area: 1 / 2; }
.pad .esq { grid-area: 2 / 1; }
.pad .dir { grid-area: 2 / 3; }
.pad .baixo { grid-area: 3 / 2; }
.pad button {
  border: 2px solid #3a2a1f;
  background: var(--panel);
  font: 10px var(--font-title);
  touch-action: none;
  user-select: none;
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
  /* tela estreita: botões do canto menores e o cargo quebra linha em vez de passar por baixo do som */
  .hud {
    top: 16px;
    left: 16px;
  }
  .name,
  .role {
    max-width: calc(100vw - 150px);
  }
  .cantos {
    top: 16px;
    right: 16px;
    gap: 6px;
  }
  .cantos button {
    padding: 2px;
  }
  /* no celular do lado esquerdo ele cobriria o cargo, e os avisos ficam lá embaixo, então o balão desce */
  .convite {
    top: calc(100% + 8px);
    left: 0;
    right: auto;
    transform: none;
  }
  .convite::before {
    left: 10px;
    top: auto;
    bottom: 100%;
    margin-top: 0;
    border-left-color: transparent;
    border-bottom-color: var(--accent);
  }
  .idiomas img,
  .som svg {
    width: 28px;
    height: 19px;
  }
  .pad {
    right: 16px;
    left: auto;
    grid-template-columns: repeat(3, 46px);
    grid-template-rows: repeat(3, 46px);
  }
  .toast {
    top: auto;
    bottom: 20px;
    left: 16px;
    right: auto;
  }
  /* no celular a pessoa pode estar lá embaixo no menu, então o treino completo cobre a tela toda */
  .campeao {
    position: fixed;
    z-index: 20;
  }
  .placa strong {
    font-size: 16px;
  }
  .placa img {
    width: 88px;
    height: 88px;
  }
}

/* celular em pé: o topo e o direcional saem de cima da sala e ficam acima e abaixo dela,
   assim nada cobre os aparelhos nem em tela pequena */
@media (max-width: 900px) and (orientation: portrait) {
  .stage {
    height: auto;
    min-height: 0;
    padding-bottom: 104px;
    display: flex;
    flex-direction: column;
  }
  /* no html a sala vem antes, aqui o topo sobe pra cima dela */
  .hud {
    order: -1;
    position: relative;
    top: 0;
    left: 0;
    padding: 16px 16px 4px;
  }
  .stage :deep(.room) {
    height: auto;
  }
  .pad {
    bottom: 12px;
    grid-template-columns: repeat(3, 42px);
    grid-template-rows: repeat(3, 42px);
  }
}

/* celular deitado: empilhar deixaria o painel escondido embaixo, então volta pro lado a lado, mais apertado */
@media (orientation: landscape) and (max-height: 500px) {
  .game {
    height: 100vh;
    height: 100dvh;
    grid-template-columns: 1fr minmax(300px, 42%);
  }
  .stage {
    height: auto;
    min-height: 0;
  }
  .pad {
    left: 12px;
    right: auto;
    bottom: 12px;
    grid-template-columns: repeat(3, 34px);
    grid-template-rows: repeat(3, 34px);
  }
  .toast {
    left: auto;
    right: 12px;
    bottom: 12px;
  }
  .placa {
    gap: 6px;
    padding: 14px 16px;
  }
  .placa img {
    width: 64px;
    height: 64px;
  }
  .placa p {
    font-size: 19px;
  }
}
</style>
