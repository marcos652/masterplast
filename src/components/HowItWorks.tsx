import { MousePointerClick, MessageCircle, PackageCheck } from 'lucide-react';
import styles from './HowItWorks.module.css';

const steps = [
  { icon: <MousePointerClick size={24} />, title: 'Escolha os produtos', text: 'Navegue pelas linhas e adicione ao carrinho os tamanhos que precisa.' },
  { icon: <MessageCircle size={24} />, title: 'Finalize pelo WhatsApp', text: 'Enviamos o resumo do pedido e combinamos pagamento e prazo com você.' },
  { icon: <PackageCheck size={24} />, title: 'Receba na sua empresa', text: 'Entrega rápida, direto da fábrica, para o seu negócio não parar.' },
];

export function HowItWorks() {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Como comprar</h2>
      <ol className={styles.steps}>
        {steps.map((s, i) => (
          <li key={s.title} className={styles.step}>
            <span className={styles.num}>{i + 1}</span>
            <div className={styles.icon}>{s.icon}</div>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
