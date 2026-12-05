# Portfolio Gym

Meu portfólio em forma de joguinho. Você anda por uma academia de garagem em pixel art e cada aparelho abre uma parte do currículo: projetos no supino, carreira na esteira, habilidades nos halteres, e por aí vai.

**Acesse:** [isaquebraga.vercel.app](https://isaquebraga.vercel.app)

![Academia de garagem em pixel art com o nome Isaque Braga em cima](public/og.png)

## Como jogar

No computador, anda com as setas ou WASD, ou clica direto num aparelho. Parado em cima do saco de pancada ou da esteira, aperta E pra usar.

No celular é só tocar no aparelho, e a página desce sozinha até a seção quando o boneco chega. Também dá pra pular tudo e usar o menu do painel.

Cada seção tem um link próprio, então dá pra mandar alguém direto pros projetos com [isaquebraga.vercel.app/#projetos](https://isaquebraga.vercel.app/#projetos). Funciona também com `#carreira`, `#habilidades`, `#educacao`, `#sobre` e `#contato` (ou os nomes em inglês).

Tem uns segredos escondidos na sala também.

## O que tem por dentro

- Vue 3 com TypeScript e Vite
- a sala é desenhada à mão num canvas 2D, em projeção isométrica, sem engine de jogo
- os sons são gerados na hora com a Web Audio API, nenhum arquivo de áudio
- português e inglês, com troca pela bandeira
- o site lembra quais aparelhos você já visitou e continua o treino de onde parou
- funciona em pé e deitado no celular
- sem JavaScript aparece uma versão simples com contato e currículo
- Vercel Web Analytics pra contar as visitas

## Rodando na sua máquina

Precisa do Node 20 ou mais novo.

```bash
npm install
npm run dev
```

Pra gerar a versão final, `npm run build`, que sai na pasta `dist`.

## Créditos

As fontes são a Press Start 2P e a VT323, ambas com licença OFL.

A pixel art da academia e os ícones vêm de pacotes de terceiros. Só os arquivos usados no site estão no repositório, e eles não podem ser reaproveitados fora deste projeto. O personagem foi montado a partir de uma folha de sprites no formato LPC.

O código é meu. Se quiser usar alguma ideia daqui no seu portfólio, fica à vontade, só não copia o meu currículo junto.
