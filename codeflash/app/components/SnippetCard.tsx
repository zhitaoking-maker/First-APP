'use client';

import React, { useState } from 'react';
import { Snippet } from '../types'; // 引用刚才定义的类型
import { CodePreview } from './CodePreview'; // 引用刚才定义的组件
import { Eye, Code, Zap, Trash2 } from 'lucide-react';

interface SnippetCardProps {
  snippet: Snippet;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}

export const SnippetCard: React.FC<SnippetCardProps> = ({ snippet, onClick, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      onClick={onClick} 
      onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}
      className="group relative bg-slate-900/40 backdrop-blur-md border border-slate-800/50 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-[0_0_30px_rgba(99,102,241,0.15)] hover:border-indigo-500/30 hover:-translate-y-1.5 h-[340px] flex flex-col"
    >
      {/* 上半部分：预览区 */}
      <div className="relative h-[160px] bg-slate-950/50 overflow-hidden">
        {snippet.type === 'visual' ? (
          <div className="w-full h-full transform transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-100">
            {/* 复用 CodePreview 组件 */}
            <CodePreview 
              html={snippet.html || ''} 
              css={snippet.css || ''} 
              scale={0.5} 
              interactive={false} 
              playAnimations={isHovered} 
            />
          </div>
        ) : (
          <pre className="w-full h-full p-4 font-mono text-[10px] text-indigo-300/40 overflow-hidden select-none bg-slate-950 whitespace-pre-wrap">
            {snippet.code}
          </pre>
        )}
        
        {/* 类型标签 (Visual / Code) */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`text-[9px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full border backdrop-blur-sm flex items-center gap-1 ${snippet.type === 'visual' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' : 'bg-blue-500/20 text-blue-300 border-blue-500/30'}`}>
            {snippet.type === 'visual' ? <Eye size={10} /> : <Code size={10} />} 
            {snippet.type === 'visual' ? 'VISUAL' : (snippet.language?.toUpperCase() || 'CODE')}
          </span>
        </div>
      </div>

      {/* 下半部分：信息区 */}
      <div className="flex-1 p-5 flex flex-col bg-gradient-to-b from-transparent to-slate-900/50">
        <h3 className="text-slate-100 font-bold text-base leading-tight group-hover:text-indigo-300 transition-colors truncate">
          {snippet.title}
        </h3>
        
        {/* 标签列表 */}
        <div className="flex gap-1 mt-1.5 flex-wrap">
          {snippet.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-[9px] font-medium bg-indigo-500/10 text-indigo-300/70 border border-indigo-500/10 px-2 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>

        {/* 记忆钩子或描述 */}
        <div className="flex-1 mt-3">
          {snippet.memoryTip ? (
            <div className="bg-slate-800/40 rounded-xl p-3 border border-slate-700/30 flex gap-2 items-start group-hover:bg-slate-800/60 transition-colors">
              <Zap size={14} className="text-amber-400 shrink-0 mt-0.5" />
              <p className="text-slate-300 text-xs leading-relaxed italic line-clamp-3">
                {snippet.memoryTip}
              </p>
            </div>
          ) : (
            <p className="text-slate-500 text-xs italic line-clamp-3 px-1">
              {snippet.description || "暂无描述"}
            </p>
          )}
        </div>

        {/* 底部：日期和删除按钮 */}
        <div className="flex items-center justify-between mt-4">
          <span className="text-[10px] text-slate-600 font-medium">
            {new Date(snippet.createdAt).toLocaleDateString()}
          </span>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(e); }} 
            className="text-slate-600 hover:text-red-400 p-1.5 rounded-lg transition-all hover:bg-red-400/10 opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};