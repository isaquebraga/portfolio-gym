import { createApp } from 'vue'
// as duas fontes vêm junto com o site em vez do google fonts: carrega mais rápido e não manda o ip de quem visita pro google
import '@fontsource/press-start-2p/400.css'
import '@fontsource/vt323/400.css'
import './style.css'
import App from './App.vue'

createApp(App).mount('#app')
