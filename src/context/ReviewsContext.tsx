import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { subscribeToReviews, type FirestoreReview } from '../services/reviewService';
import { aggregateReviews, type ProductReviews } from '../data/reviews';

interface ReviewsContextValue {
  /** Todas as avaliações ativas e inativas, como vieram do Firestore. */
  allReviews: FirestoreReview[];
  loading: boolean;
  /** Resumo agregado de um produto. Sem avaliações, devolve zeros. */
  getReviews: (productId: string) => ProductReviews;
}

const ReviewsContext = createContext<ReviewsContextValue | null>(null);

/**
 * Mantém uma única assinatura da coleção `reviews` para toda a loja. Assim a
 * vitrine com N cards não abre N listeners no Firestore.
 */
export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [allReviews, setAllReviews] = useState<FirestoreReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToReviews(
      (reviews) => {
        setAllReviews(reviews);
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsub;
  }, []);

  const value = useMemo<ReviewsContextValue>(
    () => ({
      allReviews,
      loading,
      getReviews: (productId: string) => aggregateReviews(productId, allReviews),
    }),
    [allReviews, loading],
  );

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useReviews(): ReviewsContextValue {
  const ctx = useContext(ReviewsContext);
  if (!ctx) throw new Error('useReviews deve ser usado dentro de <ReviewsProvider>.');
  return ctx;
}
