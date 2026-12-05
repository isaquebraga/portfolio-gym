<div align="center">

<img src="public/og.png" alt="Academia de garagem em pixel art com o nome Isaque Braga em cima" width="100%" />

<p><strong>Meu portfólio em forma de joguinho, numa academia de garagem em pixel art.</strong><br />
Cada aparelho guarda uma parte do meu currículo. É só andar até ele.</p>

<p>
  <img src="https://img.shields.io/badge/Vue_3-16110e?style=for-the-badge&logo=vuedotjs&logoColor=ff8c2a" alt="Vue 3" />
  <img src="https://img.shields.io/badge/TypeScript-16110e?style=for-the-badge&logo=typescript&logoColor=ff8c2a" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-16110e?style=for-the-badge&logo=vite&logoColor=ff8c2a" alt="Vite" />
  <img src="https://img.shields.io/badge/Canvas_2D-16110e?style=for-the-badge&logo=html5&logoColor=ff8c2a" alt="Canvas 2D" />
  <img src="https://img.shields.io/badge/Vercel-16110e?style=for-the-badge&logo=vercel&logoColor=ff8c2a" alt="Vercel" />
</p>

<h3>
  <a href="https://isaquebraga.vercel.app">▶ Jogar agora</a>
  &nbsp;·&nbsp;
  <a href="https://isaquebraga.vercel.app/isaque-braga-curriculo.pdf">Currículo em PDF</a>
  &nbsp;·&nbsp;
  <a href="https://linkedin.com/in/isaque-braga">LinkedIn</a>
</h3>

</div>

<br />

## A academia

<img src="docs/jogando.gif" alt="O boneco anda até o saco de pancada, dá dois socos e depois vai correr na esteira" width="100%" />

Montei o portfólio assim porque ele junta as duas coisas que eu mais gosto de fazer: jogar e treinar. Em vez de rolar uma página cheia de seções, você anda pela garagem e cada aparelho abre uma parte de quem eu sou no painel do lado, que eu chamei de ficha de treino.

Conforme você visita os aparelhos, a barrinha de "treino do dia" vai enchendo. Quando completa as seis, aparece o tempo que você levou.

### Mapa da academia

| Aparelho | Seção | O que tem lá |
| :-- | :-- | :-- |
| Saco de pancada | Sobre mim | quem tá treinando aqui |
| Anilhas | Educação | a base do treino |
| Esteira | Carreira | os quilômetros que eu já corri |
| Halteres | Habilidades | o que eu treino |
| Supino | Projetos | o peso que eu já levantei |
| Correio | Contato | fala comigo |

## Como jogar

| | No computador | No celular |
| :-- | :-- | :-- |
| **Andar** | <kbd>↑</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> ou <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | setinhas na tela |
| **Ir até um aparelho** | clicar nele | tocar nele |
| **Usar o aparelho** | <kbd>E</kbd> ou <kbd>espaço</kbd> | tocar de novo |
| **Pular direto pra seção** | menu "ir para" no painel | menu "ir para" no painel |

O saco de pancada e a esteira têm animação: o boneco soca o saco e corre na esteira. E tem uns segredos escondidos pela sala pra quem gosta de fuçar.

Cada seção também tem link próprio, então dá pra mandar alguém direto pros projetos com [isaquebraga.vercel.app/#projetos](https://isaquebraga.vercel.app/#projetos). Funciona com `#sobre`, `#educacao`, `#carreira`, `#habilidades`, `#projetos` e `#contato`, e com os nomes em inglês também.

## No computador e no celular

<table>
  <tr>
    <td width="68%"><img src="docs/computador.png" alt="Tela do site no computador, com a sala à esquerda e a ficha de treino à direita" /></td>
    <td width="32%"><img src="docs/celular.png" alt="Tela do site no celular, com a sala em cima e a seção de projetos embaixo" /></td>
  </tr>
</table>

No celular a sala fica em cima e a ficha embaixo. Quando o boneco chega no aparelho, a página desce sozinha até a seção. Com o celular deitado, os dois ficam lado a lado, igual no computador.

## Por dentro

A sala não usa nenhuma engine de jogo. É tudo desenhado num canvas 2D, em projeção isométrica, e o boneco é uma folha de sprites no formato LPC animada quadro a quadro. Pra ficar com cara de pixel art de verdade, o canvas é ampliado sem suavizar e os textos usam tamanhos múltiplos de 8, que é onde a fonte fica nítida.

Algumas coisas que eu gostei de fazer:

- **Sons gerados na hora** com a Web Audio API, no estilo chiptune. Não tem nenhum arquivo de áudio no projeto, e o som começa desligado.
- **Português e inglês**, trocando pela bandeira. O idioma do navegador decide qual aparece primeiro.
- **Memória de treino.** O site lembra quais aparelhos você já visitou, e quem volta tem uma intro mais curta e um "bem-vindo de volta".
- **Prévia bonita do link** no LinkedIn e no WhatsApp, com título, descrição e imagem.
- **Funciona sem JavaScript**, mostrando uma versão simples com contato e currículo.
- **Acessível pelo teclado**, com foco visível nos botões e o menu como alternativa ao jogo.

### Estrutura

```
src/
├── components/   telas do vue: intro, sala, painel e a tela que junta tudo
├── game/         o jogo em si: desenho da sala, boneco, sons e progresso salvo
├── data/         o conteúdo de cada aparelho, em português e em inglês
├── i18n/         textos da interface e troca de idioma
└── assets/       sprites, ícones, bandeiras e a foto
```

## Rodando na sua máquina

Precisa do Node 22 ou mais novo.

```bash
git clone https://github.com/isaquebraga/portfolio-gym.git
cd portfolio-gym
npm install
npm run dev
```

Pra testar no celular pela mesma rede, use `npm run dev -- --host` e abra o endereço que aparece no terminal. A versão final sai com `npm run build`, na pasta `dist`.

## Créditos

As fontes são a [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) e a [VT323](https://fonts.google.com/specimen/VT323), as duas com licença OFL.

A pixel art da academia e os ícones vêm de pacotes de terceiros. Só os arquivos usados no site estão no repositório, e eles não podem ser reaproveitados fora deste projeto. O personagem foi montado a partir de uma folha de sprites no formato LPC.

O código é meu. Se quiser usar alguma ideia daqui no seu portfólio, fica à vontade, só não leva o meu currículo junto.

<br />

<div align="center">
  <sub>Feito por <a href="https://github.com/isaquebraga">Isaque Braga</a>, de Maceió.</sub>
</div>
