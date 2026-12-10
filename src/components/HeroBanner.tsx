import { ArrowDown, ShieldCheck, Truck, Factory, MessageCircle } from 'lucide-react';
import styles from './HeroBanner.module.css';

const WHATSAPP = 'https://wa.me/5514997115213?text=' +
  encodeURIComponent('Olá! Vi o site da Masterplast e gostaria de um orçamento.');

export function HeroBanner() {
  const scrollToProducts = () => {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.content}>
          <span className={styles.badge}>
            <Factory size={14} /> Direto da fábrica
          </span>
          <h1 className={styles.title}>
            Sacos de lixo de alta qualidade,{' '}
            <span className={styles.highlight}>a preço de atacado</span>
          </h1>
          <p className={styles.subtitle}>
            Linhas Convencional, Super Reforçada e Colorida. Sem intermediários:
            você compra direto de quem fabrica.
          </p>
          <div className={styles.actions}>
            <button className={styles.ctaBtn} onClick={scrollToProducts}>
              Ver produtos
              <ArrowDown size={18} />
            </button>
            <a className={styles.ghostBtn} href={WHATSAPP} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={18} /> Pedir orçamento
            </a>
          </div>
          <ul className={styles.perks}>
            <li><ShieldCheck size={17} /> Garantia de qualidade</li>
            <li><Truck size={17} /> Entrega rápida</li>
          </ul>
        </div>

        <div className={styles.visual} aria-hidden="true">
          <div className={styles.blob} />
          <img className={`${styles.img} ${styles.imgBack}`} src="/images/saco_lixo_colorido_new.png" alt="" />
          <img className={`${styles.img} ${styles.imgMain}`} src="/images/saco_lixo_reforcado_new.png" alt="" />
          <img className={`${styles.img} ${styles.imgFront}`} src="/images/saco_lixo_convencional_new.png" alt="" />
        </div>
      </div>
    </section>
  );
}
