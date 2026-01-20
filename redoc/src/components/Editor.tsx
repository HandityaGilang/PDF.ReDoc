"use client";

import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { Bold, Italic, List, ListOrdered, Heading1, Heading2, Wand2, Download, FileDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { refineText, PDFPage } from '@/lib/pdf-service';
import { exportToDocx } from '@/lib/export-service';
import { exportLayoutToDocx } from '@/lib/layout-export-service';

interface EditorProps {
  content: string;
  fileName: string;
  pdfPages?: PDFPage[]; // Optional: for layout export
}

export function Editor({ content, fileName, pdfPages }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing or editing...',
      }),
    ],
    content: content,
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[500px] p-8 bg-white dark:bg-slate-950 dark:text-slate-200 shadow-sm rounded-lg border border-slate-200 dark:border-slate-800',
      },
    },
  });

  // Update content when the prop changes (e.g. new PDF loaded)
  useEffect(() => {
    if (editor && content) {
      // Only update if content is significantly different to avoid cursor jumps
      // But here we assume content prop only changes on new file load
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  const handleRefine = () => {
    if (!editor) return;
    const currentText = editor.getText();
    const refined = refineText(currentText);
    editor.commands.setContent(refined);
  };

  const handleExport = () => {
    if (!editor) return;
    const json = editor.getJSON();
    exportToDocx(json, fileName || 'document');
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
        <div className="flex items-center gap-1">
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            isActive={editor.isActive('bold')}
            icon={<Bold size={18} />}
            label="Bold"
          />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            isActive={editor.isActive('italic')}
            icon={<Italic size={18} />}
            label="Italic"
          />
          <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-2" />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            isActive={editor.isActive('heading', { level: 1 })}
            icon={<Heading1 size={18} />}
            label="H1"
          />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            isActive={editor.isActive('heading', { level: 2 })}
            icon={<Heading2 size={18} />}
            label="H2"
          />
          <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-2" />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            isActive={editor.isActive('bulletList')}
            icon={<List size={18} />}
            label="Bullet List"
          />
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            isActive={editor.isActive('orderedList')}
            icon={<ListOrdered size={18} />}
            label="Ordered List"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefine}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-md transition-colors dark:bg-indigo-900/30 dark:text-indigo-400 dark:hover:bg-indigo-900/50"
          >
            <Wand2 size={16} />
            Refine AI
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors shadow-sm"
          >
            <FileDown size={16} />
            Export Doc
          </button>
          {pdfPages && (
            <button
              onClick={() => exportLayoutToDocx(pdfPages, fileName)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-slate-800 hover:bg-slate-900 rounded-md transition-colors shadow-sm"
              title="Download with original PDF layout preserved"
            >
              <FileDown size={16} />
              Layout PDF
            </button>
          )}
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function ToolbarButton({ onClick, isActive, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      title={label}
      className={cn(
        "p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400",
        isActive && "bg-slate-200 dark:bg-slate-700 text-indigo-600 dark:text-indigo-400"
      )}
    >
      {icon}
    </button>
  );
}
