import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

// a prévia do link precisa do endereço completo da imagem. na vercel o build já recebe o domínio de produção,
// fora dela usa o endereço padrão do projeto
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'portfolio-gym.vercel.app'

function enderecoDoSite(): Plugin {
  return {
    name: 'endereco-do-site',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', `https://${dominio}`),
  }
}

export default defineConfig({
  plugins: [vue(), enderecoDoSite()],
})
