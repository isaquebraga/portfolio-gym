// guarda no navegador quais aparelhos a pessoa já viu, pra se ela fechar a aba e voltar logo o treino continuar
// depois de 1h longe o treino zera e começa do zero
import { aparelhosPt } from '../data/aparelhos'
import type { AparelhoId } from './sala'

const CHAVE = 'portfolio-gym:vistos'
const VALIDADE = 60 * 60 * 1000
const ids = aparelhosPt.map((a) => a.id)

let atuais: AparelhoId[] = []

export function lerVistos(): AparelhoId[] {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
    // o formato antigo era só a lista, sem horário, então também cai aqui e zera
    if (!salvo || !Array.isArray(salvo.vistos) || typeof salvo.em !== 'number') return []
    if (Date.now() - salvo.em > VALIDADE) {
      localStorage.removeItem(CHAVE)
      return []
    }
    // filtra pra não quebrar se um dia algum aparelho mudar de nome
    atuais = ids.filter((id) => salvo.vistos.includes(id))
    return atuais
  } catch {
    return []
  }
}

export function salvarVistos(vistos: AparelhoId[]) {
  atuais = vistos
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ vistos, em: Date.now() }))
  } catch {
    // sem localStorage só não lembra na próxima visita
  }
}

// já passou por aqui faz pouco tempo? a intro fica mais curta e aparece o bem-vindo de volta
export const voltou = lerVistos().length > 0

// renova o horário quando a pessoa sai, assim a 1h conta de quando ela fechou a aba
// e não de quando viu o último aparelho
addEventListener('pagehide', () => {
  if (atuais.length) salvarVistos(atuais)
})
