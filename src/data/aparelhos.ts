// conteúdo de cada aparelho da academia, é o que aparece no painel do terminal
// o texto vem do meu currículo, resumido (sem cursos e sem telefone)

export interface Link {
  label: string
  href: string
}

export interface Projeto {
  nome: string
  descricao: string
  tags: string[]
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
}

export interface Aparelho {
  id: 'projetos' | 'carreira' | 'habilidades' | 'sobre' | 'contato'
  nome: string
  secao: string
  frase: string
  texto?: string[]
  projetos?: Projeto[]
  etapas?: Etapa[]
  grupos?: Grupo[]
  links?: Link[]
}

export const aparelhos: Aparelho[] = [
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
        link: { label: 'ver no github', href: 'https://github.com/isaquebraga/sefaz-eh-massa' },
      },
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
  },
  {
    id: 'habilidades',
    nome: 'HALTERES',
    secao: 'Habilidades',
    frase: 'o que eu treino',
    grupos: [
      { titulo: 'Linguagens', itens: ['JavaScript', 'PHP', 'Python', 'Java', 'SQL', 'HTML5', 'CSS3'] },
      { titulo: 'Frameworks e bibliotecas', itens: ['Vue.js', 'Laravel', 'React', 'React Native', 'Node.js'] },
      { titulo: 'Bancos e ferramentas', itens: ['MySQL', 'SQLite', 'APIs REST', 'Git', 'GitHub', 'Docker', 'Figma'] },
      { titulo: 'Idiomas', itens: ['Português nativo', 'Inglês profissional', 'Espanhol básico'] },
    ],
  },
  {
    id: 'sobre',
    nome: 'SACO',
    secao: 'Sobre mim',
    frase: 'quem tá treinando aqui',
    texto: [
      'Prazer, eu sou o Isaque! Sou desenvolvedor full stack aqui de Maceió.',
      'Gosto de construir aplicações completas, do banco de dados até a tela, principalmente com Laravel e Vue.',
      'Hoje faço estágio na SEFAZ e curso Sistemas de Informação no IFAL.',
    ],
  },
  {
    id: 'contato',
    nome: 'RECEPÇÃO',
    secao: 'Contato',
    frase: 'fala comigo',
    texto: ['Tô procurando uma vaga de desenvolvedor full stack júnior, pode ser presencial, híbrido ou remoto.'],
    links: [
      { label: 'isaquesouzabraga@gmail.com', href: 'mailto:isaquesouzabraga@gmail.com' },
      { label: 'linkedin.com/in/isaque-braga', href: 'https://linkedin.com/in/isaque-braga' },
      { label: 'github.com/isaquebraga', href: 'https://github.com/isaquebraga' },
    ],
  },
]
