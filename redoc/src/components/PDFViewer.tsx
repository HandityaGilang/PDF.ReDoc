import React from 'react';

interface PDFViewerProps {
  file: File | null;
}

export function PDFViewer({ file }: PDFViewerProps) {
  if (!file) return <div className="h-full flex items-center justify-center text-slate-400">No PDF Loaded</div>;

  const fileUrl = React.useMemo(() => URL.createObjectURL(file), [file]);

  return (
    <div className="h-full w-full bg-slate-100 dark:bg-slate-900 rounded-lg overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800">
      <iframe 
        src={fileUrl} 
        className="w-full h-full" 
        title="PDF Viewer"
      />
    </div>
  );
}
