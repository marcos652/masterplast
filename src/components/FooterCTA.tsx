import { Factory } from 'lucide-react';
import styles from './FooterCTA.module.css';

export function FooterCTA() {
  const whatsappNumber = '5514997115213';
  const whatsappMessage = encodeURIComponent('Olá Marcos, vi a tabela de preços no site e gostaria de fazer um pedido.');
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p className={styles.guarantee}>
          Garantia de Qualidade e Atendimento Ágil. Faça sua Encomenda ou Orçamento agora:
        </p>
        
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className={styles.button}>
          <span className={styles.number}>(14) 99711-5213</span>
          <span className={styles.action}>FALAR COM MARCOS</span>
        </a>

        <div className={styles.factoryBadge}>
          <Factory size={18} />
          <span>SACO DE LIXO DIRETO DA FÁBRICA</span>
          <Factory size={18} />
        </div>
      </div>
    </footer>
  );
}
