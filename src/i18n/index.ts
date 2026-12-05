// idioma do site: começa no do navegador (inglês se não for português) e guarda a escolha pra próxima visita
import { computed, ref, watchEffect } from 'vue'
import { textos } from './textos'

export { textos }
import { aparelhosPt, type Aparelho } from '../data/aparelhos'
import { aparelhosEn } from '../data/aparelhos.en'

export type Idioma = 'pt' | 'en'
export const idiomas: Idioma[] = ['pt', 'en']

const CHAVE = 'portfolio-gym:idioma'

// alguns navegadores bloqueiam o localStorage (cookies desligados, por exemplo) e aí ele dá erro em vez de devolver null
function lerSalvo() {
  try {
    return localStorage.getItem(CHAVE)
  } catch {
    return null
  }
}

function inicial(): Idioma {
  const salvo = lerSalvo()
  if (idiomas.includes(salvo as Idioma)) return salvo as Idioma
  // quem não tem o navegador em português provavelmente lê melhor em inglês
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en'
}

export const idioma = ref<Idioma>(inicial())

export function escolherIdioma(i: Idioma) {
  idioma.value = i
  try {
    localStorage.setItem(CHAVE, i)
  } catch {
    // sem localStorage só não lembra na próxima visita
  }
}

// avisa o navegador e o leitor de tela de qual idioma tá na página
watchEffect(() => {
  document.documentElement.lang = idioma.value === 'pt' ? 'pt-BR' : 'en'
})

const conteudo: Record<Idioma, Aparelho[]> = { pt: aparelhosPt, en: aparelhosEn }

export const ui = computed(() => textos[idioma.value])
export const aparelhos = computed(() => conteudo[idioma.value])
// nome de cada aparelho no idioma atual, é o que vai escrito na placa da sala
export const nomes = computed(() => Object.fromEntries(aparelhos.value.map((a) => [a.id, a.nome])) as Record<Aparelho['id'], string>)
