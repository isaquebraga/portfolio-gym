import { createApp } from 'vue'
// as duas fontes vêm junto com o site em vez do google fonts: carrega mais rápido e não manda o ip de quem visita pro google
import '@fontsource/press-start-2p/400.css'
import '@fontsource/vt323/400.css'
import './style.css'
import App from './App.vue'
import { inject } from '@vercel/analytics'

// contagem de visitas da vercel, sem cookie. no npm run dev ela só finge e não manda nada
inject({ debug: false })

createApp(App).mount('#app')
