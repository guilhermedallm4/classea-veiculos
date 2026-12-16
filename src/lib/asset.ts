/**
 * Caminho de um arquivo de public/ respeitando o `base` do Vite.
 * Em hospedagem na raiz (Vercel, Netlify) fica igual; no GitHub Pages ganha o prefixo /classea-veiculos/.
 */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
