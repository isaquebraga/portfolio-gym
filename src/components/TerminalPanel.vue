<script setup lang="ts">
import { computed } from 'vue'
import { aparelhos, idioma, ui } from '../i18n'
import PixelIcon from './PixelIcon.vue'
import TextoPixel from './TextoPixel.vue'
import type { AparelhoId } from '../game/sala'

import benchIcon from '../assets/icons/bench_press.png'
import treadIcon from '../assets/icons/treadmill.png'
import dumbbellIcon from '../assets/icons/dumbbell.png'
import glovesIcon from '../assets/icons/red_boxing_gloves.png'
import clipboardIcon from '../assets/icons/clipboard.png'
import plateIcon from '../assets/icons/weight_plate.png'

const props = defineProps<{ painel: AparelhoId | null; vistos: AparelhoId[] }>()
const emit = defineEmits<{ escolher: [id: AparelhoId] }>()

const icones: Record<AparelhoId, string> = {
  projetos: benchIcon,
  carreira: treadIcon,
  educacao: plateIcon,
  habilidades: dumbbellIcon,
  sobre: glovesIcon,
  contato: clipboardIcon,
}

const atual = computed(() => aparelhos.value.find((a) => a.id === props.painel))
</script>

<template>
  <aside class="panel">
    <div class="term">{{ ui.ficha }}</div>

    <!-- conteúdo muda com o aparelho, a key faz a animação de entrada rodar de novo -->
    <section :key="`${painel ?? 'inicio'}-${idioma}`" class="content" aria-live="polite">
      <template v-if="atual">
        <div class="kicker">{{ atual.nome }}</div>
        <h2><TextoPixel :texto="atual.secao.toUpperCase()" /></h2>
        <p class="frase">{{ atual.frase }}</p>

        <!-- ficha de jogador, tipo tela de escolher personagem -->
        <div v-if="atual.perfil" class="perfil">
          <div class="moldura">
            <img :src="atual.perfil.foto" :alt="atual.perfil.alt" width="112" height="112" />
            <span class="p1">P1</span>
          </div>
          <dl>
            <div v-for="st in atual.perfil.stats" :key="st.rotulo">
              <dt>{{ st.rotulo }}</dt>
              <dd>{{ st.valor }}</dd>
            </div>
          </dl>
        </div>

        <p v-for="t in atual.texto" :key="t" class="txt">{{ t }}</p>

        <article v-for="(p, i) in atual.projetos" :key="p.nome" class="card">
          <div class="num">#{{ String(i + 1).padStart(2, '0') }}</div>
          <h3>{{ p.nome }}</h3>
          <p>{{ p.descricao }}</p>
          <div class="tags">
            <span v-for="t in p.tags" :key="t">{{ t }}</span>
          </div>
          <div class="card-links">
            <a v-if="p.demo" :href="p.demo.href" target="_blank" rel="noopener" class="link">{{ p.demo.label }} →</a>
            <a v-if="p.link" :href="p.link.href" target="_blank" rel="noopener" class="link">{{ p.link.label }} →</a>
          </div>
        </article>

        <ol v-if="atual.etapas" class="timeline">
          <li v-for="e in atual.etapas" :key="e.titulo">
            <span class="periodo">{{ e.periodo }}</span>
            <strong>{{ e.titulo }}</strong>
            <span class="lugar">{{ e.lugar }}</span>
            <p v-if="e.texto">{{ e.texto }}</p>
          </li>
        </ol>

        <section v-if="atual.cursos" class="cursos">
          <h3 class="divisor">{{ ui.cursos }}</h3>
          <div v-for="g in atual.cursos" :key="g.titulo" class="grupo">
            <h4>{{ g.titulo }}</h4>
            <div class="tags">
              <span v-for="t in g.itens" :key="t">{{ t }}</span>
            </div>
          </div>
        </section>

        <div v-for="g in atual.grupos" :key="g.titulo" class="grupo">
          <h4>{{ g.titulo }}</h4>
          <div class="tags" :class="{ destaque: g.destaque }">
            <span v-for="t in g.itens" :key="t">{{ t }}</span>
          </div>
        </div>

        <div v-if="atual.links" class="links">
          <a v-for="l in atual.links" :key="l.href" :href="l.href" target="_blank" rel="noopener">
            <span class="ico"><PixelIcon v-if="l.icone" :nome="l.icone" /></span>{{ l.label }} →
          </a>
        </div>
      </template>

      <template v-else>
        <!-- as três primeiras linhas formam uma frase só: oi, eu me chamo isaque braga e sou dev -->
        <div class="kicker">{{ ui.oi }}</div>
        <h2>ISAQUE BRAGA</h2>
        <p class="frase">{{ ui.souDev }}</p>
        <p v-for="t in ui.boasVindas" :key="t" class="txt">{{ t }}</p>
      </template>
    </section>

    <nav class="goto" :aria-label="ui.irPara">
      <div class="goto-title">{{ ui.irPara }}</div>
      <button
        v-for="a in aparelhos"
        :key="a.id"
        :class="{ on: a.id === painel }"
        :aria-current="a.id === painel ? 'true' : undefined"
        @click="emit('escolher', a.id)"
      >
        <img :src="icones[a.id]" alt="" />
        {{ a.secao }}
        <span v-if="vistos.includes(a.id)" class="done" :aria-label="ui.visto">✓</span>
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.panel {
  background: var(--panel);
  border-left: 3px solid var(--accent);
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  overflow: hidden;
  min-height: 0;
}
.term {
  font: 9px var(--font-title);
  color: var(--accent);
  letter-spacing: 1px;
}

/* só o conteúdo rola, assim o menu de baixo fica sempre na tela mesmo nas seções compridas */
.content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 10px;
  animation: entra 0.25s ease-out;
}
/* barra de rolagem quadradona, no laranja do site */
.content::-webkit-scrollbar {
  width: 8px;
}
.content::-webkit-scrollbar-track {
  background: #1a130f;
}
.content::-webkit-scrollbar-thumb {
  background: var(--accent);
  border: 2px solid #1a130f;
}
.content::-webkit-scrollbar-thumb:hover {
  background: var(--second);
}
/* o firefox não tem os de cima, então usa o jeito dele */
@supports not selector(::-webkit-scrollbar) {
  .content {
    scrollbar-width: thin;
    scrollbar-color: var(--accent) #1a130f;
  }
}
.kicker {
  font: 9px var(--font-title);
  color: var(--second);
  opacity: 0.8;
}
h2 {
  font: 18px var(--font-title);
  font-weight: 400;
  margin: 10px 0 6px;
}
.frase {
  opacity: 0.6;
  margin-bottom: 14px;
}
.txt {
  margin-bottom: 10px;
}
/* ficha do sobre mim: caixa escura igual aos cards, foto na esquerda e atributos na direita
   o arquivo da foto tem mais que o dobro do tamanho pra ficar nítida em tela de celular */
.perfil {
  display: flex;
  align-items: center;
  gap: 16px;
  background: var(--bg);
  border: 2px solid #3a2a1f;
  box-shadow: 5px 5px 0 #0b0908;
  padding: 12px;
  margin: 2px 0 18px;
}
.moldura {
  position: relative;
  flex-shrink: 0;
  line-height: 0;
}
.moldura img {
  display: block;
  border: 3px solid var(--accent);
}
/* seloizinho de player 1 no canto da foto */
.p1 {
  position: absolute;
  left: -2px;
  bottom: -8px;
  background: var(--accent);
  color: var(--bg);
  font: 8px var(--font-title);
  line-height: 1;
  padding: 4px 5px;
}
.perfil dl {
  display: grid;
  gap: 8px;
  min-width: 0;
}
.perfil dt {
  font: 8px var(--font-title);
  color: var(--second);
  opacity: 0.8;
  text-transform: uppercase;
}
.perfil dd {
  margin: 2px 0 0;
  font-size: 20px;
  line-height: 1.1;
}

.card {
  background: var(--bg);
  border: 2px solid #3a2a1f;
  padding: 14px;
  margin-bottom: 12px;
}
.num {
  font: 10px var(--font-title);
  color: var(--accent);
}
h3 {
  font: 12px var(--font-title);
  font-weight: 400;
  margin: 8px 0 6px;
  line-height: 1.5;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}
.tags span {
  border: 1px solid var(--second);
  color: var(--second);
  padding: 0 6px;
  font-size: 18px;
}
/* a stack principal ganha as tags preenchidas pra saltar no meio das outras */
.tags.destaque span {
  background: var(--second);
  color: var(--bg);
}
.link,
.links a {
  color: var(--second);
  display: inline-block;
  margin-top: 10px;
}
.card-links {
  display: flex;
  flex-wrap: wrap;
  column-gap: 18px;
}
.links {
  display: grid;
  gap: 2px;
}
/* caixinha de largura fixa pro ícone, assim os textos dos links ficam alinhados */
.links a {
  display: flex;
  align-items: center;
}
.ico {
  width: 30px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

/* linha do tempo com uma bolinha laranja em cada etapa */
.timeline {
  list-style: none;
  border-left: 2px solid #3a2a1f;
  margin-left: 4px;
}
.timeline li {
  position: relative;
  padding: 0 0 18px 18px;
  display: grid;
}
.timeline li::before {
  content: '';
  position: absolute;
  left: -7px;
  top: 4px;
  width: 12px;
  height: 12px;
  background: var(--accent);
}
.timeline li:not(:first-child)::before {
  background: var(--panel);
  border: 2px solid var(--accent);
}
.periodo {
  font: 9px var(--font-title);
  color: var(--accent);
  margin-bottom: 6px;
}
.lugar {
  opacity: 0.6;
}
.timeline p {
  margin-top: 4px;
}

/* título com uma linha seguindo até a borda, separa os cursos da linha do tempo */
.divisor {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 9px var(--font-title);
  font-weight: 400;
  color: var(--accent);
}
.divisor::after {
  content: '';
  flex: 1;
  height: 2px;
  background: #3a2a1f;
}
.cursos .divisor {
  margin-bottom: 12px;
}

.grupo {
  margin-bottom: 14px;
}
h4 {
  font: 9px var(--font-title);
  font-weight: 400;
  opacity: 0.7;
}

.goto {
  margin-top: auto;
  display: grid;
  gap: 6px;
}
.goto-title {
  font: 9px var(--font-title);
  opacity: 0.6;
  margin-bottom: 2px;
}
.goto button {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border: 2px solid #3a2a1f;
  text-align: left;
  font-size: 20px;
}
.goto button:hover,
.goto button:focus-visible {
  border-color: var(--second);
}
.goto button img {
  width: 24px;
  height: 24px;
  image-rendering: pixelated;
}
.goto button.on {
  border-color: var(--accent);
  color: var(--accent);
}
.done {
  margin-left: auto;
  color: var(--second);
  font: 8px var(--font-title);
}

@media (max-width: 900px) {
  .panel {
    border-left: 0;
    border-top: 3px solid var(--accent);
    overflow: visible;
  }
  .content {
    overflow: visible;
  }
}

/* celular deitado: painel do lado da sala com pouca altura, então o menu vira duas colunas */
@media (orientation: landscape) and (max-height: 500px) {
  .panel {
    border-top: 0;
    border-left: 3px solid var(--accent);
    overflow: hidden;
    padding: 12px 14px;
    gap: 10px;
  }
  .content {
    overflow-y: auto;
  }
  .goto {
    grid-template-columns: 1fr 1fr;
    gap: 4px;
  }
  .goto-title {
    grid-column: 1 / -1;
  }
  .goto button {
    font-size: 17px;
    padding: 3px 6px;
    gap: 6px;
  }
  .goto button img {
    width: 20px;
    height: 20px;
  }
}

@keyframes entra {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .content {
    animation: none;
  }
}
</style>
