import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Minus, Plus, CheckCircle, MessageCircle, Shield, Truck, Factory } from 'lucide-react';
import { subscribeToProducts, type FirestoreProduct } from '../services/productService';
import { useReviews } from '../context/ReviewsContext';
import { useCart, type Product } from '../context/CartContext';
import { StarRating } from '../components/StarRating';
import { RatingBreakdown } from '../components/RatingBreakdown';
import { ReviewForm } from '../components/ReviewForm';
import { Header } from '../components/Header';
import { CartSidebar } from '../components/CartSidebar';
import { WhatsAppButton } from '../components/WhatsAppButton';
import { Toast } from '../components/Toast';
import styles from './ProductDetailPage.module.css';

const WHATSAPP_NUMBER = '5514997115213';

function toProduct(fp: FirestoreProduct): Product {
  return {
    id: fp.id || '',
    name: fp.name,
    category: fp.category,
    price: fp.salePrice && fp.saleEndsAt && new Date(fp.saleEndsAt) > new Date() ? fp.salePrice : fp.price,
    description: fp.description,
    colorHex: fp.colorHex,
    imageUrl: fp.imageUrl,
    badge: fp.isBestSeller ? '🔥 Mais Vendido' : fp.badge || undefined,
    originalPrice: fp.salePrice && fp.saleEndsAt && new Date(fp.saleEndsAt) > new Date() ? fp.price : undefined,
    saleEndsAt: fp.saleEndsAt || undefined,
  };
}

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem, toast, hideToast } = useCart();
  const [qty, setQty] = useState(1);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = subscribeToProducts(
      (fps) => {
        setAllProducts(fps.filter((p) => p.isActive).map(toProduct));
        setLoading(false);
      },
      () => setLoading(false),
    );
    return unsub;
  }, []);

  const { getReviews } = useReviews();
  const product = allProducts.find((p) => p.id === id);
  const reviews = product ? getReviews(product.id) : null;

  const related = product
    ? allProducts
        .filter((p) => p.id !== product.id && p.category === product.category)
        .concat(allProducts.filter((p) => p.id !== product.id && p.category !== product.category))
        .slice(0, 4)
    : [];

  if (loading) {
    return (
      <div className={styles.notFound}>
        <p>Carregando produto...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className={styles.notFound}>
        <p>Produto não encontrado.</p>
        <button onClick={() => navigate('/')}>Voltar à loja</button>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(product.price);

  const handleAddToCart = () => {
    addItem(product, qty);
    setQty(1);
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Olá Marcos! Vi o produto *${product.name}* no site e quero fazer um pedido de ${qty} pacote(s). Pode me ajudar?`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  };

  return (
    <>
      <Header />
      <div className={styles.page}>
        {/* Breadcrumb */}
        <nav className={styles.breadcrumb}>
          <Link to="/">Início</Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <span className={styles.breadcrumbCurrent}>{product.name}</span>
        </nav>

        {/* Main product section */}
        <div className={styles.productSection}>
          {/* Image */}
          <div className={styles.imageCol}>
            {product.badge && <span className={styles.badge}>{product.badge}</span>}
            <div className={styles.imageWrapper}>
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className={styles.productImage} />
              ) : (
                <div className={styles.imageFallback} style={{ backgroundColor: product.colorHex || '#e5e7eb' }} />
              )}
            </div>
          </div>

          {/* Info */}
          <div className={styles.infoCol}>
            <span className={styles.categoryTag}>{product.category}</span>
            <h1 className={styles.productName}>{product.name}</h1>

            {/* Rating summary */}
            {reviews && reviews.totalReviews > 0 && (
              <div className={styles.ratingRow}>
                <StarRating rating={reviews.averageRating} size="sm" showNumber />
                <span className={styles.reviewCount}>({reviews.totalReviews} avaliações)</span>
              </div>
            )}

            <div className={styles.divider} />

            <p className={styles.description}>{product.description}</p>

            <div className={styles.divider} />

            {/* Price */}
            <div className={styles.priceBlock}>
              <span className={styles.priceLabel}>Preço por pacote</span>
              <span className={styles.price}>{formattedPrice}</span>
            </div>

            {/* Quantity */}
            <div className={styles.qtyRow}>
              <span className={styles.qtyLabel}>Quantidade de pacotes:</span>
              <div className={styles.qtyControls}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Diminuir">
                  <Minus size={16} />
                </button>
                <span className={styles.qtyValue}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} aria-label="Aumentar">
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Subtotal */}
            <div className={styles.subtotal}>
              <span>Total estimado:</span>
              <strong>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.price * qty)}
              </strong>
            </div>

            {/* Action buttons */}
            <div className={styles.actions}>
              <button className={styles.addCartBtn} onClick={handleAddToCart}>
                <ShoppingCart size={20} />
                Adicionar ao Carrinho
              </button>
              <button className={styles.whatsappBtn} onClick={handleWhatsApp}>
                <MessageCircle size={20} />
                Pedir pelo WhatsApp
              </button>
            </div>

            {/* Benefits */}
            <ul className={styles.benefits}>
              <li><CheckCircle size={16} className={styles.benefitIcon} /> Direto da fábrica — sem intermediários</li>
              <li><Truck size={16} className={styles.benefitIcon} /> Entrega rápida para todo Brasil</li>
              <li><Shield size={16} className={styles.benefitIcon} /> Garantia de qualidade Masterplast</li>
              <li><Factory size={16} className={styles.benefitIcon} /> Material de alta densidade e durabilidade</li>
            </ul>
          </div>
        </div>

        {/* Reviews section */}
        {reviews && (
          <section className={styles.reviewsSection}>
            <h2 className={styles.sectionTitle}>Avaliações dos Clientes</h2>

            {reviews.totalReviews === 0 ? (
              <p className={styles.noReviews}>
                Este produto ainda não recebeu avaliações. Seja o primeiro a avaliar!
              </p>
            ) : (
              <RatingBreakdown data={reviews} />
            )}

            <div className={styles.reviewsList}>
              {reviews.reviews.map((review) => (
                <div key={review.id} className={styles.reviewCard}>
                  <div className={styles.reviewHeader}>
                    <div className={styles.reviewAvatar}>
                      {review.author.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className={styles.reviewAuthor}>
                        {review.author}
                        {review.verified && (
                          <span className={styles.verified}>
                            <CheckCircle size={13} /> Compra verificada
                          </span>
                        )}
                      </div>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                    <span className={styles.reviewDate}>{review.date}</span>
                  </div>
                  <p className={styles.reviewComment}>{review.comment}</p>
                </div>
              ))}
            </div>

            <ReviewForm productId={product.id} />
          </section>
        )}

        {/* Related products */}
        {related.length > 0 && (
          <section className={styles.relatedSection}>
            <h2 className={styles.sectionTitle}>Você também pode gostar</h2>
            <div className={styles.relatedGrid}>
              {related.map((rel) => (
                <Link to={`/produto/${rel.id}`} key={rel.id} className={styles.relatedCard}>
                  <div className={styles.relatedImage} style={{ backgroundColor: rel.imageUrl ? '#f8faf9' : rel.colorHex }}>
                    {rel.imageUrl ? (
                      <img src={rel.imageUrl} alt={rel.name} />
                    ) : null}
                  </div>
                  <div className={styles.relatedInfo}>
                    <span className={styles.relatedCategory}>{rel.category}</span>
                    <h4 className={styles.relatedName}>{rel.name}</h4>
                    <span className={styles.relatedPrice}>
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(rel.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <CartSidebar />
      <WhatsAppButton />
      <Toast message={toast.message} visible={toast.visible} onHide={hideToast} />
    </>
  );
}
