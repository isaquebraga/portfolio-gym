<script setup lang="ts">
import { computed } from 'vue'
import { aparelhos } from '../data/aparelhos'
import type { AparelhoId } from '../game/sala'

import benchIcon from '../assets/icons/bench_press.png'
import treadIcon from '../assets/icons/treadmill.png'
import dumbbellIcon from '../assets/icons/dumbbell.png'
import bagIcon from '../assets/icons/punching_bag.png'
import clipboardIcon from '../assets/icons/clipboard.png'

const props = defineProps<{ painel: AparelhoId | null; vistos: AparelhoId[] }>()
const emit = defineEmits<{ escolher: [id: AparelhoId] }>()

const icones: Record<AparelhoId, string> = {
  projetos: benchIcon,
  carreira: treadIcon,
  habilidades: dumbbellIcon,
  sobre: bagIcon,
  contato: clipboardIcon,
}

const atual = computed(() => aparelhos.find((a) => a.id === props.painel))
</script>

<template>
  <aside class="panel">
    <div class="term">&gt; TERMINAL // PORTFOLIO GYM</div>

    <!-- conteúdo muda com o aparelho, a key faz a animação de entrada rodar de novo -->
    <section :key="painel ?? 'inicio'" class="content" aria-live="polite">
      <template v-if="atual">
        <div class="kicker">{{ atual.nome }}</div>
        <h2>{{ atual.secao.toUpperCase() }}</h2>
        <p class="frase">{{ atual.frase }}</p>

        <p v-for="t in atual.texto" :key="t" class="txt">{{ t }}</p>

        <article v-for="(p, i) in atual.projetos" :key="p.nome" class="card">
          <div class="num">#{{ String(i + 1).padStart(2, '0') }}</div>
          <h3>{{ p.nome }}</h3>
          <p>{{ p.descricao }}</p>
          <div class="tags">
            <span v-for="t in p.tags" :key="t">{{ t }}</span>
          </div>
          <a v-if="p.link" :href="p.link.href" target="_blank" rel="noopener" class="link">{{ p.link.label }} →</a>
        </article>

        <ol v-if="atual.etapas" class="timeline">
          <li v-for="e in atual.etapas" :key="e.titulo">
            <span class="periodo">{{ e.periodo }}</span>
            <strong>{{ e.titulo }}</strong>
            <span class="lugar">{{ e.lugar }}</span>
            <p v-if="e.texto">{{ e.texto }}</p>
          </li>
        </ol>

        <div v-for="g in atual.grupos" :key="g.titulo" class="grupo">
          <h4>{{ g.titulo }}</h4>
          <div class="tags">
            <span v-for="t in g.itens" :key="t">{{ t }}</span>
          </div>
        </div>

        <div v-if="atual.links" class="links">
          <a v-for="l in atual.links" :key="l.href" :href="l.href" target="_blank" rel="noopener">{{ l.label }} →</a>
        </div>
      </template>

      <template v-else>
        <div class="kicker">BEM-VINDO</div>
        <h2>ISAQUE BRAGA</h2>
        <p class="frase">desenvolvedor full stack</p>
        <p class="txt">Essa é a minha academia. Cada aparelho guarda uma parte de quem eu sou.</p>
        <p class="txt">Anda até um aparelho pra ver o que tem nele, ou usa os atalhos aqui embaixo.</p>
      </template>
    </section>

    <nav class="goto" aria-label="Ir para">
      <div class="goto-title">IR PARA</div>
      <button
        v-for="a in aparelhos"
        :key="a.id"
        :class="{ on: a.id === painel }"
        :aria-current="a.id === painel ? 'true' : undefined"
        @click="emit('escolher', a.id)"
      >
        <img :src="icones[a.id]" alt="" />
        {{ a.secao }}
        <span v-if="vistos.includes(a.id)" class="done" aria-label="visto">✓</span>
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
  overflow-y: auto;
}
.term {
  font: 9px var(--font-title);
  color: var(--accent);
  letter-spacing: 1px;
}

.content {
  animation: entra 0.25s ease-out;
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
.link,
.links a {
  color: var(--second);
  display: inline-block;
  margin-top: 10px;
}
.links {
  display: grid;
  gap: 2px;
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
