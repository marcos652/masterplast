import { X, Trash2, Minus, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './CartSidebar.module.css';

export function CartSidebar() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeItem, cartTotal } = useCart();

  const handleCheckout = () => {
    if (items.length === 0) return;

    let text = '*Pedido Masterplast*\n\n';
    items.forEach((item) => {
      text += `${item.quantity}x ${item.name} (${item.category})\n`;
    });

    const formattedTotal = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal);
    text += `\n*Total Estimado:* ${formattedTotal}\n\n`;
    text += 'Gostaria de fechar este pedido.';

    const phone = '5514997115213';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  if (!isCartOpen) return null;

  return (
    <>
      <div className={styles.overlay} onClick={() => setIsCartOpen(false)} />
      <div className={styles.sidebar}>
        <div className={styles.header}>
          <h2>Seu Carrinho</h2>
          <button className={styles.closeBtn} onClick={() => setIsCartOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.content}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <p>Seu carrinho está vazio.</p>
              <button onClick={() => setIsCartOpen(false)} className={styles.continueBtn}>
                Continuar comprando
              </button>
            </div>
          ) : (
            <ul className={styles.itemList}>
              {items.map((item) => (
                <li key={item.id} className={styles.item}>
                  <div className={styles.itemInfo}>
                    <h4>{item.name}</h4>
                    <span className={styles.itemPrice}>
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.price)}
                    </span>
                  </div>
                  <div className={styles.itemActions}>
                    <div className={styles.quantityControls}>
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                    <button className={styles.removeBtn} onClick={() => removeItem(item.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className={styles.footer}>
            <div className={styles.totalRow}>
              <span>Total Estimado:</span>
              <strong>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cartTotal)}
              </strong>
            </div>
            <button className={styles.checkoutBtn} onClick={handleCheckout}>
              Enviar Pedido (WhatsApp)
            </button>
          </div>
        )}
      </div>
    </>
  );
}
