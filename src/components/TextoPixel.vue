<script setup lang="ts">
import { computed } from 'vue'

// a press start 2p desenha toda maiúscula com acento como se fosse minúscula (CURRíCULO, EDUCAçãO)
// então aqui a letra vai sem acento e o acento é desenhado em pixel por cima, na mesma grade de 8 da fonte
const props = defineProps<{ texto: string }>()

const marcas: Record<string, string> = {
  '́': 'agudo',
  '̀': 'grave',
  '̂': 'circ',
  '̃': 'til',
  '̧': 'ced',
}

const partes = computed(() =>
  [...props.texto].map((c) => {
    const [base, marca] = c.normalize('NFD')
    if (marca && marcas[marca] && /[A-Z]/.test(base)) return { letra: base, acento: marcas[marca] }
    return { letra: c, acento: '' }
  }),
)
</script>

<template>
  <!-- o leitor de tela lê o texto certinho, o desenhado fica escondido dele -->
  <span class="texto-pixel"
    ><span class="so-leitor">{{ texto }}</span
    ><span aria-hidden="true"
      ><template v-for="(p, i) in partes" :key="i"
        ><span v-if="p.acento" class="ac" :class="p.acento">{{ p.letra }}</span
        ><template v-else>{{ p.letra }}</template></template
      ></span
    ></span
  >
</template>

<style scoped>
.so-leitor {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.ac {
  position: relative;
  display: inline-block;
  line-height: 1;
}
/* cada acento é uma mascarazinha de 8 pixels de largura pintada com a cor do texto */
.ac::after {
  content: '';
  position: absolute;
  left: 0;
  width: 1em;
  background: currentColor;
  mask-size: 100% 100%;
}
.agudo::after,
.grave::after,
.circ::after,
.til::after {
  top: -0.375em;
  height: 0.25em;
}
.agudo::after {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 2' shape-rendering='crispEdges'%3E%3Cpath d='M4 0h2v1H4zM3 1h2v1H3z'/%3E%3C/svg%3E");
}
.grave::after {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 2' shape-rendering='crispEdges'%3E%3Cpath d='M2 0h2v1H2zM3 1h2v1H3z'/%3E%3C/svg%3E");
}
.circ::after {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 2' shape-rendering='crispEdges'%3E%3Cpath d='M2 0h3v1H2zM1 1h2v1H1zM4 1h2v1H4z'/%3E%3C/svg%3E");
}
.til::after {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 2' shape-rendering='crispEdges'%3E%3Cpath d='M1 0h3v1H1zM5 0h2v1H5zM0 1h2v1H0zM3 1h3v1H3z'/%3E%3C/svg%3E");
}
.ced::after {
  top: 0.875em;
  height: 0.375em;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 3' shape-rendering='crispEdges'%3E%3Cpath d='M3 0h2v1H3zM4 1h2v1H4zM2 2h3v1H2z'/%3E%3C/svg%3E");
}
</style>
