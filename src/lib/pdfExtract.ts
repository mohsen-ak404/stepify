export interface ExtractedFileTextResult {
  text: string;
  pageCount: number;
  truncated: boolean;
}

export interface ExtractFileTextOptions {
  startPage?: number;
  endPage?: number;
}

const MAX_EXTRACTED_CHARS = 12_000;
const DEFAULT_MAX_PDF_PAGES = 15;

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

  if (ext !== 'pdf') {
    throw new Error(
      `Unsupported file format ".${ext || 'unknown'}". Please choose a .pdf, .txt, or .md file.`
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
    const { text, truncated } = clampExtractedText(combined);

    if (!text) {
      throw new Error(
        'No extractable text was found in the selected PDF pages (the PDF may be scanned images without OCR).'
      );
    }

    return {
      text,
      pageCount,
      truncated: truncated || charBudgetExceeded,
    };
  } finally {
    await pdf.cleanup();
    await loadingTask.destroy();
  }
}
