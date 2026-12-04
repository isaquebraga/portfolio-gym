// o boneco (eu): cabelo ondulado com taper fade, óculos, barba e regata laranja
// cada "pixel" do desenho vira um quadrado de P x P no canvas

import { sombra } from './sala'

const P = 2

const cores: Record<string, string> = {
  H: '#3b2416', // cabelo
  h: '#5c3b25', // brilho do cabelo
  F: '#9a7a64', // laterais raspadas do fade
  S: '#f0c8a8', // pele
  s: '#d6a585', // sombra da pele
  B: '#4a2e1c', // barba
  b: '#3a2214', // bigode, um pouco mais escuro
  G: '#16110e', // armação dos óculos
  L: '#a9d4e6', // reflexo da lente
  O: '#ff8c2a', // regata
  o: '#d96f17', // sombra da regata
  K: '#2b2b2b', // bermuda
  k: '#1c1c1c', // sombra da bermuda
  W: '#f2e6d6', // tênis
  w: '#8a7a6a', // sola
}

// cabeça vista de frente e de costas, 10 x 12
const cabecaFrente = [
  '.hHHhHHh..',
  'hHHHhHHHHh',
  'HHHHHHHHHH',
  'FHSSSSSSHF',
  'FSSSSSSSSF',
  'SGGGSSGGGS',
  'SGLGGGGLGS',
  'SSSSssSSSS',
  'BSSSSSSSSB',
  'BBbbbbbbBB',
  '.BBBSSBBB.',
  '..BBBBBB..',
]
const cabecaCostas = [
  '.hHHhHHh..',
  'hHHHhHHHHh',
  'HHHHHHHHHH',
  'HHHHHHHHHH',
  'FHHHHHHHHF',
  'FFHHHHHHFF',
  'SFFFFFFFFS',
  'SFFFFFFFFS',
  '.FFFFFFFF.',
  '.sFFFFFFs.',
  '..ssssss..',
  '..ssssss..',
]

export type Lado = 'frente' | 'costas'

function px(ctx: CanvasRenderingContext2D, x0: number, y0: number, cor: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = cor
  ctx.fillRect(x0 + x * P, y0 + y * P, w * P, h * P)
}

function matriz(ctx: CanvasRenderingContext2D, x0: number, y0: number, linhas: string[], dx: number, dy: number) {
  linhas.forEach((linha, y) =>
    [...linha].forEach((c, x) => {
      if (c !== '.') px(ctx, x0, y0, cores[c], dx + x, dy + y)
    }),
  )
}

/**
 * desenha o boneco com os pés em (x, y)
 * quadro: 0 a 3 do ciclo de andar (0 e 2 são o passo no meio, 1 e 3 com uma perna levantada)
 * respira: 0 ou 1, sobe o tronco um pixel quando tá parado
 */
export function desenharBoneco(ctx: CanvasRenderingContext2D, x: number, y: number, lado: Lado, andando: boolean, quadro: number, respira: number) {
  const pernaEsq = andando && quadro === 1 ? 1 : 0
  const pernaDir = andando && quadro === 3 ? 1 : 0
  const sobe = andando ? (quadro % 2) : respira
  // braços balançam ao contrário das pernas
  const bracoEsq = andando ? (quadro === 3 ? -1 : quadro === 1 ? 1 : 0) : 0
  const bracoDir = andando ? (quadro === 1 ? -1 : quadro === 3 ? 1 : 0) : 0

  // sombra no chão, redonda e menor quando ele tá no alto do passo
  sombra(ctx, x, y - 1, 13 - sobe, 5, 0.4)

  // tênis e pernas
  px(ctx, x, y, cores.W, -4, -2 - pernaEsq, 3, 1)
  px(ctx, x, y, cores.w, -4, -1 - pernaEsq, 3, 1)
  px(ctx, x, y, cores.W, 1, -2 - pernaDir, 3, 1)
  px(ctx, x, y, cores.w, 1, -1 - pernaDir, 3, 1)
  px(ctx, x, y, cores.S, -3, -6 - pernaEsq, 2, 4)
  px(ctx, x, y, cores.S, 1, -6 - pernaDir, 2, 4)

  const t = -sobe // o resto do corpo sobe junto
  // bermuda
  px(ctx, x, y, cores.K, -4, -10 + t, 8, 4)
  px(ctx, x, y, cores.k, 2, -10 + t, 2, 4)
  px(ctx, x, y, cores.k, -1, -8 + t, 1, 2)

  // braços (atrás do tronco quando tá de costas não muda nada no pixel art, fica igual)
  px(ctx, x, y, cores.S, -6, -17 + t + bracoEsq, 2, 6)
  px(ctx, x, y, cores.s, -6, -12 + t + bracoEsq, 2, 1)
  px(ctx, x, y, cores.S, 4, -17 + t + bracoDir, 2, 6)
  px(ctx, x, y, cores.s, 4, -12 + t + bracoDir, 2, 1)

  // regata
  px(ctx, x, y, cores.O, -4, -17 + t, 8, 7)
  px(ctx, x, y, cores.o, 2, -17 + t, 2, 7)
  px(ctx, x, y, cores.O, -3, -18 + t, 2, 1)
  px(ctx, x, y, cores.O, 1, -18 + t, 2, 1)
  if (lado === 'frente') px(ctx, x, y, cores.S, -1, -18 + t, 2, 2) // decote
  px(ctx, x, y, cores.S, -1, -19 + t, 2, 1) // pescoço

  matriz(ctx, x, y, lado === 'frente' ? cabecaFrente : cabecaCostas, -5, -31 + t)
}
