import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import { saveAs } from "file-saver";

// Helper to process Tiptap content nodes into Docx Paragraphs
function processNode(node: any): Paragraph | Paragraph[] | null {
  if (!node) return null;

  switch (node.type) {
    case 'heading':
      const text = node.content?.map((c: any) => c.text).join('') || '';
      return new Paragraph({
        text: text,
        heading: node.attrs?.level === 1 ? HeadingLevel.HEADING_1 :
                 node.attrs?.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
        spacing: { after: 200 },
      });

    case 'paragraph':
      const runs = node.content?.map((child: any) => {
        return new TextRun({
          text: child.text || '',
          bold: child.marks?.some((m: any) => m.type === 'bold'),
          italics: child.marks?.some((m: any) => m.type === 'italic'),
          strike: child.marks?.some((m: any) => m.type === 'strike'),
        });
      }) || [];
      
      // If empty paragraph, return an empty one
      if (runs.length === 0) return new Paragraph({});
      
      return new Paragraph({
        children: runs,
        spacing: { after: 120 },
      });

    case 'bulletList':
      return node.content?.flatMap((listItem: any) => {
        // Handle list item content (usually a paragraph)
        // We force it to be a bullet point
        return listItem.content?.map((p: any) => {
             const runs = p.content?.map((child: any) => new TextRun({
                text: child.text || '',
                bold: child.marks?.some((m: any) => m.type === 'bold'),
             })) || [];
             
             return new Paragraph({
                 children: runs,
                 bullet: { level: 0 }
             });
        });
      }) || [];

    case 'orderedList':
      return node.content?.flatMap((listItem: any) => {
        return listItem.content?.map((p: any) => {
             const runs = p.content?.map((child: any) => new TextRun({
                text: child.text || '',
                bold: child.marks?.some((m: any) => m.type === 'bold'),
             })) || [];
             
             return new Paragraph({
                 children: runs,
                 numbering: { reference: "default-numbering", level: 0 }
             });
        });
      }) || [];

    default:
      return null;
  }
}

export const exportToDocx = async (content: any, filename: string) => {
  if (!content || !content.content) {
    console.error("Invalid content for export");
    return;
  }

  const docChildren: Paragraph[] = [];

  content.content.forEach((node: any) => {
    const result = processNode(node);
    if (Array.isArray(result)) {
      docChildren.push(...result);
    } else if (result) {
      docChildren.push(result);
    }
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children: docChildren
    }]
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${filename}.docx`);
};
