import type { FirestoreReview } from '../services/reviewService';

/** Avaliação já formatada para exibição. */
export interface Review {
  id: string;
  author: string;
  rating: number; // 1-5
  date: string; // dd/mm/aaaa
  comment: string;
  verified: boolean;
}

/** Resumo agregado das avaliações de um produto. */
export interface ProductReviews {
  productId: string;
  averageRating: number;
  totalReviews: number;
  breakdown: { stars: number; count: number }[];
  reviews: Review[];
}

/** Converte a data ISO armazenada (yyyy-mm-dd) para dd/mm/aaaa. */
export function formatReviewDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  if (!year || !month || !day) return iso;
  return `${day}/${month}/${year}`;
}

function emptyBreakdown(): { stars: number; count: number }[] {
  return [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0 }));
}

/**
 * Agrega as avaliações de um produto. Média e distribuição saem das avaliações
 * reais — nada é gerado artificialmente quando o produto ainda não tem nenhuma.
 */
export function aggregateReviews(
  productId: string,
  all: FirestoreReview[],
): ProductReviews {
  const mine = all
    .filter((r) => r.productId === productId && r.isActive)
    .sort((a, b) => b.date.localeCompare(a.date));

  const breakdown = emptyBreakdown();
  let sum = 0;

  for (const r of mine) {
    sum += r.rating;
    const bucket = breakdown.find((b) => b.stars === Math.round(r.rating));
    if (bucket) bucket.count += 1;
  }

  return {
    productId,
    averageRating: mine.length > 0 ? sum / mine.length : 0,
    totalReviews: mine.length,
    breakdown,
    reviews: mine.map((r) => ({
      id: r.id ?? '',
      author: r.author,
      rating: r.rating,
      date: formatReviewDate(r.date),
      comment: r.comment,
      verified: r.verified,
    })),
  };
}
