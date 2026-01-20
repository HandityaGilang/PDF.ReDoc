import React from 'react';
import { FileText, History, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  return (
    <div className="h-screen w-16 bg-slate-900 flex flex-col items-center py-6 text-slate-400 border-r border-slate-800">
      <div className="mb-8 p-2 bg-indigo-600 rounded-lg text-white">
        <FileText size={24} />
      </div>
      
      <nav className="flex-1 flex flex-col gap-6 w-full items-center">
        <SidebarIcon icon={<History size={20} />} label="History" />
        <SidebarIcon icon={<Settings size={20} />} label="Settings" />
      </nav>

      <div className="mt-auto">
        <SidebarIcon icon={<LogOut size={20} />} label="Logout" />
      </div>
    </div>
  );
}

function SidebarIcon({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="group relative flex items-center justify-center p-3 rounded-xl hover:bg-slate-800 hover:text-indigo-400 cursor-pointer transition-colors">
      {icon}
      <span className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
        {label}
      </span>
    </div>
  );
}
