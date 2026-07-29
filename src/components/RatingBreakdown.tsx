import type { ProductReviews } from '../data/reviews';
import { StarRating } from './StarRating';
import styles from './RatingBreakdown.module.css';

interface Props {
  data: ProductReviews;
}

export function RatingBreakdown({ data }: Props) {
  const sorted = [...data.breakdown].sort((a, b) => b.stars - a.stars);

  return (
    <div className={styles.container}>
      {/* Big number + stars */}
      <div className={styles.summary}>
        <span className={styles.bigNumber}>{data.averageRating.toFixed(1)}</span>
        <StarRating rating={data.averageRating} size="lg" />
        <span className={styles.totalReviews}>{data.totalReviews} avaliações</span>
      </div>

      {/* Bar breakdown */}
      <div className={styles.bars}>
        {sorted.map(({ stars, count }) => {
          const pct = data.totalReviews > 0 ? (count / data.totalReviews) * 100 : 0;
          return (
            <div key={stars} className={styles.barRow}>
              <span className={styles.barLabel}>{stars} ★</span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ width: `${pct}%`, backgroundColor: stars >= 4 ? '#22c55e' : stars === 3 ? '#f59e0b' : '#ef4444' }}
                />
              </div>
              <span className={styles.barCount}>{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
