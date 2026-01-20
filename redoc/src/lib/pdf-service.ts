import type { TextItem } from 'pdfjs-dist/types/src/display/api';

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    // Dynamic import to avoid SSR issues with DOMMatrix
    const pdfjsLib = await import('pdfjs-dist');
    
    if (typeof window !== 'undefined' && 'Worker' in window) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
    }

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item) => {
          const textItem = item as TextItem;
          return textItem.str;
        })
        .join(' ');
        
      fullText += pageText + '\n\n';
    }

    return fullText;
  } catch (error) {
    console.error("Error extracting PDF text:", error);
    throw new Error("Failed to extract text from PDF");
  }
}

export function refineText(text: string): string {
  return text
    .replace(/-\s*\n/g, '')
    .replace(/([a-z,])\n+([a-z])/g, '$1 $2')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();
}
