import styles from './StarRating.module.css';

interface StarRatingProps {
  rating: number; // e.g. 4.8
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
}

export function StarRating({ rating, size = 'md', showNumber = false }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={`${styles.wrapper} ${styles[size]}`}>
      <div className={styles.stars}>
        {stars.map((star) => {
          const fill = Math.min(1, Math.max(0, rating - (star - 1)));
          return (
            <span key={star} className={styles.starWrapper}>
              {/* background gray star */}
              <span className={styles.starBg}>★</span>
              {/* foreground filled star clipped */}
              <span
                className={styles.starFill}
                style={{ width: `${fill * 100}%` }}
              >★</span>
            </span>
          );
        })}
      </div>
      {showNumber && <span className={styles.number}>{rating.toFixed(1)}</span>}
    </div>
  );
}
