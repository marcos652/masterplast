import { Factory, MessageCircle, Phone, Truck, ShieldCheck } from 'lucide-react';
import styles from './Footer.module.css';

const NUMBER = '5514997115213';
const LINK = `https://wa.me/${NUMBER}?text=${encodeURIComponent('Olá! Vi o site da Masterplast e gostaria de fazer um pedido.')}`;

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.cta}>
        <div>
          <h2>Precisa de uma quantidade maior?</h2>
          <p>Fale direto com a fábrica e receba um orçamento personalizado.</p>
        </div>
        <a href={LINK} target="_blank" rel="noopener noreferrer" className={styles.btn}>
          <MessageCircle size={18} /> Falar no WhatsApp
        </a>
      </div>

      <div className={styles.cols}>
        <div>
          <strong className={styles.brand}>MASTERPLAST</strong>
          <p className={styles.muted}>Sacos de lixo direto da fábrica, com qualidade e preço de atacado.</p>
        </div>
        <div>
          <h4>Contato</h4>
          <a href={LINK} target="_blank" rel="noopener noreferrer" className={styles.row}>
            <Phone size={15} /> (14) 99711-5213
          </a>
        </div>
        <div>
          <h4>Por que a Masterplast</h4>
          <span className={styles.row}><Factory size={15} /> Direto da fábrica</span>
          <span className={styles.row}><ShieldCheck size={15} /> Garantia de qualidade</span>
          <span className={styles.row}><Truck size={15} /> Entrega rápida</span>
        </div>
      </div>

      <p className={styles.copy}>© {new Date().getFullYear()} Masterplast. Todos os direitos reservados.</p>
    </footer>
  );
}
