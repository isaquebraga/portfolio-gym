// a sala da academia: tamanho do piso, onde fica cada coisa e como desenhar tudo no canvas
import type { Aparelho } from '../data/aparelhos'

import benchSrc from '../assets/sprites/weight_bench.png'
import treadSrc from '../assets/sprites/treadmill.png'
import rackSrc from '../assets/sprites/dumbbell_rack.png'
import bagSrc from '../assets/sprites/punching_bag.png'
import lockersSrc from '../assets/sprites/lockers.png'
import plateSrc from '../assets/sprites/plate_tree.png'

export type AparelhoId = Aparelho['id']
export type Tile = [number, number]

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
  balcao?: true
  aparelho?: AparelhoId
  label?: string
  // tile onde o boneco para pra usar o aparelho
  usa?: Tile
}

export const pecas: Peca[] = [
  { x: 7, y: 0, sprite: plateSrc },
  { x: 2, y: 0, sprite: treadSrc, aparelho: 'carreira', label: 'ESTEIRA', usa: [2, 1] },
  { x: 5, y: 2, sprite: benchSrc, aparelho: 'projetos', label: 'SUPINO', usa: [4, 2] },
  { x: 1, y: 4, sprite: rackSrc, aparelho: 'habilidades', label: 'HALTERES', usa: [2, 4] },
  { x: 0, y: 6, sprite: lockersSrc },
  { x: 6, y: 5, sprite: bagSrc, aparelho: 'sobre', label: 'SACO', usa: [5, 5] },
  { x: 3, y: 6, balcao: true, aparelho: 'contato', label: 'RECEPÇÃO', usa: [3, 5] },
]

export const inicio: Tile = [4, 4]

const ocupado = new Set(pecas.map((p) => `${p.x},${p.y}`))
export const andavel = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && !ocupado.has(`${x},${y}`)

export const pecaDoAparelho = (id: AparelhoId) => pecas.find((p) => p.aparelho === id)!
export const aparelhoNoTile = (x: number, y: number) => pecas.find((p) => p.usa && p.usa[0] === x && p.usa[1] === y)?.aparelho ?? null

// caminho mais curto andando em 4 direções (bfs simples, o piso é pequeno)
export function caminho(de: Tile, ate: Tile): Tile[] {
  const key = (t: Tile) => `${t[0]},${t[1]}`
  const veio = new Map<string, Tile | null>([[key(de), null]])
  const fila: Tile[] = [de]
  while (fila.length) {
    const atual = fila.shift()!
    if (atual[0] === ate[0] && atual[1] === ate[1]) break
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const prox: Tile = [atual[0] + dx, atual[1] + dy]
      if (!andavel(...prox) || veio.has(key(prox))) continue
      veio.set(key(prox), atual)
      fila.push(prox)
    }
  }
  if (!veio.has(key(ate))) return []
  const rota: Tile[] = []
  for (let t: Tile | null = ate; t && key(t) !== key(de); t = veio.get(key(t)) ?? null) rota.unshift(t)
  return rota
}

// retângulo do desenho de uma peça, pra saber se o clique pegou nela
export function areaDaPeca(p: Peca) {
  const [cx, cy] = iso(p.x, p.y)
  const fy = cy + TH / 2
  return p.balcao ? { x: cx - 28, y: fy - 50, w: 56, h: 50 } : { x: cx - 32, y: fy - 56, w: 64, h: 60 }
}

// ---- desenho ----

export function carregarSprites() {
  const srcs = [...new Set(pecas.map((p) => p.sprite).filter(Boolean))] as string[]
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

function poly(ctx: CanvasRenderingContext2D, pts: Tile[], fill: string) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function losango(ctx: CanvasRenderingContext2D, x: number, y: number, fill: string) {
  const [cx, cy] = iso(x, y)
  poly(ctx, [[cx, cy], [cx + TW / 2, cy + TH / 2], [cx, cy + TH], [cx - TW / 2, cy + TH / 2]], fill)
}

function fundo(ctx: CanvasRenderingContext2D) {
  const back = iso(0, 0)
  const left = iso(0, N)
  const right = iso(N, 0)
  const sobe = (p: Tile, d = 0): Tile => [p[0], p[1] - WALL + d]

  // paredes com um friso em cima
  poly(ctx, [back, left, sobe(left), sobe(back)], '#241a14')
  poly(ctx, [back, right, sobe(right), sobe(back)], '#1c1410')
  poly(ctx, [sobe(back), sobe(left), sobe(left, 6), sobe(back, 6)], '#3a2a1f')
  poly(ctx, [sobe(back), sobe(right), sobe(right, 6), sobe(back, 6)], '#2f2219')

  // porta de garagem na parede da direita
  ctx.save()
  ctx.setTransform(1, 0.5, 0, 1, back[0] + 120, back[1] - 38)
  ctx.fillStyle = '#2a1f18'
  ctx.fillRect(0, 0, 110, 92)
  ctx.fillStyle = '#16110e'
  for (let i = 6; i < 92; i += 10) ctx.fillRect(0, i, 110, 3)
  ctx.fillStyle = '#ffd23f'
  ctx.fillRect(0, 86, 110, 6)
  ctx.fillStyle = '#16110e'
  for (let i = 0; i < 110; i += 14) ctx.fillRect(i, 86, 7, 6)
  ctx.restore()

  // letreiro neon na parede da esquerda
  const s = iso(0, 4.6)
  ctx.save()
  ctx.setTransform(1, -0.5, 0, 1, s[0], s[1] - 78)
  ctx.font = '26px "Press Start 2P"'
  ctx.fillStyle = '#ff8c2a'
  ctx.shadowColor = '#ff8c2a'
  ctx.shadowBlur = 14
  ctx.fillText('GYM', 0, 0)
  ctx.fillText('GYM', 0, 0)
  ctx.restore()

  // piso xadrez
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) losango(ctx, x, y, (x + y) % 2 ? '#2e221a' : '#382a20')
}

function balcao(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  const w = 28
  const d = 14
  const h = 20
  poly(ctx, [[cx - w, cy - d], [cx, cy], [cx, cy - h], [cx - w, cy - d - h]], '#3a2a1f')
  poly(ctx, [[cx, cy], [cx + w, cy - d], [cx + w, cy - d - h], [cx, cy - h]], '#2a1f18')
  poly(ctx, [[cx - w, cy - d - h], [cx, cy - h], [cx + w, cy - d - h], [cx, cy - 2 * d - h]], '#4a3526')
  poly(ctx, [[cx - w, cy - d - h + 4], [cx, cy - h + 4], [cx, cy - h + 8], [cx - w, cy - d - h + 8]], '#ff8c2a')
  ctx.fillStyle = '#ffd23f'
  ctx.fillRect(cx - 3, cy - h - d - 8, 6, 6)
}

// o bonequinho, desenhado pixel por pixel (cada "pixel" tem 2px)
function boneco(ctx: CanvasRenderingContext2D, x: number, y: number, passo: number) {
  const p = (c: string, px: number, py: number, w: number, h: number) => {
    ctx.fillStyle = c
    ctx.fillRect(x + px * 2, y + py * 2, w * 2, h * 2)
  }
  ctx.globalAlpha = 0.35
  p('#000', -5, -1, 10, 2)
  ctx.globalAlpha = 1
  // pernas alternando quando tá andando
  p('#1c1410', -3, -6 - (passo === 1 ? 1 : 0), 2, 5)
  p('#1c1410', 1, -6 - (passo === 2 ? 1 : 0), 2, 5)
  p('#2a2a2a', -3, -10, 6, 4)
  p('#ff8c2a', -4, -17, 8, 7)
  p('#e0a77f', -6, -16, 2, 5)
  p('#e0a77f', 4, -16, 2, 5)
  p('#e0a77f', -3, -23, 6, 6)
  p('#2a1a10', -3, -24, 6, 2)
  p('#2a1a10', -3, -22, 1, 2)
  p('#16110e', 0, -20, 1, 1)
  p('#16110e', 2, -20, 1, 1)
}

export interface Cena {
  boneco: { x: number; y: number; passo: number }
  ativo: AparelhoId | null
  vistos: AparelhoId[]
  destino: Tile | null
  agora: number
}

export function desenhar(ctx: CanvasRenderingContext2D, sprites: Map<string, HTMLImageElement>, cena: Cena) {
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, W, H)
  fundo(ctx)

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
      const img = p.sprite && sprites.get(p.sprite)
      if (img) ctx.drawImage(img, Math.round(cx - 32), Math.round(fy - 56))
      if (p.balcao) balcao(ctx, cx, fy)
    },
  }))
  const b = cena.boneco
  itens.push({
    prof: b.x + b.y + 0.1,
    desenha: () => {
      const [cx, cy] = iso(b.x, b.y)
      boneco(ctx, Math.round(cx), Math.round(cy + TH / 2), b.passo)
    },
  })
  itens.sort((a, z) => a.prof - z.prof).forEach((i) => i.desenha())

  // nomes dos aparelhos por cima de tudo
  ctx.font = '8px "Press Start 2P"'
  ctx.textAlign = 'center'
  for (const p of pecas) {
    if (!p.label || !p.aparelho) continue
    const [cx, cy] = iso(p.x, p.y)
    const ty = cy + TH / 2 - (p.balcao ? 52 : 72)
    if (p.aparelho === cena.ativo) {
      const w = ctx.measureText(p.label).width + 12
      ctx.fillStyle = '#ff8c2a'
      ctx.fillRect(cx - w / 2, ty - 12, w, 16)
      ctx.beginPath()
      ctx.moveTo(cx - 5, ty + 4)
      ctx.lineTo(cx + 5, ty + 4)
      ctx.lineTo(cx, ty + 9)
      ctx.fill()
      ctx.fillStyle = '#16110e'
    } else if (cena.vistos.includes(p.aparelho)) {
      ctx.fillStyle = 'rgba(255,210,63,.75)'
    } else {
      ctx.fillStyle = 'rgba(242,230,214,.55)'
    }
    ctx.fillText(p.label, cx, ty)
  }
  ctx.textAlign = 'left'
}
