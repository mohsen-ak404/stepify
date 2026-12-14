export interface ExtractedFileTextResult {
  text: string;
  pageCount: number;
  truncated: boolean;
  usedOcr?: boolean;
}

export interface ExtractFileTextOptions {
  startPage?: number;
  endPage?: number;
  ocrLang?: string;
  onProgress?: (status: string) => void;
}

const MAX_EXTRACTED_CHARS = 12_000;
const DEFAULT_MAX_PDF_PAGES = 15;
const MAX_OCR_PDF_PAGES = 5;
const MIN_PDF_TEXT_CHARS_BEFORE_OCR = 40;
const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);

export function mapLanguageToOcrLang(targetLanguage?: string): string {
  if (targetLanguage === 'de') return 'deu';
  return 'eng';
}

async function runOcrOnImageFile(
  file: File,
  ocrLang: string,
  onProgress?: (status: string) => void
): Promise<ExtractedFileTextResult> {
  if (typeof window === 'undefined') {
    throw new Error('Image OCR must run in the browser.');
  }

  onProgress?.('Loading browser OCR engine...');
  const tesseract = await import('tesseract.js');
  const objectUrl = URL.createObjectURL(file);
  const worker = await tesseract.createWorker(ocrLang, undefined, {
    logger: (msg) => {
      if (msg.status === 'recognizing text') {
        const pct = Math.round((msg.progress || 0) * 100);
        onProgress?.(`Running OCR on image... ${pct}%`);
      } else if (msg.status) {
        onProgress?.(`OCR: ${msg.status}...`);
      }
    },
  });

  try {
    const result = await worker.recognize(objectUrl);
    const cleaned = clampExtractedText(result.data?.text || '');
    if (!cleaned.text) {
      throw new Error('OCR could not detect readable text in this image.');
    }
    return {
      text: cleaned.text,
      pageCount: 1,
      truncated: cleaned.truncated,
      usedOcr: true,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
    await worker.terminate();
  }
}

function clampExtractedText(raw: string): { text: string; truncated: boolean } {
  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (normalized.length <= MAX_EXTRACTED_CHARS) {
    return { text: normalized, truncated: false };
  }

  return {
    text: normalized.slice(0, MAX_EXTRACTED_CHARS).trimEnd(),
    truncated: true,
  };
}

/**
 * Extracts readable text from `.txt`, `.md`, or `.pdf` files cleanly on the client.
 * Dynamically imports `pdfjs-dist` strictly inside a browser check so Next.js SSR
 * never touches `DOMMatrix` or server canvas APIs.
 */
export async function extractTextFromFile(
  file: File,
  options?: ExtractFileTextOptions
): Promise<ExtractedFileTextResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (ext === 'txt' || ext === 'md' || ext === 'markdown') {
    const raw = await file.text();
    const { text, truncated } = clampExtractedText(raw);
    if (!text) {
      throw new Error('The selected text file is empty.');
    }
    return { text, pageCount: 1, truncated };
  }

  if (IMAGE_EXTENSIONS.has(ext)) {
    const ocrLang = options?.ocrLang || 'eng';
    return runOcrOnImageFile(file, ocrLang, options?.onProgress);
  }

  if (ext !== 'pdf') {
    throw new Error(
      `Unsupported file format ".${ext || 'unknown'}". Please choose a .pdf, .txt, .md, or image (.png, .jpg, .webp) file.`
    );
  }

  if (typeof window === 'undefined') {
    throw new Error('PDF extraction must run in the browser.');
  }

  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(arrayBuffer),
  });

  const pdf = await loadingTask.promise;

  try {
    const pageCount = pdf.numPages;
    if (pageCount <= 0) {
      throw new Error('This PDF contains zero pages.');
    }

    const rawStart =
      typeof options?.startPage === 'number' && Number.isFinite(options.startPage)
        ? Math.round(options.startPage)
        : 1;
    const startPage = Math.max(1, Math.min(pageCount, rawStart));

    const defaultEnd = Math.min(pageCount, startPage + DEFAULT_MAX_PDF_PAGES - 1);
    const rawEnd =
      typeof options?.endPage === 'number' && Number.isFinite(options.endPage)
        ? Math.round(options.endPage)
        : defaultEnd;
    const endPage = Math.max(startPage, Math.min(pageCount, rawEnd));

    const pageTexts: string[] = [];
    let charBudgetExceeded = endPage < pageCount && options?.endPage === undefined;

    for (let pageNum = startPage; pageNum <= endPage; pageNum += 1) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();

      let pageBuf = '';
      for (const item of content.items) {
        if (!item || typeof item !== 'object' || !('str' in item)) continue;
        const str = typeof item.str === 'string' ? item.str : '';
        if (str) {
          pageBuf += str;
        }
        if ('hasEOL' in item && item.hasEOL) {
          pageBuf += '\n';
        } else if (str && !str.endsWith(' ') && !str.endsWith('-')) {
          pageBuf += ' ';
        }
      }

      const cleanedPage = pageBuf.replace(/[ \t]{2,}/g, ' ').trim();
      if (cleanedPage) {
        pageTexts.push(cleanedPage);
      }

      if (pageTexts.join('\n\n').length >= MAX_EXTRACTED_CHARS) {
        charBudgetExceeded = true;
        break;
      }
    }

    const combined = pageTexts.join('\n\n');
    const clampedDirect = clampExtractedText(combined);

    if (clampedDirect.text.length >= MIN_PDF_TEXT_CHARS_BEFORE_OCR) {
      return {
        text: clampedDirect.text,
        pageCount,
        truncated: clampedDirect.truncated || charBudgetExceeded,
        usedOcr: false,
      };
    }

    // Automatic OCR fallback when PDF has little or no embedded text (scanned book pages)
    options?.onProgress?.('Scanned PDF detected — initializing OCR fallback...');
    const tesseract = await import('tesseract.js');
    const ocrLang = options?.ocrLang || 'eng';
    const ocrEndPage = Math.min(endPage, startPage + MAX_OCR_PDF_PAGES - 1);
    let currentOcrPage = startPage;

    const worker = await tesseract.createWorker(ocrLang, undefined, {
      logger: (msg) => {
        if (msg.status === 'recognizing text') {
          const pct = Math.round((msg.progress || 0) * 100);
          options?.onProgress?.(
            `Running OCR on scanned PDF (page ${currentOcrPage}/${ocrEndPage})... ${pct}%`
          );
        }
      },
    });

    const ocrTexts: string[] = [];
    let ocrBudgetExceeded = ocrEndPage < endPage;

    try {
      for (let pageNum = startPage; pageNum <= ocrEndPage; pageNum += 1) {
        currentOcrPage = pageNum;
        options?.onProgress?.(
          `Rendering page ${pageNum} of ${ocrEndPage} for OCR...`
        );
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.ceil(viewport.width));
        canvas.height = Math.max(1, Math.ceil(viewport.height));

        try {
          await page.render({ canvas, viewport }).promise;
          const result = await worker.recognize(canvas);
          const cleaned = (result.data?.text || '').replace(/[ \t]{2,}/g, ' ').trim();
          if (cleaned) {
            ocrTexts.push(cleaned);
          }
        } finally {
          canvas.width = 0;
          canvas.height = 0;
          if (typeof page.cleanup === 'function') {
            page.cleanup();
          }
        }

        if (ocrTexts.join('\n\n').length >= MAX_EXTRACTED_CHARS) {
          ocrBudgetExceeded = true;
          break;
        }
      }
    } finally {
      await worker.terminate();
    }

    const clampedOcr = clampExtractedText(ocrTexts.join('\n\n'));
    if (!clampedOcr.text) {
      throw new Error(
        'No readable text could be extracted from the selected PDF pages (even after OCR).'
      );
    }

    return {
      text: clampedOcr.text,
      pageCount,
      truncated: clampedOcr.truncated || ocrBudgetExceeded || charBudgetExceeded,
      usedOcr: true,
    };
  } finally {
    await pdf.cleanup();
    await loadingTask.destroy();
  }
}
