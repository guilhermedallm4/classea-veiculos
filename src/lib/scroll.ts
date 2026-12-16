/**
 * Rola até uma seção da página sem pôr "#secao" no endereço.
 * Tenta por alguns quadros, porque a seção pode ainda estar sendo desenhada logo após uma troca de página.
 */
export function irPara(id: string, tentativas = 20) {
  const el = document.getElementById(id)
  if (el) return el.scrollIntoView({ behavior: 'smooth' })
  if (tentativas > 0) requestAnimationFrame(() => irPara(id, tentativas - 1))
}
