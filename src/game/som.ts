// todos os sons do site, gerados na hora com web audio no estilo chiptune, sem nenhum arquivo de áudio
// o navegador só deixa tocar depois que a pessoa clica ou aperta alguma tecla, por isso o destravar()
import { ref } from 'vue'

const CHAVE = 'portfolio-gym:som'

// começa desligado: quem abre no trabalho não leva susto, e quem liga uma vez fica com som nas próximas
function salvo() {
  try {
    return localStorage.getItem(CHAVE) === 'on'
  } catch {
    return false
  }
}

export const somLigado = ref(salvo())

let ctx: AudioContext | null = null
let mestre: GainNode
let musica: GainNode
let efeitos: GainNode
let ruido: AudioBuffer
// relógio que agenda as notas da música
let relogio = 0

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
// volume da música de fundo, baixinho pra ficar só de ambiente
const VOL_MUSICA = 0.035

function montar() {
  ctx = new AudioContext()
  mestre = ctx.createGain()
  mestre.gain.value = somLigado.value ? 1 : 0
  mestre.connect(ctx.destination)

  // a música passa por um filtro pra ficar abafada, tipo rádio velho na garagem
  const abafa = ctx.createBiquadFilter()
  abafa.type = 'lowpass'
  abafa.frequency.value = 2200
  musica = ctx.createGain()
  musica.gain.value = VOL_MUSICA
  musica.connect(abafa).connect(mestre)

  efeitos = ctx.createGain()
  efeitos.gain.value = 0.5
  efeitos.connect(mestre)

  // um segundo de chiado pra fazer bumbo, chimbal, passo e metal
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const d = ruido.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1

  document.addEventListener('visibilitychange', trocouAba)
}

// aba escondida não precisa ficar tocando
function trocouAba() {
  if (!ctx) return
  if (document.hidden) ctx.suspend()
  else if (somLigado.value) ctx.resume()
}

// no npm run dev, quando esse arquivo é salvo o vite carrega uma cópia nova dele sem recarregar a página
// e o áudio da cópia antiga continua tocando junto, então cada cópia nova desliga a anterior
// (o dispose do vite não serve aqui porque quem é trocado são os componentes que importam esse arquivo)
if (import.meta.hot) {
  const w = window as unknown as { __desligarSom?: () => void }
  w.__desligarSom?.()
  w.__desligarSom = () => {
    clearInterval(relogio)
    document.removeEventListener('visibilitychange', trocouAba)
    ctx?.close()
  }
}

// a música só entra quando a sala aparece, durante o carregamento fica só o som da barra
let musicaLiberada = false

export function liberarMusica() {
  musicaLiberada = true
  if (ctx && somLigado.value) tocarMusica()
}

// liga o áudio no primeiro clique ou tecla da pessoa
export async function destravar() {
  if (!ctx) montar()
  // se o navegador recusar (toque que não conta como gesto), tenta de novo no próximo
  if (somLigado.value && ctx!.state !== 'running') await ctx!.resume().catch(() => {})
  if (somLigado.value) tocarMusica()
}

export function alternarSom() {
  somLigado.value = !somLigado.value
  try {
    localStorage.setItem(CHAVE, somLigado.value ? 'on' : 'off')
  } catch {
    // sem localStorage só não lembra na próxima visita
  }
  if (!ctx) montar()
  const c = ctx!
  mestre.gain.setTargetAtTime(somLigado.value ? 1 : 0, c.currentTime, 0.05)
  if (somLigado.value) {
    c.resume()
    tocarMusica()
  } else {
    // espera o volume baixar e pausa tudo, a música continua de onde parou quando ligar de novo
    window.setTimeout(() => !somLigado.value && c.suspend(), 250)
  }
}

// só toca efeito se o áudio já foi liberado e tá ligado
function pronto() {
  return ctx && ctx.state === 'running' && somLigado.value ? ctx : null
}

// uma nota com envelope simples: ataque rápido e cai até sumir
function nota(c: AudioContext, destino: AudioNode, tipo: OscillatorType, freq: number, quando: number, dur: number, vol: number, freqFim?: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = tipo
  o.frequency.setValueAtTime(freq, quando)
  if (freqFim) o.frequency.exponentialRampToValueAtTime(freqFim, quando + dur)
  g.gain.setValueAtTime(0, quando)
  g.gain.linearRampToValueAtTime(vol, quando + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dur)
  o.connect(g).connect(destino)
  o.start(quando)
  o.stop(quando + dur + 0.02)
}

function chiado(c: AudioContext, destino: AudioNode, quando: number, dur: number, vol: number, filtro: BiquadFilterType, freq: number) {
  const s = c.createBufferSource()
  s.buffer = ruido
  s.playbackRate.value = 0.8 + Math.random() * 0.4
  const f = c.createBiquadFilter()
  f.type = filtro
  f.frequency.value = freq
  const g = c.createGain()
  g.gain.setValueAtTime(vol, quando)
  g.gain.exponentialRampToValueAtTime(0.0001, quando + dur)
  s.connect(f).connect(g).connect(destino)
  s.start(quando, Math.random() * 0.5)
  s.stop(quando + dur + 0.02)
}

// ---------- música de fundo ----------

// lá menor, fá, dó e sol, um compasso de cada, em loop
const acordes = [
  { baixo: 45, notas: [57, 60, 64] },
  { baixo: 41, notas: [53, 57, 60] },
  { baixo: 48, notas: [55, 60, 64] },
  { baixo: 43, notas: [55, 59, 62] },
]
// sobe e desce no acorde, o 3 é a fundamental uma oitava acima
const arpejo = [0, 1, 2, 3, 2, 1, 0, 1]
const COLCHEIA = 60 / 92 / 2

let tocando = false
let proximo = 0
let passoMusica = 0

function agendar() {
  const c = ctx!
  // agenda sempre um pouquinho à frente pra não engasgar se o setInterval atrasar
  while (proximo < c.currentTime + 0.2) {
    const compasso = Math.floor(passoMusica / 8) % acordes.length
    const tempo = passoMusica % 8
    const a = acordes[compasso]
    const t = proximo

    const i = arpejo[tempo]
    const m = i === 3 ? a.notas[0] + 12 : a.notas[i]
    nota(c, musica, 'square', hz(m + 12), t, COLCHEIA * 0.9, 0.18)

    if (tempo === 0 || tempo === 3 || tempo === 4 || tempo === 6) nota(c, musica, 'triangle', hz(tempo === 6 ? a.baixo + 12 : a.baixo), t, COLCHEIA * 1.6, 0.5)
    // bumbo no 1 e no 3, chimbal no contratempo
    if (tempo === 0 || tempo === 4) nota(c, musica, 'sine', 140, t, 0.18, 0.7, 40)
    if (tempo % 2 === 1) chiado(c, musica, t, 0.04, 0.12, 'highpass', 7000)
    // caixa no 2 e no 4, mais fraquinha
    if (tempo === 2 || tempo === 6) chiado(c, musica, t, 0.1, 0.18, 'bandpass', 1800)

    proximo += COLCHEIA
    passoMusica++
  }
}

function tocarMusica() {
  if (tocando || !ctx || !musicaLiberada) return
  tocando = true
  proximo = ctx.currentTime + 0.1
  // entra devagar pra não assustar
  musica.gain.setValueAtTime(0, ctx.currentTime)
  musica.gain.linearRampToValueAtTime(VOL_MUSICA, ctx.currentTime + 2)
  agendar()
  relogio = window.setInterval(agendar, 50)
}

// ---------- efeitos ----------

let pe = 0

// passo no chão de cimento, alterna um pé mais grave e outro mais agudo
export function somPasso() {
  const c = pronto()
  if (!c) return
  pe = 1 - pe
  chiado(c, efeitos, c.currentTime, 0.06, 0.7, 'lowpass', pe ? 700 : 900)
  nota(c, efeitos, 'triangle', pe ? 90 : 110, c.currentTime, 0.05, 0.5, 50)
}

// neon falhando, um som só pra falha inteira (a luz apaga duas vezes, mas soa como uma coisa contínua)
export function somLetreiro() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime
  const dur = 0.32

  // zumbido de 120hz do tubo, que treme sem ritmo certo e vai sumindo
  const o = c.createOscillator()
  o.type = 'sawtooth'
  o.frequency.value = 120
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 900
  f.Q.value = 0.8
  const g = c.createGain()
  g.gain.setValueAtTime(0, t)
  let s = 0
  while (s < dur) {
    // pedaços de tamanho aleatório, uns acesos e outros quase mudos
    const fade = 1 - s / dur
    g.gain.setTargetAtTime(Math.random() < 0.6 ? 0.1 * fade : 0.015 * fade, t + s, 0.004)
    s += 0.01 + Math.random() * 0.025
  }
  g.gain.setTargetAtTime(0, t + dur, 0.01)
  o.connect(f).connect(g).connect(efeitos)
  o.start(t)
  o.stop(t + dur + 0.08)

  // uma faísca no começo e o "tink" do reator quando a luz firma
  chiado(c, efeitos, t, 0.02, 0.09, 'highpass', 4000)
  nota(c, efeitos, 'triangle', 2600, t + 0.24, 0.04, 0.03)
}

// anilha batendo duas vezes, como se ele fizesse uma repetição no aparelho
export function somTreino() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime
  for (const [d, f] of [
    [0, 1],
    [0.28, 0.85],
  ]) {
    chiado(c, efeitos, t + d, 0.08, 0.4, 'bandpass', 2500 * f)
    nota(c, efeitos, 'square', 520 * f, t + d, 0.14, 0.12, 380 * f)
    nota(c, efeitos, 'triangle', 1560 * f, t + d, 0.25, 0.1)
  }
}

// soco no saco: um baque grave de couro com um estalo curtinho por cima
export function somSoco() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime
  nota(c, efeitos, 'sine', 160, t, 0.16, 0.8, 55)
  chiado(c, efeitos, t, 0.09, 0.6, 'lowpass', 1200)
  chiado(c, efeitos, t, 0.025, 0.25, 'bandpass', 3200)
}

// código secreto: arpejo subindo rápido, tipo pegar vida extra em jogo antigo
export function somSegredo() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime
  ;[64, 67, 76, 72, 74, 79].forEach((m, i) => nota(c, efeitos, 'square', hz(m), t + i * 0.08, 0.1, 0.1))
}

// tiro no alvo: estalo seco e um "tim" metálico agudo logo depois
export function somHeadshot() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime
  chiado(c, efeitos, t, 0.05, 0.5, 'highpass', 2500)
  nota(c, efeitos, 'sine', 180, t, 0.08, 0.4, 60)
  nota(c, efeitos, 'triangle', 2300, t + 0.05, 0.35, 0.16)
  nota(c, efeitos, 'triangle', 3450, t + 0.05, 0.25, 0.08)
}

// alongamento: um "fuuu" suave subindo quando os braços abrem e um mais baixinho descendo quando relaxa
export function somAlongar(subindo: boolean) {
  const c = pronto()
  if (!c) return
  const t = c.currentTime
  const dur = subindo ? 0.55 : 0.4
  const o = c.createOscillator()
  o.type = 'sine'
  o.frequency.setValueAtTime(subindo ? 330 : 440, t)
  o.frequency.exponentialRampToValueAtTime(subindo ? 520 : 300, t + dur)
  const g = c.createGain()
  // entra e sai devagar, sem estalo no começo
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(subindo ? 0.1 : 0.05, t + dur * 0.4)
  g.gain.linearRampToValueAtTime(0, t + dur)
  o.connect(g).connect(efeitos)
  o.start(t)
  o.stop(t + dur + 0.02)
}

// bip da barra de carregamento, o passo vai de 1 a 20 (um a cada 5%) e cada um é uma nota acima
const pentatonica = [0, 2, 4, 7, 9]
export function somCarregando(passo: number) {
  const c = pronto()
  if (!c) return
  const i = passo - 1
  const m = 48 + 12 * Math.floor(i / 5) + pentatonica[i % 5]
  nota(c, efeitos, 'square', hz(m), c.currentTime, 0.06, 0.07)
  nota(c, efeitos, 'triangle', hz(m - 12), c.currentTime, 0.06, 0.12)
}

// chegou em 100%: acorde brilhante de "pronto"
export function somCarregado() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime + 0.05
  for (const m of [72, 79, 84, 88]) nota(c, efeitos, 'square', hz(m), t, 0.5, 0.05)
  nota(c, efeitos, 'triangle', hz(60), t, 0.5, 0.2)
}

// fanfarra de treino completo
export function somConcluido() {
  const c = pronto()
  if (!c) return
  const t = c.currentTime + 0.5
  const subida = [72, 76, 79, 84]
  subida.forEach((m, i) => nota(c, efeitos, 'square', hz(m), t + i * 0.1, 0.12, 0.14))
  // acorde final segurado
  const fim = t + subida.length * 0.1
  for (const m of [72, 76, 79, 84]) nota(c, efeitos, 'square', hz(m), fim, 0.9, 0.08)
  nota(c, efeitos, 'triangle', hz(48), fim, 0.9, 0.3)
}
