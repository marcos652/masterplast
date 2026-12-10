import { Link } from 'react-router-dom';
import type { Product } from '../context/CartContext';
import { Package, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { StarRating } from './StarRating';
import { useReviews } from '../context/ReviewsContext';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { getReviews } = useReviews();
  const reviews = getReviews(product.id);
  const { addItem } = useCart();
  // Medida em litros extraída do nome (ex.: "Saco para lixo 100L") para virar selo.
  const size = product.name.match(/(\d+)\s*l\b/i)?.[1];

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, 1);
  };

  const formattedPrice = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(product.price);

  return (
    <Link to={`/produto/${product.id}`} className={styles.cardLink}>
      <div className={styles.card}>
        {product.badge && (
          <span className={styles.badge}>{product.badge}</span>
        )}
        {/* Com foto, o fundo fica transparente para o vidro do card aparecer.
            Sem foto, o colorHex preenche o espaço atrás do ícone. */}
        {size && <span className={styles.size}>{size}L</span>}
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
            <button type="button" className={styles.addBtn} onClick={handleAdd} aria-label={`Adicionar ${product.name} ao carrinho`}>
              <ShoppingBag size={16} /> Adicionar
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
