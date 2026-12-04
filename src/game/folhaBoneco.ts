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
}

export interface EstadoBoneco {
  andando: boolean
  respira: number
  // tempo desde que começou a andar, pra rodar o ciclo do passo
  andandoHa: number
  dir: Dir
}

export function desenharFolha(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, e: EstadoBoneco) {
  const linha = e.andando ? folha.andar[e.dir] : folha.parado[e.dir]
  // 8 quadros de passo a cada ~2 tiles, fica com cara de passada normal
  const coluna = e.andando ? 1 + (Math.floor(e.andandoHa / 70) % folha.passos) : e.respira
  ctx.drawImage(img, coluna * folha.w, linha * folha.h, folha.w, folha.h, x - folha.w / 2, y - folha.h + folha.pe, folha.w, folha.h)
}
