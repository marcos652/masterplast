import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, ImagePlus, Trash2 } from 'lucide-react';
import { createProduct, getProduct, updateProduct } from '../../services/productService';
import { fileToCompressedBase64, formatBytes, isDataUrl } from '../../lib/imageUtils';
import styles from './AdminProductForm.module.css';

const CATEGORIES = ['Convencional', 'Super Reforçada', 'Colorida'];

export function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id) && id !== 'novo';
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [imageInfo, setImageInfo] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    category: 'Convencional',
    price: '',
    description: '',
    imageUrl: '',
    colorHex: '#1e293b',
    badge: '',
    isActive: true,
    isBestSeller: false,
    isFeatured: false,
    salePrice: '',
    saleEndsAt: '',
  });

  useEffect(() => {
    if (isEditing && id) {
      getProduct(id).then((p) => {
        if (p) {
          setForm({
            name: p.name,
            category: p.category,
            price: String(p.price),
            description: p.description,
            imageUrl: p.imageUrl || '',
            colorHex: p.colorHex || '#1e293b',
            badge: p.badge || '',
            isActive: p.isActive,
            isBestSeller: p.isBestSeller,
            isFeatured: p.isFeatured,
            salePrice: p.salePrice ? String(p.salePrice) : '',
            saleEndsAt: p.saleEndsAt || '',
          });
        }
      });
    }
  }, [isEditing, id]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const data = {
      name: form.name,
      category: form.category,
      price: parseFloat(form.price),
      description: form.description,
      imageUrl: form.imageUrl,
      colorHex: form.colorHex,
      badge: form.badge,
      isActive: form.isActive,
      isBestSeller: form.isBestSeller,
      isFeatured: form.isFeatured,
      salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
      saleEndsAt: form.saleEndsAt || null,
    };

    try {
      if (isEditing && id) {
        await updateProduct(id, data);
      } else {
        await createProduct(data);
      }
      navigate('/admin/produtos');
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Comprime a foto escolhida e guarda como base64 direto no campo imageUrl.
  const handleImagePick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageProcessing(true);
    setImageError(null);
    setImageInfo(null);
    try {
      const result = await fileToCompressedBase64(file);
      updateField('imageUrl', result.dataUrl);
      setImageInfo(
        `${result.width}×${result.height}px · ${formatBytes(result.bytes)} · ${result.format.toUpperCase()}`,
      );
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Falha ao processar a imagem.');
    } finally {
      setImageProcessing(false);
      // Permite reescolher o mesmo arquivo depois de um erro.
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const clearImage = () => {
    updateField('imageUrl', '');
    setImageInfo(null);
    setImageError(null);
  };

  return (
    <div className={styles.page}>
      <button onClick={() => navigate('/admin/produtos')} className={styles.backBtn}>
        <ArrowLeft size={18} /> Voltar
      </button>

      <h1 className={styles.title}>{isEditing ? 'Editar Produto' : 'Novo Produto'}</h1>

      <form className={styles.form} onSubmit={handleSubmit}>
        {/* Basic info */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Informações Básicas</h3>
          <div className={styles.row}>
            <div className={styles.field}>
              <label>Nome do Produto *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Saco para Lixo 60 Litros"
                required
              />
            </div>
            <div className={styles.field}>
              <label>Categoria *</label>
              <select value={form.category} onChange={(e) => updateField('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label>Descrição *</label>
            <textarea
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Pacote com 100 unidades padronizadas..."
              rows={3}
              required
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Preço (R$) *</label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
                placeholder="45.00"
                required
              />
            </div>
            <div className={styles.field}>
              <label>Cor de fundo (hex)</label>
              <input
                type="color"
                value={form.colorHex}
                onChange={(e) => updateField('colorHex', e.target.value)}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label>Badge (texto)</label>
            <input
              type="text"
              value={form.badge}
              onChange={(e) => updateField('badge', e.target.value)}
              placeholder="🔥 Mais Vendido"
            />
          </div>
        </div>

        {/* Imagem */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Imagem do Produto</h3>

          <div className={styles.imageArea}>
            {form.imageUrl ? (
              <div className={styles.imagePreview} style={{ backgroundColor: form.colorHex }}>
                <img src={form.imageUrl} alt="Pré-visualização do produto" />
              </div>
            ) : (
              <div className={styles.imageEmpty}>
                <ImagePlus size={32} />
                <span>Nenhuma imagem</span>
              </div>
            )}

            <div className={styles.imageControls}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className={styles.fileInput}
                id="product-photo"
              />
              <label htmlFor="product-photo" className={styles.uploadBtn}>
                <ImagePlus size={18} />
                {imageProcessing ? 'Processando...' : form.imageUrl ? 'Trocar foto' : 'Escolher foto'}
              </label>

              {form.imageUrl && (
                <button type="button" onClick={clearImage} className={styles.removeImageBtn}>
                  <Trash2 size={16} /> Remover
                </button>
              )}

              {imageInfo && <p className={styles.imageInfo}>{imageInfo}</p>}
              {imageError && <p className={styles.imageError}>{imageError}</p>}
              {form.imageUrl && !isDataUrl(form.imageUrl) && (
                <p className={styles.imageInfo}>Usando caminho de arquivo: {form.imageUrl}</p>
              )}

              <p className={styles.imageHint}>
                A foto é redimensionada e salva embutida no produto (base64). Não precisa
                subir arquivo em nenhum outro lugar.
              </p>
            </div>
          </div>
        </div>

        {/* Promotion */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Promoção Relâmpago</h3>
          <div className={styles.row}>
            <div className={styles.field}>
              <label>Preço Promocional (R$)</label>
              <input
                type="number"
                step="0.01"
                value={form.salePrice}
                onChange={(e) => updateField('salePrice', e.target.value)}
                placeholder="29.90"
              />
            </div>
            <div className={styles.field}>
              <label>Promoção válida até</label>
              <input
                type="datetime-local"
                value={form.saleEndsAt}
                onChange={(e) => updateField('saleEndsAt', e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Flags */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Opções</h3>
          <div className={styles.toggles}>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => updateField('isActive', e.target.checked)}
              />
              <span>Produto Ativo (visível na loja)</span>
            </label>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(e) => updateField('isBestSeller', e.target.checked)}
              />
              <span>Marcar como Mais Vendido</span>
            </label>
            <label className={styles.toggle}>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => updateField('isFeatured', e.target.checked)}
              />
              <span>Destacar no Banner Principal</span>
            </label>
          </div>
        </div>

        <button type="submit" className={styles.saveBtn} disabled={saving}>
          <Save size={20} />
          {saving ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Cadastrar Produto'}
        </button>
      </form>
    </div>
  );
}
