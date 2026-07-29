import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Trash2, Check, EyeOff, Star, MessageSquare, Clock } from 'lucide-react';
import {
  subscribeToReviews,
  createReview,
  updateReview,
  deleteReview,
  type FirestoreReview,
} from '../../services/reviewService';
import { subscribeToProducts, type FirestoreProduct } from '../../services/productService';
import { formatReviewDate } from '../../data/reviews';
import styles from './AdminReviews.module.css';

/** Data de hoje em yyyy-mm-dd, para o valor inicial do campo de data. */
function todayIso(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mm}-${dd}`;
}

const EMPTY_FORM = {
  productId: '',
  author: '',
  rating: '5',
  comment: '',
  date: todayIso(),
  verified: true,
};

export function AdminReviews() {
  const [reviews, setReviews] = useState<FirestoreReview[]>([]);
  const [products, setProducts] = useState<FirestoreProduct[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  /** Vazio = mostra as avaliações de todos os produtos. */
  const [filterProductId, setFilterProductId] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'published'>('all');

  useEffect(() => {
    const unsubReviews = subscribeToReviews(setReviews, (err) =>
      setError(`Falha ao carregar avaliações (${err.code}).`),
    );
    const unsubProducts = subscribeToProducts(setProducts);
    return () => {
      unsubReviews();
      unsubProducts();
    };
  }, []);

  const productName = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p.name]));
    return (id: string) => map.get(id) ?? '(produto removido)';
  }, [products]);

  const pendingCount = reviews.filter((r) => !r.isActive).length;

  const visibleReviews = reviews
    .filter((r) => (filterProductId ? r.productId === filterProductId : true))
    .filter((r) =>
      filterStatus === 'pending' ? !r.isActive : filterStatus === 'published' ? r.isActive : true,
    )
    // Pendentes primeiro: são as que exigem ação.
    .sort((a, b) => Number(a.isActive) - Number(b.isActive));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await createReview({
        productId: form.productId,
        author: form.author.trim(),
        rating: Number(form.rating),
        comment: form.comment.trim(),
        date: form.date,
        verified: form.verified,
        isActive: true,
      });
      // Mantém o produto selecionado para facilitar cadastrar várias seguidas.
      setForm({ ...EMPTY_FORM, productId: form.productId, date: form.date });
    } catch (err) {
      setError(`Não foi possível salvar: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir esta avaliação?')) return;
    setDeleting(id);
    try {
      await deleteReview(id);
    } finally {
      setDeleting(null);
    }
  };

  const toggleActive = async (r: FirestoreReview) => {
    if (!r.id) return;
    await updateReview(r.id, { isActive: !r.isActive });
  };

  const updateField = (field: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Avaliações</h1>
          <p className={styles.subtitle}>
            {reviews.length} no total · {reviews.length - pendingCount} publicada(s)
          </p>
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {pendingCount > 0 && (
        <button
          type="button"
          className={styles.pendingBanner}
          onClick={() => setFilterStatus('pending')}
        >
          <Clock size={18} />
          <span>
            <strong>{pendingCount}</strong> avaliação(ões) de clientes aguardando aprovação
          </span>
          <span className={styles.pendingAction}>Ver pendentes →</span>
        </button>
      )}

      {products.length === 0 ? (
        <div className={styles.empty}>
          <p>Cadastre um produto antes de adicionar avaliações.</p>
        </div>
      ) : (
        <>
          {/* Formulário de nova avaliação */}
          <form className={styles.formCard} onSubmit={handleSubmit}>
            <h3 className={styles.formTitle}>
              <Plus size={18} /> Nova Avaliação
            </h3>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="rev-product">Produto *</label>
                <select
                  id="rev-product"
                  value={form.productId}
                  onChange={(e) => updateField('productId', e.target.value)}
                  required
                >
                  <option value="">Selecione o produto...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="rev-author">Nome do cliente *</label>
                <input
                  id="rev-author"
                  type="text"
                  value={form.author}
                  onChange={(e) => updateField('author', e.target.value)}
                  placeholder="João S."
                  required
                />
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="rev-rating">Nota *</label>
                <select
                  id="rev-rating"
                  value={form.rating}
                  onChange={(e) => updateField('rating', e.target.value)}
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>
                  ))}
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="rev-date">Data da avaliação *</label>
                <input
                  id="rev-date"
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="rev-comment">Comentário *</label>
              <textarea
                id="rev-comment"
                value={form.comment}
                onChange={(e) => updateField('comment', e.target.value)}
                placeholder="Produto excelente, chegou rápido e bem embalado..."
                rows={3}
                required
              />
            </div>

            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={form.verified}
                onChange={(e) => updateField('verified', e.target.checked)}
              />
              <span>Marcar como "Compra verificada"</span>
            </label>

            <button type="submit" className={styles.saveBtn} disabled={saving}>
              <Plus size={18} />
              {saving ? 'Salvando...' : 'Adicionar Avaliação'}
            </button>
          </form>

          {/* Lista */}
          <div className={styles.listHeader}>
            <h3 className={styles.formTitle}>
              <MessageSquare size={18} /> Avaliações cadastradas
            </h3>
            <div className={styles.filters}>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
                className={styles.filterSelect}
                aria-label="Filtrar por status"
              >
                <option value="all">Todas</option>
                <option value="pending">Pendentes ({pendingCount})</option>
                <option value="published">Publicadas</option>
              </select>
              <select
                value={filterProductId}
                onChange={(e) => setFilterProductId(e.target.value)}
                className={styles.filterSelect}
                aria-label="Filtrar por produto"
              >
                <option value="">Todos os produtos</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {visibleReviews.length === 0 ? (
            <div className={styles.empty}>
              <p>
                {filterProductId
                  ? 'Este produto ainda não tem avaliações.'
                  : 'Nenhuma avaliação cadastrada ainda.'}
              </p>
            </div>
          ) : (
            <div className={styles.list}>
              {visibleReviews.map((r) => (
                <div key={r.id} className={`${styles.reviewCard} ${r.isActive ? '' : styles.hidden}`}>
                  <div className={styles.reviewMain}>
                    <div className={styles.reviewTop}>
                      <span className={styles.author}>{r.author}</span>
                      <span className={styles.stars}>
                        {Array.from({ length: r.rating }, (_, i) => (
                          <Star key={i} size={13} fill="currentColor" />
                        ))}
                      </span>
                      {r.verified && <span className={styles.verifiedTag}>Verificada</span>}
                      {!r.isActive && <span className={styles.hiddenTag}>Aguardando aprovação</span>}
                    </div>
                    <p className={styles.comment}>{r.comment}</p>
                    <div className={styles.meta}>
                      <span>{productName(r.productId)}</span>
                      <span>·</span>
                      <span>{formatReviewDate(r.date)}</span>
                    </div>
                  </div>

                  <div className={styles.actions}>
                    <button
                      onClick={() => toggleActive(r)}
                      className={`${styles.iconBtn} ${r.isActive ? '' : styles.approveBtn}`}
                      title={r.isActive ? 'Ocultar da loja' : 'Aprovar e publicar na loja'}
                    >
                      {r.isActive ? <EyeOff size={16} /> : <Check size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(r.id!)}
                      className={`${styles.iconBtn} ${styles.deleteBtn}`}
                      disabled={deleting === r.id}
                      title="Excluir"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
