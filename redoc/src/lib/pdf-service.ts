import type { TextItem } from 'pdfjs-dist/types/src/display/api';

export interface PDFPage {
  pageNumber: number;
  width: number;
  height: number;
  items: LayoutItem[];
}

export interface LayoutItem {
  str: string;
  x: number;
  y: number; // PDF coordinates (0,0 is bottom-left usually)
  width: number;
  height: number;
  fontSize: number;
  fontName: string;
  hasEOL: boolean; // End of Line flag
}

// Function to get the PDFJS lib safely
async function getPdfJs() {
  const pdfjsLib = await import('pdfjs-dist');
  if (typeof window !== 'undefined' && 'Worker' in window) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
  }
  return pdfjsLib;
}

export async function extractPDFLayout(file: File): Promise<PDFPage[]> {
  try {
    const pdfjsLib = await getPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    const pages: PDFPage[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.0 });
      const textContent = await page.getTextContent();
      const items = textContent.items as TextItem[];

      const layoutItems: LayoutItem[] = items.map((item) => {
        // Transform: [scaleX, skewY, skewX, scaleY, x, y]
        const tx = item.transform; 
        
        // Normalize Y to Top-Left origin (Word/Web standard)
        // PDF Origin is Bottom-Left.
        // Y_web = PageHeight - Y_pdf
        const x = tx[4];
        const y = viewport.height - tx[5]; 

        return {
          str: item.str,
          x: x,
          y: y,
          width: item.width,
          height: item.height, // Approximation often, or derive from transform[3] (scaleY)
          fontSize: tx[3], // scaleY is usually font size
          fontName: item.fontName,
          hasEOL: item.hasEOL
        };
      });

      // Filter out empty strings that are just spacing
      const filteredItems = layoutItems.filter(item => item.str.trim().length > 0);

      pages.push({
        pageNumber: i,
        width: viewport.width,
        height: viewport.height,
        items: filteredItems
      });
    }

    return pages;

  } catch (error) {
    console.error("Error extracting PDF layout:", error);
    throw new Error("Failed to extract layout");
  }
}

// Keep the original string extractor for the Editor preview
export async function extractTextFromPDF(file: File): Promise<string> {
   const pages = await extractPDFLayout(file);
   return pages.map(page => {
      // Sort for linear reading
      const sortedItems = [...page.items].sort((a, b) => {
         const yDiff = Math.abs(a.y - b.y);
         if (yDiff < 5) return a.x - b.x;
         return a.y - b.y;
      });
      
      let text = "";
      let lastY = -100;
      let lastX = -100;

      sortedItems.forEach(item => {
         const dy = Math.abs(item.y - lastY);
         if (dy > 8) text += "\n";
         else if (item.x - lastX > 10) text += " ";
         
         text += item.str;
         lastY = item.y;
         lastX = item.x + item.width;
      });
      return text;
   }).join("\n\n");
}

export function refineText(text: string): string {
  return text
    .replace(/-\s*\n/g, '')
    .trim();
}
