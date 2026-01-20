import { Document, Packer, Paragraph, TextRun, FrameAnchorType, HorizontalPositionAlign, VerticalPositionAlign, AlignmentType, HeightRule } from "docx";
import { saveAs } from "file-saver";
import { PDFPage } from "./pdf-service";

const PT_TO_DXA = 20; // 1pt = 20 dxa (approx)
const PX_TO_DXA = 15; // Rough conversion for PDF coordinates to Docx TWIPS

export const exportLayoutToDocx = async (pages: PDFPage[], filename: string) => {
  const docChildren: Paragraph[] = [];

  pages.forEach((page, pageIndex) => {
    // Add page break if not first page
    if (pageIndex > 0) {
      docChildren.push(new Paragraph({ children: [new TextRun({ break: 1 })] })); // Simple page break attempt, but frames are absolute.
      // Better approach: Each PDF page is a Section or we just rely on Y coordinates increasing?
      // Actually, absolute positions in Docx are usually relative to the Anchor (Paragraph).
      // If we put everything in one big page, coordinates might get messy.
      // Best to use separate Sections for each page if dimensions change, or just Page Breaks.
    }

    // Group items that are close to each other to form "Text Boxes" or "Lines"
    // This reduces the number of frames and makes it editable.
    // For now, let's just create a frame for each distinct "line" or visual block.
    
    // Naive grouping: Sort by Y, then X.
    const sortedItems = [...page.items].sort((a, b) => {
         const yDiff = Math.abs(a.y - b.y);
         if (yDiff < 5) return a.x - b.x;
         return a.y - b.y;
    });

    // Group items into "lines"
    const lines: any[] = [];
    let currentLine: any[] = [];
    let lastY = -999;

    sortedItems.forEach(item => {
        if (Math.abs(item.y - lastY) > 5) {
            if (currentLine.length > 0) lines.push(currentLine);
            currentLine = [item];
            lastY = item.y;
        } else {
            currentLine.push(item);
        }
    });
    if (currentLine.length > 0) lines.push(currentLine);

    // Convert lines to Frames
    lines.forEach(line => {
        // Calculate bounding box for the line
        const minX = Math.min(...line.map((i: any) => i.x));
        const minY = Math.min(...line.map((i: any) => i.y));
        const text = line.map((i: any) => i.str).join(''); // Simple join, spacing might be lost if we don't check dx
        
        // Improve text join with spacing
        let fullText = "";
        let prevX = -100;
        line.forEach((item: any) => {
             if (item.x - prevX > 5) fullText += " "; // Add space if gap
             fullText += item.str;
             prevX = item.x + item.width;
        });

        // Create Paragraph with Frame
        const p = new Paragraph({
            frame: {
                type: "absolute",
                position: {
                    x: Math.round(minX * PX_TO_DXA),
                    y: Math.round(minY * PX_TO_DXA),
                },
                width: 5000, // Auto width is hard, set a safe max or calculate
                height: 200, // Auto height
                anchor: {
                    horizontal: FrameAnchorType.PAGE,
                    vertical: FrameAnchorType.PAGE,
                },
            },
            children: [
                new TextRun({
                    text: fullText,
                    size: Math.round(line[0].fontSize * 2), // Half-points
                })
            ]
        });
        docChildren.push(p);
    });
  });

  const doc = new Document({
    sections: [{
      properties: {
        page: {
            size: {
                width: 12240, // Letter approx
                height: 15840,
            },
            margin: {
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
            }
        }
      },
      children: docChildren
    }]
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${filename}-layout.docx`);
};
