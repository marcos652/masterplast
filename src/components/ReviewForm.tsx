import { useState, type FormEvent } from 'react';
import { Send, CheckCircle } from 'lucide-react';
import { submitPublicReview, REVIEW_LIMITS } from '../services/reviewService';
import styles from './ReviewForm.module.css';

interface Props {
  productId: string;
}

/** Formulário da vitrine: o próprio cliente envia nome, nota e comentário. */
export function ReviewForm({ productId }: Props) {
  const [author, setAuthor] = useState('');
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(0);
  /** Estrela sob o cursor, para o preview do hover. */
  const [hovered, setHovered] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating === 0) {
      setError('Escolha uma nota de 1 a 5 estrelas.');
      return;
    }

    setSending(true);
    try {
      await submitPublicReview({ productId, author, rating, comment });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar sua avaliação.');
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className={styles.success}>
        <CheckCircle size={22} />
        <div>
          <strong>Avaliação enviada. Obrigado!</strong>
          <p>Ela será publicada assim que passar pela nossa conferência.</p>
        </div>
      </div>
    );
  }

  // A estrela acesa segue o hover quando há um; senão, a nota já escolhida.
  const displayed = hovered || rating;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <h3 className={styles.formTitle}>Deixe sua avaliação</h3>

      <div className={styles.field}>
        <span className={styles.label}>Sua nota *</span>
        <div className={styles.starPicker} onMouseLeave={() => setHovered(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`${styles.starBtn} ${star <= displayed ? styles.starOn : ''}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              aria-label={`${star} ${star === 1 ? 'estrela' : 'estrelas'}`}
              aria-pressed={rating === star}
            >
              ★
            </button>
          ))}
          {displayed > 0 && (
            <span className={styles.starHint}>
              {displayed} de 5
            </span>
          )}
        </div>
      </div>

      <div className={styles.field}>
        <label htmlFor="review-author" className={styles.label}>Seu nome *</label>
        <input
          id="review-author"
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Como você quer aparecer, ex.: João S."
          maxLength={REVIEW_LIMITS.authorMax}
          required
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="review-comment" className={styles.label}>Sua avaliação *</label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Conte como foi sua experiência com o produto..."
          rows={4}
          minLength={REVIEW_LIMITS.commentMin}
          maxLength={REVIEW_LIMITS.commentMax}
          required
        />
        <span className={styles.counter}>
          {comment.trim().length}/{REVIEW_LIMITS.commentMax}
          {comment.trim().length > 0 && comment.trim().length < REVIEW_LIMITS.commentMin &&
            ` — mínimo de ${REVIEW_LIMITS.commentMin} caracteres`}
        </span>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <button type="submit" className={styles.submitBtn} disabled={sending}>
        <Send size={17} />
        {sending ? 'Enviando...' : 'Enviar avaliação'}
      </button>

      <p className={styles.note}>
        Avaliações passam por conferência antes de aparecer na loja.
      </p>
    </form>
  );
}
