// Converte um arquivo de imagem em data URL base64, redimensionando e
// comprimindo antes para caber no limite de 1 MiB por documento do Firestore.

/** Maior dimensão (largura ou altura) da imagem final, em pixels. */
const MAX_DIMENSION = 900;

/** Orçamento de bytes para a string base64 final. Bem abaixo de 1 MiB para
 *  deixar folga para os outros campos do documento. */
const MAX_BASE64_BYTES = 400 * 1024;

/** Qualidades tentadas, da melhor para a pior. */
const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35];

export interface CompressResult {
  dataUrl: string;
  /** Tamanho da string base64 em bytes. */
  bytes: number;
  width: number;
  height: number;
  /** Formato realmente usado — webp preserva transparência, jpeg não. */
  format: 'webp' | 'jpeg';
}

/** WebP mantém canal alfa e comprime melhor; JPEG é o fallback. */
function pickFormat(): 'webp' | 'jpeg' {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  return canvas.toDataURL('image/webp').startsWith('data:image/webp') ? 'webp' : 'jpeg';
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não foi possível ler a imagem. Verifique se o arquivo é válido.'));
    };
    img.src = url;
  });
}

function drawScaled(
  img: HTMLImageElement,
  maxDim: number,
  format: 'webp' | 'jpeg',
): HTMLCanvasElement {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas não disponível neste navegador.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // JPEG não tem alfa: sem um fundo branco, áreas transparentes viram preto.
  if (format === 'jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Bytes que a string base64 ocupa (1 char = 1 byte em UTF-8 aqui). */
function base64Bytes(dataUrl: string): number {
  return dataUrl.length;
}

/**
 * Lê um File e devolve um data URL base64 comprimido.
 * Tenta reduzir qualidade e, se necessário, dimensão, até caber no orçamento.
 * @throws se o arquivo não for imagem ou não couber nem no menor ajuste.
 */
export async function fileToCompressedBase64(file: File): Promise<CompressResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('O arquivo selecionado não é uma imagem.');
  }

  const img = await loadImage(file);
  const format = pickFormat();
  const mime = `image/${format}`;

  // Reduz a dimensão progressivamente se nem a pior qualidade couber.
  for (const maxDim of [MAX_DIMENSION, 700, 550, 400]) {
    const canvas = drawScaled(img, maxDim, format);

    for (const quality of QUALITY_STEPS) {
      const dataUrl = canvas.toDataURL(mime, quality);
      const bytes = base64Bytes(dataUrl);

      if (bytes <= MAX_BASE64_BYTES) {
        return { dataUrl, bytes, width: canvas.width, height: canvas.height, format };
      }
    }
  }

  throw new Error(
    'A imagem é grande demais mesmo após compressão. Use uma foto menor ou já recortada.',
  );
}

/** Formata bytes para exibição (ex.: "312 KB"). */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** True se o valor é uma imagem embutida em base64 (e não um caminho/URL). */
export function isDataUrl(value: string): boolean {
  return value.startsWith('data:');
}
