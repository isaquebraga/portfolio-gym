// conteúdo de cada aparelho da academia em português, é o que aparece no painel
// o texto vem do meu currículo, resumido (sem telefone). a versão em inglês fica em aparelhos.en.ts

import type { IconePixel } from './iconesPixel'
import fotoSrc from '../assets/foto/eu.jpg'

export interface Link {
  label: string
  href: string
  icone?: IconePixel
}

export interface Projeto {
  nome: string
  descricao: string
  tags: string[]
  // site no ar, aparece antes do link do github
  demo?: Link
  link?: Link
}

export interface Etapa {
  periodo: string
  titulo: string
  lugar: string
  texto?: string
}

export interface Grupo {
  titulo: string
  itens: string[]
  // grupo da stack principal, aparece com as tags preenchidas
  destaque?: true
}

export interface Aparelho {
  id: 'projetos' | 'carreira' | 'educacao' | 'habilidades' | 'sobre' | 'contato'
  nome: string
  secao: string
  frase: string
  texto?: string[]
  projetos?: Projeto[]
  etapas?: Etapa[]
  grupos?: Grupo[]
  // cursos complementares por categoria, ficam num bloco separado da linha do tempo
  cursos?: Grupo[]
  links?: Link[]
  // ficha de jogador do sobre mim, foto do lado e os atributos do outro
  perfil?: { foto: string; alt: string; stats: { rotulo: string; valor: string }[] }
}

export const aparelhosPt: Aparelho[] = [
  {
    id: 'sobre',
    nome: 'SACO',
    secao: 'Sobre mim',
    frase: 'quem tá treinando aqui',
    perfil: {
      foto: fotoSrc,
      alt: 'Foto do Isaque sorrindo, de óculos e barba',
      stats: [
        { rotulo: 'classe', valor: 'Full Stack' },
        { rotulo: 'base', valor: 'Maceió, AL' },
        { rotulo: 'main', valor: 'Laravel + Vue' },
      ],
    },
    texto: [
      'Prazer, eu sou o Isaque! Sou desenvolvedor full stack aqui de Maceió.',
      'Gosto de construir aplicações completas, do banco de dados até a tela, e a parte das telas é a que mais me diverte. No dia a dia trabalho principalmente com Laravel e Vue.',
      'Hoje faço estágio na SEFAZ e curso Sistemas de Informação no IFAL.',
      'Como todo bom nerd, nas horas vagas eu gosto de assistir anime, jogar (principalmente Valorant e LoL) e treinar. Foi juntando essas duas últimas que nasceu essa academia.',
    ],
  },
  {
    id: 'educacao',
    nome: 'ANILHAS',
    secao: 'Educação',
    frase: 'a base do treino',
    etapas: [
      {
        periodo: '2024 a 2028',
        titulo: 'Bacharelado em Sistemas de Informação',
        lugar: 'IFAL',
        texto: 'Em andamento, com previsão de terminar em 2028.',
      },
      {
        periodo: '2020 a 2023',
        titulo: 'Técnico em Desenvolvimento de Sistemas',
        lugar: 'IFAL',
        texto: 'Ensino médio integrado ao curso técnico.',
      },
    ],
    cursos: [
      {
        titulo: 'Desenvolvimento',
        itens: ['Programador de Dispositivos Móveis · IFNMG', 'React Native · IFAL', 'Tecnologias para Aplicações Web · Unopar'],
      },
      {
        titulo: 'Dados e fundamentos',
        itens: ['Banco de Dados · IFRS', 'Ciência da Computação com Python · USP', 'Python · Curso em Vídeo', 'Git e GitHub · DIO'],
      },
      { titulo: 'Idiomas', itens: ['Inglês intensivo · IBL'] },
    ],
  },
  {
    id: 'carreira',
    nome: 'ESTEIRA',
    secao: 'Carreira',
    frase: 'os quilômetros que eu já corri',
    etapas: [
      {
        periodo: 'jan 2026 até hoje',
        titulo: 'Estagiário de Desenvolvimento Full Stack',
        lugar: 'SEFAZ, Prefeitura de Maceió',
        texto: 'Trabalho em sistemas web que modernizam processos fiscais, com Laravel, Vue, APIs REST e MySQL.',
      },
      {
        periodo: 'out 2022 a jan 2023',
        titulo: 'Estagiário de Desenvolvimento Web',
        lugar: 'CINFO, IFAL',
        texto: 'Desenhei no Figma e comecei a implementar o site da Coordenação de Informática, com HTML, CSS e JavaScript.',
      },
    ],
  },
  {
    id: 'habilidades',
    nome: 'HALTERES',
    secao: 'Habilidades',
    frase: 'o que eu treino',
    grupos: [
      { titulo: 'Treino principal', itens: ['Laravel', 'Vue.js', 'PHP', 'JavaScript', 'MySQL'], destaque: true },
      { titulo: 'Front-end e mobile', itens: ['HTML5', 'CSS3', 'React', 'React Native', 'Figma'] },
      { titulo: 'Back-end e dados', itens: ['APIs REST', 'Node.js', 'Python', 'Java', 'SQL', 'SQLite'] },
      { titulo: 'Ferramentas', itens: ['Git', 'GitHub', 'Docker'] },
      { titulo: 'Idiomas', itens: ['Português nativo', 'Inglês profissional', 'Espanhol básico'] },
    ],
  },
  {
    id: 'projetos',
    nome: 'SUPINO',
    secao: 'Projetos',
    frase: 'o peso que eu já levantei',
    projetos: [
      {
        nome: 'Sefaz é Massa!',
        descricao:
          'Plataforma sobre os impostos municipais de Maceió, com área pública e painel administrativo. Back-end em Laravel 12 com login e três perfis de acesso, front-end em Vue 3 e deploy automatizado com Docker.',
        tags: ['laravel', 'vue', 'sqlite', 'docker'],
        demo: { label: 'ver no ar', href: 'https://sefaz-eh-massa.vercel.app' },
        link: { label: 'ver no github', href: 'https://github.com/isaquebraga/sefaz-eh-massa' },
      },
      {
        nome: 'Portfolio Gym',
        descricao:
          'Esse site aqui! Meu portfólio em forma de joguinho: uma academia de garagem isométrica desenhada em canvas, com um boneco em pixel art que anda pelas setas ou pelo clique e mostra uma parte do meu currículo em cada aparelho. Feito com Vue 3, TypeScript e Vite.',
        tags: ['vue', 'typescript', 'vite', 'canvas'],
        link: { label: 'ver no github', href: 'https://github.com/isaquebraga/portfolio-gym' },
      },
    ],
  },
  {
    id: 'contato',
    nome: 'CORREIO',
    secao: 'Contato',
    frase: 'fala comigo',
    texto: ['Seja pra uma oportunidade, um projeto ou uma partidinha de Valorant, é só me chamar. Tô sempre online.'],
    links: [
      { label: 'isaquesouzabraga@gmail.com', href: 'mailto:isaquesouzabraga@gmail.com', icone: 'email' },
      { label: 'linkedin.com/in/isaquebraga', href: 'https://linkedin.com/in/isaquebraga', icone: 'linkedin' },
      { label: 'github.com/isaquebraga', href: 'https://github.com/isaquebraga', icone: 'github' },
      { label: 'instagram.com/isaquebrag', href: 'https://instagram.com/isaquebrag', icone: 'instagram' },
    ],
  },
]
