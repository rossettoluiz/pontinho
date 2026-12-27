// Modelo do sw.js. O vite.config.ts preenche a versão e a lista de arquivos no build.
const CACHE = 'pontinho-__VERSAO__'
const ARQUIVOS = __ARQUIVOS__

// Baixa tudo de uma vez. Se um arquivo falhar, a versão anterior continua valendo.
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ARQUIVOS.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n.startsWith('pontinho-') && n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  )
})

// Responde com o que está guardado e só usa a internet para o que não estiver.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  const chave = e.request.mode === 'navigate' ? '/' : e.request
  e.respondWith(caches.open(CACHE).then((c) => c.match(chave, { ignoreVary: true })).then((r) => r || fetch(e.request)))
})
