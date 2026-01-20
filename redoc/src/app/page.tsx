"use client";

import React, { useState } from 'react';
import { Sidebar } from '@/components/Sidebar';
import { UploadZone } from '@/components/UploadZone';
import { PDFViewer } from '@/components/PDFViewer';
import { Editor } from '@/components/Editor';
import { extractTextFromPDF, extractPDFLayout, PDFPage } from '@/lib/pdf-service';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Maximize2, Sparkles } from 'lucide-react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [pdfPages, setPdfPages] = useState<PDFPage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setIsProcessing(true);
    
    try {
      const text = await extractTextFromPDF(selectedFile);
      const pages = await extractPDFLayout(selectedFile);
      setExtractedText(text);
      setPdfPages(pages);
      setStep(2);
    } catch (error) {
      alert("Error processing PDF. Please try another file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setExtractedText("");
    setStep(1);
  };

  return (
    <div className="flex h-screen bg-white dark:bg-slate-950 overflow-hidden">
      <Sidebar />
      
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 bg-white dark:bg-slate-950 z-10">
          <div className="flex items-center gap-4">
            {step === 2 && (
              <button 
                onClick={reset}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <Sparkles className="text-indigo-600" size={20} />
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                ReDoc <span className="text-sm font-medium text-indigo-600 ml-2">AI Restorer</span>
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-full text-xs font-medium text-slate-500">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              AI Model Active
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="h-full flex flex-col items-center justify-center p-8"
              >
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">
                    Restore your PDF to Editable Word
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto">
                    AI-powered extraction that preserves structure and cleans up messy text formatting automatically.
                  </p>
                </div>
                
                <UploadZone 
                  onFileSelect={handleFileSelect} 
                  isProcessing={isProcessing} 
                />
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="h-full flex flex-col md:flex-row p-6 gap-6"
              >
                {/* PDF Viewer - Left */}
                <div className="flex-1 min-w-0 flex flex-col gap-3 h-[calc(100vh-140px)]">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Original Source</span>
                    <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                      <Maximize2 size={14} />
                    </button>
                  </div>
                  <PDFViewer file={file} />
                </div>

                {/* Editor - Right */}
                <div className="flex-1 min-w-0 flex flex-col gap-3 h-[calc(100vh-140px)]">
                   <div className="flex items-center justify-between px-2">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Editable Restored Document</span>
                  </div>
                  <Editor 
                    content={extractedText} 
                    fileName={file?.name.replace('.pdf', '') || 'restored'} 
                    pdfPages={pdfPages}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Watermark */}
      <div className="fixed bottom-6 right-6 z-50 pointer-events-none select-none">
        <div className="bg-white/90 dark:bg-slate-900/90 border-2 border-slate-900 dark:border-slate-100 px-4 py-2 rounded-xl shadow-[4px_4px_0px_0px_rgba(15,23,42,1)] dark:shadow-[4px_4px_0px_0px_rgba(241,245,249,1)] transform rotate-[-2deg]">
          <p className="text-slate-900 dark:text-slate-100 text-sm font-bold font-mono tracking-tight">
            Made by <span className="text-indigo-600 dark:text-indigo-400">HandityaGilang(Garda)</span>
          </p>
        </div>
      </div>
    </div>
  );
}
