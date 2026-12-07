// conteúdo dos aparelhos em inglês, mesma ordem e mesmos ids do português
import type { Aparelho } from './aparelhos'
import fotoSrc from '../assets/foto/eu.jpg'

export const aparelhosEn: Aparelho[] = [
  {
    id: 'sobre',
    nome: 'BAG',
    secao: 'About me',
    frase: "who's training here",
    perfil: {
      foto: fotoSrc,
      alt: 'Photo of Isaque smiling, with glasses and a beard',
      stats: [
        { rotulo: 'class', valor: 'Full Stack' },
        { rotulo: 'base', valor: 'Maceió, Brazil' },
        { rotulo: 'main', valor: 'Laravel + Vue' },
      ],
    },
    texto: [
      "Nice to meet you, I'm Isaque! I'm a full stack developer from Maceió, Brazil.",
      'I like building complete applications, from the database all the way to the screen, and the screens are the part I enjoy the most. Day to day I work mostly with Laravel and Vue.',
      "Right now I'm an intern at SEFAZ, Maceió's municipal finance department, and I study Information Systems at IFAL.",
      'Like any good nerd, in my free time I watch anime, play games (mostly Valorant and LoL) and work out. Putting those last two together is how this gym was born.',
    ],
  },
  {
    id: 'educacao',
    nome: 'PLATES',
    secao: 'Education',
    frase: 'the base of the workout',
    etapas: [
      {
        periodo: '2024 to 2028',
        titulo: "Bachelor's in Information Systems",
        lugar: 'IFAL',
        texto: 'In progress, expected to finish in 2028.',
      },
      {
        periodo: '2020 to 2023',
        titulo: 'Technical Degree in Systems Development',
        lugar: 'IFAL',
        texto: 'High school integrated with a technical course.',
      },
    ],
    cursos: [
      {
        titulo: 'Development',
        itens: ['Mobile Device Programming · IFNMG', 'React Native · IFAL', 'Web Application Technologies · Unopar'],
      },
      {
        titulo: 'Data and fundamentals',
        itens: ['Databases · IFRS', 'Computer Science with Python · USP', 'Python · Curso em Vídeo', 'Git and GitHub · DIO'],
      },
      { titulo: 'Languages', itens: ['Intensive English · IBL'] },
    ],
  },
  {
    id: 'carreira',
    nome: 'TREADMILL',
    secao: 'Career',
    frase: "the miles I've run",
    etapas: [
      {
        periodo: 'jan 2026 to now',
        titulo: 'Full Stack Development Intern',
        lugar: 'SEFAZ, Maceió City Hall',
        texto: 'I work on web systems that modernize tax processes, using Laravel, Vue, REST APIs and MySQL.',
      },
      {
        periodo: 'oct 2022 to jan 2023',
        titulo: 'Web Development Intern',
        lugar: 'CINFO, IFAL',
        texto: "I designed the Computing Department's website in Figma and started building it with HTML, CSS and JavaScript.",
      },
    ],
  },
  {
    id: 'habilidades',
    nome: 'DUMBBELLS',
    secao: 'Skills',
    frase: 'what I train',
    grupos: [
      { titulo: 'Main workout', itens: ['Laravel', 'Vue.js', 'PHP', 'JavaScript', 'MySQL'], destaque: true },
      { titulo: 'Front-end and mobile', itens: ['HTML5', 'CSS3', 'React', 'React Native', 'Figma'] },
      { titulo: 'Back-end and data', itens: ['REST APIs', 'Node.js', 'Python', 'Java', 'SQL', 'SQLite'] },
      { titulo: 'Tools', itens: ['Git', 'GitHub', 'Docker'] },
      { titulo: 'Languages', itens: ['Portuguese (native)', 'English (professional)', 'Spanish (basic)'] },
    ],
  },
  {
    id: 'projetos',
    nome: 'BENCH',
    secao: 'Projects',
    frase: "the weight I've lifted",
    projetos: [
      {
        nome: 'Sefaz é Massa!',
        descricao:
          "A platform about Maceió's municipal taxes, with a public area and an admin panel. Laravel 12 back-end with login and three access levels, Vue 3 front-end and automated deploy with Docker.",
        tags: ['laravel', 'vue', 'sqlite', 'docker'],
        demo: { label: 'see it live', href: 'https://sefaz-eh-massa.vercel.app' },
        link: { label: 'see on github', href: 'https://github.com/isaquebraga/sefaz-eh-massa' },
      },
      {
        nome: 'Portfolio Gym',
        descricao:
          'This very site! My portfolio as a little game: an isometric garage gym drawn on canvas, with a pixel art character who walks with the arrow keys or by clicking and shows a piece of my resume at each machine. Built with Vue 3, TypeScript and Vite.',
        tags: ['vue', 'typescript', 'vite', 'canvas'],
        link: { label: 'see on github', href: 'https://github.com/isaquebraga/portfolio-gym' },
      },
    ],
  },
  {
    id: 'contato',
    nome: 'MAILBOX',
    secao: 'Contact',
    frase: 'talk to me',
    texto: ["Whether it's an opportunity, a project or a quick Valorant match, just hit me up. I'm always online."],
    links: [
      { label: 'isaquesouzabraga@gmail.com', href: 'mailto:isaquesouzabraga@gmail.com', icone: 'email' },
      { label: 'linkedin.com/in/isaquebraga', href: 'https://linkedin.com/in/isaquebraga', icone: 'linkedin' },
      { label: 'github.com/isaquebraga', href: 'https://github.com/isaquebraga', icone: 'github' },
      { label: 'instagram.com/isaquebrag', href: 'https://instagram.com/isaquebrag', icone: 'instagram' },
    ],
  },
]
