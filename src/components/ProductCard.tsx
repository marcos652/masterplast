import { Link } from 'react-router-dom';
import type { Product } from '../context/CartContext';
import { Package } from 'lucide-react';
import { StarRating } from './StarRating';
import { useReviews } from '../context/ReviewsContext';
import { hexToRgba } from '../lib/styleUtils';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { getReviews } = useReviews();
  const reviews = getReviews(product.id);

  const formattedPrice = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(product.price);

  // O colorHex tinge o vidro do card, dando identidade visual a cada linha
  // de produto na grade. Alfa baixo para não brigar com a foto.
  const tint = hexToRgba(product.colorHex, 0.09) ?? 'transparent';

  return (
    <Link to={`/produto/${product.id}`} className={styles.cardLink}>
      <div className={styles.card} style={{ '--card-tint': tint } as React.CSSProperties}>
        {product.badge && (
          <span className={styles.badge}>{product.badge}</span>
        )}
        {/* Com foto, o fundo fica transparente para o vidro do card aparecer.
            Sem foto, o colorHex preenche o espaço atrás do ícone. */}
        <div className={styles.imagePlaceholder} style={{ backgroundColor: product.imageUrl ? 'transparent' : (product.colorHex || 'var(--secondary)') }}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className={styles.productImage} />
          ) : (
            <Package size={48} className={styles.icon} color={product.colorHex ? '#fff' : 'var(--primary)'} />
          )}
        </div>
        <div className={styles.content}>
          <span className={styles.category}>{product.category}</span>
          <h3 className={styles.title}>{product.name}</h3>

          {reviews.totalReviews > 0 && (
            <div className={styles.ratingRow}>
              <StarRating rating={reviews.averageRating} size="sm" />
              <span className={styles.reviewCount}>({reviews.totalReviews})</span>
            </div>
          )}

          <div className={styles.footer}>
            <div className={styles.priceBlock}>
              <span className={styles.priceLabel}>por pacote</span>
              <span className={styles.price}>{formattedPrice}</span>
            </div>
            <span className={styles.viewBtn}>Ver produto →</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
