// guarda no navegador quais aparelhos a pessoa já viu, pra quando ela voltar o treino continuar de onde parou
import { aparelhosPt } from '../data/aparelhos'
import type { AparelhoId } from './sala'

const CHAVE = 'portfolio-gym:vistos'
const ids = aparelhosPt.map((a) => a.id)

export function lerVistos(): AparelhoId[] {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '[]')
    // filtra pra não quebrar se um dia algum aparelho mudar de nome
    return Array.isArray(salvo) ? ids.filter((id) => salvo.includes(id)) : []
  } catch {
    return []
  }
}

export function salvarVistos(vistos: AparelhoId[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(vistos))
  } catch {
    // sem localStorage só não lembra na próxima visita
  }
}

// já passou por aqui antes? a intro fica mais curta e aparece o bem-vindo de volta
export const voltou = lerVistos().length > 0
