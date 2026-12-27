import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Gera o sw.js, que guarda o app inteiro no celular na primeira visita.
 * A lista de arquivos é montada a cada build, então nunca fica desatualizada.
 */
function semInternet(): Plugin {
  return {
    name: 'pontinho-sem-internet',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const publicos = readdirSync('public').filter((f) => /\.(png|svg|webmanifest)$/.test(f))
      const gerados = Object.keys(bundle).filter((f) => f !== 'index.html' && !f.endsWith('.map'))
      const arquivos = ['/', ...[...gerados, ...publicos].map((f) => '/' + f)]
      const versao = createHash('sha256')
      const modelo = readFileSync('sw.modelo.js', 'utf8')
      versao.update(modelo)
      for (const f of Object.values(bundle)) versao.update(f.fileName).update(f.type === 'chunk' ? f.code : f.source)
      for (const f of publicos) versao.update(readFileSync('public/' + f))
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: modelo
          .replace('__VERSAO__', versao.digest('hex').slice(0, 12))
          .replace('__ARQUIVOS__', JSON.stringify(arquivos)),
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), semInternet()],
})
