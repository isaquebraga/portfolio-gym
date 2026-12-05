// a sala da academia de garagem: tamanho do piso, onde fica cada coisa e como desenhar tudo no canvas
import type { Aparelho } from '../data/aparelhos'
import { desenharBoneco, type Lado } from './boneco'
import { desenharFolha, folha, pancadas, type Acao, type Dir } from './folhaBoneco'

import benchSrc from '../assets/sprites/weight_bench.png'
import treadSrc from '../assets/sprites/treadmill.png'
import rackSrc from '../assets/sprites/dumbbell_rack.png'
import bagSrc from '../assets/sprites/punching_bag.png'
import lockersSrc from '../assets/sprites/lockers.png'
import plateSrc from '../assets/sprites/plate_tree.png'
import duffelSrc from '../assets/sprites/duffel_bag.png'
import posterSrc from '../assets/sprites/poster_runner.png'
import correioAbertoSrc from '../assets/sprites/correio_aberto.png'
import correioVazioSrc from '../assets/sprites/correio_vazio.png'

export type AparelhoId = Aparelho['id']
export type Tile = [number, number]
export type Direcao = 'cima' | 'baixo' | 'esq' | 'dir'

// tamanho do canvas e do piso isométrico (tile 2:1)
export const W = 640
export const H = 440
export const N = 8
const TW = 64
const TH = 32
const OX = 320
const OY = 140
const WALL = 120

export const iso = (x: number, y: number): Tile => [OX + ((x - y) * TW) / 2, OY + ((x + y) * TH) / 2]

// tela -> tile, é a conta do iso ao contrário
export function telaParaTile(sx: number, sy: number): Tile {
  const a = (sx - OX) / (TW / 2)
  const b = (sy - OY) / (TH / 2)
  return [Math.floor((a + b) / 2), Math.floor((b - a) / 2)]
}

export interface Peca {
  x: number
  y: number
  sprite?: string
  // quantos px do topo do sprite até o pé dele (os de 64px pisam em 56)
  base?: number
  // sprite de quando a seção já foi vista: a caixa de correio começa aberta com a carta e depois fecha
  spriteVisto?: string
  // altura da placa com o nome, acima do pé (os aparelhos altos usam 70)
  placa?: number
  aparelho?: AparelhoId
  // tile onde o boneco para pra usar o aparelho
  usa?: Tile
}

// organizado por zona: força na esquerda, cardio e boxe na direita
// as anilhas da educação na frente, perto dos armários, e a caixa de correio do lado do portão
export const pecas: Peca[] = [
  { x: 1, y: 2, sprite: rackSrc, aparelho: 'habilidades', usa: [2, 2] },
  { x: 1, y: 4, sprite: benchSrc, aparelho: 'projetos', usa: [2, 4] },
  { x: 7, y: 1, sprite: treadSrc, aparelho: 'carreira', usa: [6, 1] },
  { x: 6, y: 5, sprite: bagSrc, aparelho: 'sobre', usa: [5, 5] },
  { x: 0, y: 7, sprite: lockersSrc },
  { x: 3, y: 7, sprite: plateSrc, aparelho: 'educacao', usa: [3, 6] },
  { x: 1, y: 7, sprite: duffelSrc, base: 25 },
  { x: 1, y: 0, sprite: correioAbertoSrc, spriteVisto: correioVazioSrc, aparelho: 'contato', usa: [1, 1], placa: 58 },
]

// tatames de borracha embaixo da área de força e do saco (de x0,y0 até x1,y1, sem incluir o fim)
const tatames = [
  { x0: 0, y0: 1, x1: 3, y1: 6 },
  { x0: 5, y0: 4, x1: 8, y1: 7 },
]

// começa no vão do portão e, quando a intro termina, anda até o meio da garagem e vira de frente
export const inicio: Tile = [3, 0]
export const entrada: Tile = [3, 2]

const ocupado = new Set(pecas.map((p) => `${p.x},${p.y}`))
export const andavel = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && !ocupado.has(`${x},${y}`)

// diagonal só vale se não cortar quina de aparelho
export function podeIr(de: Tile, dx: number, dy: number) {
  const [x, y] = [de[0] + dx, de[1] + dy]
  if (!andavel(x, y)) return false
  if (dx && dy) return andavel(de[0] + dx, de[1]) && andavel(de[0], de[1] + dy)
  return true
}

export const pecaDoAparelho = (id: AparelhoId) => pecas.find((p) => p.aparelho === id)!
export const aparelhoNoTile = (x: number, y: number) => pecas.find((p) => p.usa && p.usa[0] === x && p.usa[1] === y)?.aparelho ?? null

const DIRS: Tile[] = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]

// caminho mais curto em 8 direções (bfs simples, o piso é pequeno)
export function caminho(de: Tile, ate: Tile): Tile[] {
  const key = (t: Tile) => `${t[0]},${t[1]}`
  const veio = new Map<string, Tile | null>([[key(de), null]])
  const fila: Tile[] = [de]
  while (fila.length) {
    const atual = fila.shift()!
    if (atual[0] === ate[0] && atual[1] === ate[1]) break
    for (const [dx, dy] of DIRS) {
      const prox: Tile = [atual[0] + dx, atual[1] + dy]
      if (veio.has(key(prox)) || !podeIr(atual, dx, dy)) continue
      veio.set(key(prox), atual)
      fila.push(prox)
    }
  }
  if (!veio.has(key(ate))) return []
  const rota: Tile[] = []
  for (let t: Tile | null = ate; t && key(t) !== key(de); t = veio.get(key(t)) ?? null) rota.unshift(t)
  return rota
}

// retângulo do desenho de uma peça, pra saber se o clique ou o mouse pegou nela
export function areaDaPeca(p: Peca) {
  const [cx, cy] = iso(p.x, p.y)
  const fy = cy + TH / 2
  return { x: cx - 32, y: fy - 58, w: 64, h: 62 }
}

export function pecaNoPonto(sx: number, sy: number) {
  for (const p of [...pecas].reverse()) {
    if (!p.aparelho) continue
    const a = areaDaPeca(p)
    if (sx >= a.x && sx <= a.x + a.w && sy >= a.y && sy <= a.y + a.h) return p
  }
  const [tx, ty] = telaParaTile(sx, sy)
  return pecas.find((p) => p.x === tx && p.y === ty && p.aparelho) ?? null
}

// ---- desenho ----

export function carregarSprites() {
  const srcs = [...new Set([...pecas.flatMap((p) => [p.sprite, p.spriteVisto]).filter(Boolean), posterSrc, folha.src])] as string[]
  return Promise.all(
    srcs.map(
      (src) =>
        new Promise<[string, HTMLImageElement]>((ok) => {
          const img = new Image()
          img.onload = img.onerror = () => ok([src, img])
          img.src = src
        }),
    ),
  ).then((lista) => new Map(lista))
}

type Ctx = CanvasRenderingContext2D

function poly(ctx: Ctx, pts: Tile[], fill: string | CanvasGradient) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function losango(ctx: Ctx, x: number, y: number, fill: string) {
  const [cx, cy] = iso(x, y)
  poly(ctx, [[cx, cy], [cx + TW / 2, cy + TH / 2], [cx, cy + TH], [cx - TW / 2, cy + TH / 2]], fill)
}

// pinta direto na parede da esquerda (a = 1, b = -0.5) ou da direita (b = 0.5)
function naParede(ctx: Ctx, lado: 'esq' | 'dir', origem: Tile, desenho: () => void) {
  ctx.save()
  ctx.setTransform(1, lado === 'esq' ? -0.5 : 0.5, 0, 1, origem[0], origem[1])
  desenho()
  ctx.restore()
}

function paredes(ctx: Ctx) {
  const back = iso(0, 0)
  const left = iso(0, N)
  const right = iso(N, 0)
  const sobe = (p: Tile, d = 0): Tile => [p[0], p[1] - WALL + d]

  // tijolinho pintado nas paredes, com rodapé e friso
  poly(ctx, [back, left, sobe(left), sobe(back)], '#2a1f18')
  poly(ctx, [back, right, sobe(right), sobe(back)], '#211812')
  naParede(ctx, 'esq', sobe(left), () => {
    ctx.fillStyle = 'rgba(0,0,0,.18)'
    for (let r = 0; r < WALL; r += 10) for (let c = (r / 10) % 2 ? 0 : 12; c < N * 32; c += 24) ctx.fillRect(c, r, 22, 1)
  })
  naParede(ctx, 'dir', sobe(back), () => {
    ctx.fillStyle = 'rgba(0,0,0,.18)'
    for (let r = 0; r < WALL; r += 10) for (let c = (r / 10) % 2 ? 0 : 12; c < N * 32; c += 24) ctx.fillRect(c, r, 22, 1)
  })
  poly(ctx, [sobe(back), sobe(left), sobe(left, 6), sobe(back, 6)], '#3a2a1f')
  poly(ctx, [sobe(back), sobe(right), sobe(right, 6), sobe(back, 6)], '#2f2219')
  poly(ctx, [back, left, [left[0], left[1] - 6], [back[0], back[1] - 6]], '#1a130f')
  poly(ctx, [back, right, [right[0], right[1] - 6], [back[0], back[1] - 6]], '#150f0c')
}

// portão de enrolar meio aberto, com a luz do fim de tarde entrando
function portao(ctx: Ctx, agora: number) {
  const x0 = 2
  const x1 = 5.4
  const alto = 96
  const largura = (x1 - x0) * 32
  const aberto = 30 // quanto do portão tá levantado, de baixo pra cima
  const base = iso(x0, 0)

  naParede(ctx, 'dir', [base[0], base[1] - alto], () => {
    // vão aberto mostrando o lado de fora
    const ceu = ctx.createLinearGradient(0, alto - aberto, 0, alto)
    ceu.addColorStop(0, '#ffb35c')
    ceu.addColorStop(1, '#ffe2a8')
    ctx.fillStyle = ceu
    ctx.fillRect(0, alto - aberto, largura, aberto)
    // chão da rua lá fora
    ctx.fillStyle = '#6b5446'
    ctx.fillRect(0, alto - 6, largura, 6)

    // lâminas do portão
    ctx.fillStyle = '#5a4a40'
    ctx.fillRect(0, 0, largura, alto - aberto)
    for (let i = 4; i < alto - aberto; i += 8) {
      ctx.fillStyle = '#463830'
      ctx.fillRect(0, i, largura, 2)
      ctx.fillStyle = '#6a5a4e'
      ctx.fillRect(0, i + 2, largura, 1)
    }
    // puxador e borda de baixo
    ctx.fillStyle = '#2a201a'
    ctx.fillRect(0, alto - aberto - 4, largura, 4)
    ctx.fillStyle = '#9a8a7e'
    ctx.fillRect(largura / 2 - 8, alto - aberto - 3, 16, 2)

    // caixa do rolo e trilhos
    ctx.fillStyle = '#3a2e27'
    ctx.fillRect(-6, -12, largura + 12, 12)
    ctx.fillStyle = '#4a3c33'
    ctx.fillRect(-6, -12, largura + 12, 3)
    ctx.fillStyle = '#2a201a'
    ctx.fillRect(-6, 0, 6, alto)
    ctx.fillRect(largura, 0, 6, alto)

  })

  // luz entrando pelo chão, tremendo de leve
  const forca = 0.22 + 0.02 * Math.sin(agora / 700)
  const a = iso(x0, 0)
  const b = iso(x1, 0)
  const c = iso(x1 + 0.6, 2.6)
  const d = iso(x0 - 0.2, 2.6)
  const luz = ctx.createLinearGradient(a[0], a[1], d[0], d[1])
  luz.addColorStop(0, `rgba(255,200,120,${forca})`)
  luz.addColorStop(1, 'rgba(255,200,120,0)')
  poly(ctx, [a, b, c, d], luz)

  // faixa zebrada na soleira
  for (let i = 0; i < 8; i++) {
    const t = x0 + ((x1 - x0) * i) / 8
    const t2 = t + (x1 - x0) / 16
    poly(ctx, [iso(t, 0), iso(t2, 0), iso(t2, 0.25), iso(t, 0.25)], '#ffd23f')
  }
}

// o neon falha duas vezes seguidas a cada ~4s, o som do zumbido usa a mesma conta
export function letreiroApagado(agora: number) {
  const q = Math.floor(agora / 80) % 53
  return q === 0 || q === 2
}

// letreiro neon numa placa presa na parede da esquerda, com uma piscada de vez em quando
// na festa do código secreto o neon pisca rápido sem parar
function letreiro(ctx: Ctx, agora: number, festa: boolean) {
  const larg = 104
  const alt = 50
  const pisca = festa ? Math.floor(agora / 90) % 2 === 0 : letreiroApagado(agora)
  const topo = iso(0, 6.6)

  naParede(ctx, 'esq', [topo[0], topo[1] - 108], () => {
    // placa de madeira escura com parafusos
    ctx.fillStyle = '#120d0a'
    ctx.fillRect(0, 0, larg, alt)
    ctx.fillStyle = '#2a1f18'
    ctx.fillRect(0, 0, larg, 2)
    ctx.fillRect(0, alt - 2, larg, 2)
    ctx.fillStyle = '#5a4a40'
    for (const [x, y] of [[3, 3], [larg - 5, 3], [3, alt - 5], [larg - 5, alt - 5]]) ctx.fillRect(x, y, 2, 2)

    const neon = pisca ? '#6a3a14' : '#ff8c2a'
    ctx.shadowColor = '#ff8c2a'
    ctx.shadowBlur = pisca ? 0 : 10

    // tubo em volta
    ctx.strokeStyle = neon
    ctx.lineWidth = 2
    ctx.strokeRect(6, 6, larg - 12, alt - 12)

    ctx.textAlign = 'center'
    ctx.fillStyle = pisca ? '#5a4a20' : '#ffd23f'
    ctx.shadowColor = '#ffd23f'
    ctx.font = '6px "Press Start 2P"'
    ctx.fillText('GARAGEM', larg / 2, 17)
    ctx.fillStyle = neon
    ctx.shadowColor = '#ff8c2a'
    ctx.font = '18px "Press Start 2P"'
    ctx.fillText('GYM', larg / 2 + 1, 40)
    ctx.fillText('GYM', larg / 2 + 1, 40)
    ctx.textAlign = 'left'
    ctx.shadowBlur = 0
  })
}

// pôster de corrida colado na parede da direita, em cima da esteira
const POSTER = 48
const cantoDoPoster = (): Tile => {
  const p = iso(5.8, 0)
  return [p[0], p[1] - 112]
}

// o clique caiu no pôster? desfaz a inclinação da parede da direita (desce meio px a cada px pro lado)
export function noPoster(sx: number, sy: number) {
  const [x0, y0] = cantoDoPoster()
  const u = sx - x0
  const v = sy - y0 - u / 2
  return u >= 0 && u <= POSTER && v >= 0 && v <= POSTER
}

// alvo de treino de mira desenhado pixel a pixel, aparece no lugar do pôster no easter egg
function alvo(ctx: Ctx) {
  const c = POSTER / 2
  // placa clara com borda escura
  ctx.fillStyle = '#16110e'
  ctx.fillRect(2, 0, POSTER - 4, POSTER - 2)
  ctx.fillStyle = '#f2e6d6'
  ctx.fillRect(4, 2, POSTER - 8, POSTER - 6)
  for (let y = 4; y < POSTER - 6; y++)
    for (let x = 6; x < POSTER - 6; x++) {
      const d = Math.hypot(x + 0.5 - c, y + 0.5 - (c - 2))
      if (d > 18) continue
      // anéis alternando vermelho e claro, com o miolo vermelho
      ctx.fillStyle = Math.floor(d / 4) % 2 === 0 ? '#d8312b' : '#f2e6d6'
      ctx.fillRect(x, y, 1, 1)
    }
  // furo do tiro bem no meio
  ctx.fillStyle = '#16110e'
  ctx.fillRect(c - 1, c - 3, 2, 2)
}

function poster(ctx: Ctx, sprites: Map<string, HTMLImageElement>, comAlvo: boolean) {
  const img = sprites.get(posterSrc)
  if (!img) return
  naParede(ctx, 'dir', cantoDoPoster(), () => (comAlvo ? alvo(ctx) : ctx.drawImage(img, 0, 0)))
}

// tatame como uma placa de borracha um pouquinho alta, pra não parecer sombra
function tatame(ctx: Ctx, t: { x0: number; y0: number; x1: number; y1: number }) {
  const e = 3
  const a = iso(t.x0, t.y0)
  const b = iso(t.x1, t.y0)
  const c = iso(t.x1, t.y1)
  const d = iso(t.x0, t.y1)
  const up = (p: Tile): Tile => [p[0], p[1] - e]
  // lados de frente
  poly(ctx, [d, c, up(c), up(d)], '#151110')
  poly(ctx, [c, b, up(b), up(c)], '#1b1614')
  // topo
  poly(ctx, [up(a), up(b), up(c), up(d)], '#2c2522')
  // juntas entre as peças
  ctx.strokeStyle = '#211b18'
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let x = t.x0 + 1; x < t.x1; x++) {
    ctx.moveTo(...up(iso(x, t.y0)))
    ctx.lineTo(...up(iso(x, t.y1)))
  }
  for (let y = t.y0 + 1; y < t.y1; y++) {
    ctx.moveTo(...up(iso(t.x0, y)))
    ctx.lineTo(...up(iso(t.x1, y)))
  }
  ctx.stroke()
  // borda de cima mais clara
  ctx.strokeStyle = '#4a3f38'
  ctx.beginPath()
  ctx.moveTo(...up(d))
  ctx.lineTo(...up(a))
  ctx.lineTo(...up(b))
  ctx.stroke()
}

// sombra redonda e suave no chão
export function sombra(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, forca = 0.35) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx)
  g.addColorStop(0, `rgba(0,0,0,${forca})`)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1, ry / rx)
  ctx.translate(-cx, -cy)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(cx, cy, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

// piso de concreto com tatames de borracha e umas manchas de óleo
function piso(ctx: Ctx) {
  for (let x = 0; x < N; x++)
    for (let y = 0; y < N; y++) {
      losango(ctx, x, y, (x * 7 + y * 3) % 5 === 0 ? '#3b322d' : '#3f3631')
    }
  // juntas do concreto
  ctx.strokeStyle = 'rgba(0,0,0,.22)'
  ctx.lineWidth = 1
  for (let i = 0; i <= N; i += 2) {
    ctx.beginPath()
    ctx.moveTo(...iso(i, 0))
    ctx.lineTo(...iso(i, N))
    ctx.moveTo(...iso(0, i))
    ctx.lineTo(...iso(N, i))
    ctx.stroke()
  }
  for (const t of tatames) tatame(ctx, t)

  // mancha de óleo perto do portão
  const [mx, my] = iso(4.4, 1.6)
  ctx.fillStyle = 'rgba(15,10,8,.35)'
  ctx.beginPath()
  ctx.ellipse(mx, my, 14, 5, 0, 0, Math.PI * 2)
  ctx.fill()
}

function etiqueta(ctx: Ctx, texto: string, cx: number, ty: number, estilo: 'ativo' | 'hover' | 'visto' | 'normal') {
  // 8px é o tamanho em que essa fonte fica nítida, e tudo arredondado pra cair em pixel inteiro
  ctx.font = '8px "Press Start 2P"'
  const larguraTexto = Math.round(ctx.measureText(texto).width)
  const w = larguraTexto + 10
  const x = Math.round(cx - w / 2)
  const y = Math.round(ty)
  if (estilo === 'ativo') {
    ctx.fillStyle = '#ff8c2a'
    ctx.fillRect(x, y - 10, w, 13)
    ctx.beginPath()
    ctx.moveTo(Math.round(cx) - 4, y + 3)
    ctx.lineTo(Math.round(cx) + 4, y + 3)
    ctx.lineTo(Math.round(cx), y + 7)
    ctx.fill()
    ctx.fillStyle = '#16110e'
  } else {
    ctx.fillStyle = 'rgba(22,17,14,.85)'
    ctx.fillRect(x, y - 10, w, 13)
    if (estilo === 'hover') {
      ctx.strokeStyle = '#ff8c2a'
      ctx.lineWidth = 1
      ctx.strokeRect(x + 0.5, y - 9.5, w - 1, 12)
    }
    ctx.fillStyle = estilo === 'visto' ? '#ffd23f' : estilo === 'hover' ? '#ff8c2a' : 'rgba(242,230,214,.75)'
  }
  // em 8px a letra ocupa as 7 linhas logo acima da base, então com a base em y+1 sobram 3px em cima e embaixo
  ctx.fillText(texto, x + 5, y + 1)
}

// aparelhos que dá pra usar de verdade e o que o boneco faz em cada um
export const acoes: Partial<Record<AparelhoId, Acao['tipo']>> = { sobre: 'soco', carreira: 'correr' }

// pra onde ele vira pra usar o aparelho, olhando do tile onde para até o aparelho
// na esteira ele sobe e corre virado pro painel, que fica do lado de -x
export function viradoPara(id: AparelhoId): Dir {
  if (acoes[id] === 'correr') return 'esq'
  const p = pecaDoAparelho(id)
  const dx = p.x - p.usa![0]
  const dy = p.y - p.usa![1]
  const lateral = dx - dy
  return lateral > 0 ? 'dir' : lateral < 0 ? 'esq' : dx + dy > 0 ? 'baixo' : 'cima'
}

// quanto o saco tá inclinado agora: cada pancada dá um empurrão que vai morrendo
function balancoDoSaco(ha: number) {
  let k = 0
  for (const t of pancadas) {
    const e = ha - t
    if (e > 0) k += 0.16 * Math.exp(-e / 260) * Math.sin(e / 45)
  }
  return k
}

// cartinha saindo da portinha da caixa de correio, desenhada pixel a pixel (11 x 8)
function carta(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#16110e'
  ctx.fillRect(x, y, 11, 8)
  ctx.fillStyle = '#f2e6d6'
  ctx.fillRect(x + 1, y + 1, 9, 6)
  // aba do envelope em v
  ctx.fillStyle = '#b09e8c'
  for (let i = 1; i < 5; i++) {
    ctx.fillRect(x + i, y + i, 1, 1)
    ctx.fillRect(x + 10 - i, y + i, 1, 1)
  }
  // lacre vermelho
  ctx.fillStyle = '#d8312b'
  ctx.fillRect(x + 5, y + 4, 1, 2)
}

// quanto tempo a carta leva saindo da caixa depois que ele pega, aí a portinha fecha
export const CARTA_SAINDO = 300

// plaquinha no chão embaixo dele dizendo como usar o aparelho
// no computador vem uma teclinha desenhada com a letra, no celular só o texto
export interface Dica {
  tecla?: string
  texto: string
}

// a fonte só fica nítida em múltiplo de 8px, por isso o texto é 8 e não menor
function dicaDaAcao(ctx: Ctx, dica: Dica, cx: number, topo: number, agora: number) {
  ctx.font = '8px "Press Start 2P"'
  const larguraTexto = Math.round(ctx.measureText(dica.texto).width)
  const TECLA = 13
  const folga = 5
  const w = folga * 2 + larguraTexto + (dica.tecla ? TECLA + 5 : 0)
  const h = 19
  // sobe e desce 1px pra chamar atenção
  const x = Math.round(cx - w / 2)
  const y = Math.round(topo - (Math.floor(agora / 400) % 2))

  // caixa escura com borda amarela, igual o estilo das placas
  ctx.fillStyle = 'rgba(22,17,14,.92)'
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = '#ffd23f'
  ctx.lineWidth = 1
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1)

  let tx = x + folga
  if (dica.tecla) {
    // tecla de teclado: clarinha, com a borda de baixo mais grossa pra parecer que dá pra apertar
    const ky = y + 3
    ctx.fillStyle = '#8a7a6e'
    ctx.fillRect(tx, ky, TECLA, TECLA)
    ctx.fillStyle = '#f2e6d6'
    ctx.fillRect(tx, ky, TECLA, TECLA - 2)
    ctx.fillStyle = '#16110e'
    ctx.fillText(dica.tecla, tx + 3, ky + 9)
    tx += TECLA + 5
  }
  ctx.fillStyle = '#ffd23f'
  ctx.fillText(dica.texto, tx, y + 13)
}

export interface Cena {
  boneco: { x: number; y: number; lado: Lado; dir: Dir; andando: boolean; andandoHa: number; paradoHa: number; quadro: number; respira: number; acao?: Acao }
  // texto da plaquinha de usar o aparelho, quando ele tá parado num que dá pra usar
  dica?: Dica
  ativo: AparelhoId | null
  hover: AparelhoId | null
  vistos: AparelhoId[]
  // nome de cada aparelho no idioma atual, vai escrito na placa
  nomes: Record<AparelhoId, string>
  destino: Tile | null
  agora: number
  // easter eggs: neon piscando na festa do código secreto e o alvo no lugar do pôster
  festa?: boolean
  alvo?: boolean
  // tempo desde que ele pegou a carta do correio, pra animação dela saindo
  cartaHa?: number
}

export function desenhar(ctx: Ctx, sprites: Map<string, HTMLImageElement>, cena: Cena) {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, W, H)
  paredes(ctx)
  letreiro(ctx, cena.agora, !!cena.festa)
  piso(ctx)
  portao(ctx, cena.agora)
  poster(ctx, sprites, !!cena.alvo)

  // brilho pulsando embaixo do aparelho ativo
  if (cena.ativo) {
    const p = pecaDoAparelho(cena.ativo)
    ctx.globalAlpha = 0.3 + 0.15 * Math.sin(cena.agora / 250)
    losango(ctx, p.x, p.y, '#ff8c2a')
    ctx.globalAlpha = 1
  }

  // marquinha no chão de onde o boneco tá indo
  if (cena.destino) {
    ctx.globalAlpha = 0.5
    losango(ctx, cena.destino[0], cena.destino[1], '#ffd23f')
    ctx.globalAlpha = 1
  }

  // tudo de trás pra frente pra um não ficar por cima do outro errado
  type Item = { prof: number; desenha: () => void }
  const itens: Item[] = pecas.map((p) => ({
    prof: p.x + p.y,
    desenha: () => {
      const [cx, cy] = iso(p.x, p.y)
      const fy = cy + TH / 2
      const visto = p.aparelho && cena.vistos.includes(p.aparelho)
      // enquanto a carta tá saindo a caixa ainda fica aberta
      const pegando = p.aparelho === 'contato' && visto && (cena.cartaHa ?? Infinity) < CARTA_SAINDO
      const src = visto && p.spriteVisto && !pegando ? p.spriteVisto : p.sprite
      const img = src && sprites.get(src)
      if (!img) return
      sombra(ctx, cx, fy - 2, img.width / 2.4, 9, 0.3)
      const k = p.aparelho === 'sobre' && cena.boneco.acao?.tipo === 'soco' ? balancoDoSaco(cena.boneco.acao.ha) : 0
      if (k) {
        // inclina o saco a partir da base: quanto mais alto o pixel, mais ele vai pro lado
        ctx.save()
        ctx.translate(cx, fy)
        ctx.transform(1, 0, -k, 1, 0, 0)
        ctx.drawImage(img, Math.round(-img.width / 2), Math.round(-(p.base ?? 56)))
        ctx.restore()
      } else ctx.drawImage(img, Math.round(cx - img.width / 2), Math.round(fy - (p.base ?? 56)))

      // a carta fica saindo do vão da portinha até ele ver o contato
      // ela mexe 1px pra fora e pra dentro, e quando ele pega desliza pra fora sumindo
      if (p.aparelho === 'contato') {
        const x = Math.round(cx - img.width / 2) + 10
        const y = Math.round(fy - (p.base ?? 56)) + 32
        if (!visto) carta(ctx, x - (Math.floor(cena.agora / 600) % 2), y)
        else if (pegando) {
          const t = cena.cartaHa! / CARTA_SAINDO
          ctx.globalAlpha = 1 - t
          carta(ctx, Math.round(x - t * 6), Math.round(y + t * 3))
          ctx.globalAlpha = 1
        }
      }
    },
  }))
  const b = cena.boneco
  // correndo ele fica em cima da lona da esteira, que é um pouco mais alta que o chão
  const esteira = b.acao?.tipo === 'correr' ? pecaDoAparelho('carreira') : null
  const [bcx, bcy] = esteira ? iso(esteira.x, esteira.y) : iso(b.x, b.y)
  const px = Math.round(bcx + (esteira ? 5 : 0))
  const py = Math.round(bcy + TH / 2 - (esteira ? 8 : 0))
  itens.push({
    prof: esteira ? esteira.x + esteira.y + 0.2 : b.x + b.y + 0.1,
    desenha: () => {
      // usa a folha de sprites se carregou, senão cai no boneco desenhado no código
      const img = sprites.get(folha.src)
      if (img?.naturalWidth) {
        // a folha já vem com sombra própria embaixo dos pés
        desenharFolha(ctx, img, px, py, b)
      } else desenharBoneco(ctx, px, py, b.lado, b.andando, b.quadro, b.respira)
    },
  })
  itens.sort((a, z) => a.prof - z.prof).forEach((i) => i.desenha())

  // nomes dos aparelhos por cima de tudo, mas a placa fica transparente quando o boneco passa atrás dela
  const [bx, by] = iso(b.x, b.y)
  const corpo = { x0: bx - 14, x1: bx + 14, y0: by + TH / 2 - 66, y1: by + TH / 2 }
  for (const p of pecas) {
    if (!p.aparelho) continue
    const [cx, cy] = iso(p.x, p.y)
    const ty = cy + TH / 2 - (p.placa ?? 70)
    const estilo =
      p.aparelho === cena.ativo ? 'ativo' : p.aparelho === cena.hover ? 'hover' : cena.vistos.includes(p.aparelho) ? 'visto' : 'normal'
    const tampa = cx + 40 > corpo.x0 && cx - 40 < corpo.x1 && ty + 4 > corpo.y0 && ty - 10 < corpo.y1
    ctx.globalAlpha = tampa && estilo !== 'ativo' ? 0.3 : 1
    etiqueta(ctx, cena.nomes[p.aparelho], cx, ty, estilo)
    ctx.globalAlpha = 1
  }

  // embaixo dos pés, porque em cima da cabeça ela brigava com o nome do aparelho
  if (cena.dica) dicaDaAcao(ctx, cena.dica, px, py + 8, cena.agora)
}
