// boneco feito com folha de sprites no formato lpc (quadros de 64x64, uma linha por direção)
// pra trocar de boneco é só trocar a imagem e ajustar os números aqui embaixo
import folhaSrc from '../assets/sprites/boneco_lpc.png'

export type Dir = 'cima' | 'esq' | 'baixo' | 'dir'

export const folha = {
  src: folhaSrc,
  // tamanho de cada quadro na imagem
  w: 64,
  h: 64,
  // quantos px do fundo do quadro até o pé
  pe: 4,
  // linha de cada direção andando, o quadro 0 é ele parado e do 1 ao 8 é o passo
  andar: { cima: 0, esq: 1, baixo: 2, dir: 3 } as Record<Dir, number>,
  passos: 8,
  // linha de cada direção parado, com 2 quadros respirando
  // no boneco atual os 2 são o quadro 0 do andar, porque o idle da folha original vinha sem a regata
  parado: { cima: 4, esq: 5, baixo: 6, dir: 7 } as Record<Dir, number>,
  // linha da cintura no quadro, daqui pra cima o tronco desce 1px quando ele respira
  cintura: 46,
  // alongamento que ele faz de vez em quando parado (veio da linha de magia da folha lpc, que ainda tem a regata)
  alongar: {
    linhas: { cima: 8, esq: 9, baixo: 10, dir: 11 } as Record<Dir, number>,
    // quanto tempo cada quadro fica na tela, segura mais com os braços abertos e lá em cima
    tempos: [140, 140, 140, 160, 450, 700, 220],
    // espera esse tanto parado antes do primeiro e repete nesse intervalo
    espera: 4000,
    intervalo: 9000,
  },
  // golpe pra frente da folha lpc (ainda com a regata), vira o soco no saco
  // na linha dele virado pra direita, que é como ele fica no saco, tem uma luva vermelha desenhada em cima de cada mão
  golpe: {
    linhas: { cima: 12, esq: 13, baixo: 14, dir: 15 } as Record<Dir, number>,
    quadros: 8,
    tempo: 60,
    // quadro em que o braço tá esticado, é quando o saco leva a pancada
    impacto: 5,
  },
}

// o que ele tá fazendo no aparelho agora: socando o saco ou correndo na esteira
// ha é quanto tempo faz que começou
export interface Acao {
  tipo: 'soco' | 'correr'
  ha: number
}

// dois jabs seguidos com uma pausinha entre eles
export const SOCOS = 2
export const INTERVALO_SOCO = 560
export const DURACAO = { soco: SOCOS * INTERVALO_SOCO, correr: 3200 }

// momento de cada pancada desde o começo do soco, usado pro saco balançar e pro som
export const pancadas = Array.from({ length: SOCOS }, (_, i) => i * INTERVALO_SOCO + folha.golpe.impacto * folha.golpe.tempo)

export interface EstadoBoneco {
  andando: boolean
  respira: number
  // tempo desde que começou a andar, pra rodar o ciclo do passo
  andandoHa: number
  // tempo desde que parou, pra saber quando alongar
  paradoHa: number
  dir: Dir
  acao?: Acao
}

// quadro do alongamento agora, ou -1 se não é hora de alongar
export function quadroAlongando(paradoHa: number) {
  const { tempos, espera, intervalo } = folha.alongar
  const t = paradoHa - espera
  if (t < 0) return -1
  let resto = t % intervalo
  for (let i = 0; i < tempos.length; i++) {
    if (resto < tempos[i]) return i
    resto -= tempos[i]
  }
  return -1
}

export function desenharFolha(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, e: EstadoBoneco) {
  const dx = x - folha.w / 2
  const dy = y - folha.h + folha.pe

  if (e.acao?.tipo === 'soco') {
    // cada jab roda os 8 quadros e segura o último até o próximo
    const q = Math.min(Math.floor((e.acao.ha % INTERVALO_SOCO) / folha.golpe.tempo), folha.golpe.quadros - 1)
    ctx.drawImage(img, q * folha.w, folha.golpe.linhas[e.dir] * folha.h, folha.w, folha.h, dx, dy, folha.w, folha.h)
    return
  }
  if (e.acao?.tipo === 'correr') {
    // na esteira é o passo normal, só que mais rápido
    const coluna = 1 + (Math.floor(e.acao.ha / 50) % folha.passos)
    ctx.drawImage(img, coluna * folha.w, folha.andar[e.dir] * folha.h, folha.w, folha.h, dx, dy, folha.w, folha.h)
    return
  }

  if (e.andando) {
    // 8 quadros de passo a cada ~2 tiles, fica com cara de passada normal
    const coluna = 1 + (Math.floor(e.andandoHa / 70) % folha.passos)
    ctx.drawImage(img, coluna * folha.w, folha.andar[e.dir] * folha.h, folha.w, folha.h, dx, dy, folha.w, folha.h)
    return
  }

  const alonga = quadroAlongando(e.paradoHa)
  if (alonga >= 0) {
    ctx.drawImage(img, alonga * folha.w, folha.alongar.linhas[e.dir] * folha.h, folha.w, folha.h, dx, dy, folha.w, folha.h)
    return
  }

  // parado os quadros da folha são iguais, então a respiração é feita aqui:
  // pernas no lugar e o tronco pra cima da cintura descendo 1px no meio do ciclo
  const sy = folha.parado[e.dir] * folha.h
  const c = folha.cintura
  ctx.drawImage(img, 0, sy + c, folha.w, folha.h - c, dx, dy + c, folha.w, folha.h - c)
  ctx.drawImage(img, 0, sy, folha.w, c, dx, dy + e.respira, folha.w, c)
}
