/**
 * Converte um nome de categoria em âncora de URL.
 * "Super Reforçada" -> "linha-super-reforcada"
 */
export function categorySlug(category: string): string {
  // NFD separa a letra do acento; o range remove as marcas diacríticas.
  const noAccents = category
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return `linha-${noAccents.toLowerCase().trim().replace(/\s+/g, '-')}`;
}

/**
 * Converte cor hex em rgba com o alfa dado. Aceita #rgb e #rrggbb.
 * Devolve null se o valor não for um hex válido — o chamador decide o fallback.
 */
export function hexToRgba(hex: string | undefined, alpha: number): string | null {
  if (!hex) return null;

  let h = hex.trim().replace('#', '');
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;

  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
