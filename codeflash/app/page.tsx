'use client';

import React, { useState, useEffect } from 'react';
// 1. 引入拆分出去的类型和组件
import { Snippet, Folder } from './types';
import { CodePreview } from './components/CodePreview';
import { SnippetCard } from './components/SnippetCard';
// 2. 引入图标库
import { 
  Plus, Search, Folder as FolderIcon, Grid, Box, 
  Code, Terminal, Database, Globe, Layout, Cpu, Zap, Layers, 
  Eye, BookOpen, ChevronLeft, ChevronRight, X, ArrowLeft, Save
} from 'lucide-react';

// --- 配置常量 ---
const ICON_MAP: Record<string, React.ElementType> = {
  folder: FolderIcon, code: Code, terminal: Terminal, database: Database,
  globe: Globe, layout: Layout, cpu: Cpu, zap: Zap, layers: Layers, box: Box, eye: Eye
};

export default function CodeFlash() {
  // --- 状态管理 (State) ---
  const [view, setView] = useState<'home' | 'editor' | 'review'>('home');
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  
  // 筛选和搜索状态
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [filterType, setFilterType] = useState<'all' | 'visual'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // 编辑器相关状态
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // 编辑器表单状态
  const [editorState, setEditorState] = useState({
    title: '', description: '', memoryTip: '', tags: '', folderId: '', language: '',
    html: '<button class="btn">\n  Hover Me\n</button>', 
    css: '.btn {\n  padding: 10px 20px;\n  background: #6366f1;\n  color: white;\n  border: none;\n  border-radius: 6px;\n  cursor: pointer;\n  transition: all 0.3s;\n}\n\n.btn:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);\n}',
    codeMode: 'visual' as 'visual' | 'code', rawCode: ''
  });

  // --- 生命周期: 加载数据 ---
  useEffect(() => {
    // 从浏览器 LocalStorage 读取数据
    const savedSnippets = localStorage.getItem('codeflash_snippets');
    const savedFolders = localStorage.getItem('codeflash_folders');
    if (savedSnippets) setSnippets(JSON.parse(savedSnippets));
    if (savedFolders) setFolders(JSON.parse(savedFolders));
  }, []);

  // --- 核心功能函数 ---
  
  // 保存所有数据到 LocalStorage
  const saveData = (newSnippets: Snippet[], newFolders: Folder[]) => {
    localStorage.setItem('codeflash_snippets', JSON.stringify(newSnippets));
    localStorage.setItem('codeflash_folders', JSON.stringify(newFolders));
    setSnippets(newSnippets);
    setFolders(newFolders);
  };

  // 保存单个片段
  const handleSaveSnippet = () => {
    const newSnippet: Snippet = {
      id: editingSnippet?.id || crypto.randomUUID(),
      title: editorState.title || '未命名片段',
      type: editorState.codeMode,
      html: editorState.codeMode === 'visual' ? editorState.html : undefined,
      css: editorState.codeMode === 'visual' ? editorState.css : undefined,
      code: editorState.codeMode === 'code' ? editorState.rawCode : undefined,
      language: editorState.language || (editorState.codeMode === 'visual' ? 'html' : 'text'),
      tags: editorState.tags.split(/[,，]/).map(t => t.trim()).filter(Boolean),
      description: editorState.description,
      memoryTip: editorState.memoryTip,
      folderId: editorState.folderId || undefined,
      createdAt: editingSnippet?.createdAt || Date.now()
    };

    const updatedSnippets = editingSnippet 
      ? snippets.map(s => s.id === newSnippet.id ? newSnippet : s)
      : [newSnippet, ...snippets];
    
    saveData(updatedSnippets, folders);
    setView('home');
    setEditingSnippet(null);
  };

  // 删除片段
  const handleDeleteSnippet = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('确定删除这个记忆片段吗?')) {
      const updated = snippets.filter(s => s.id !== id);
      saveData(updated, folders);
    }
  };

  // 创建文件夹
  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder: Folder = { id: crypto.randomUUID(), name: newFolderName, icon: 'folder' };
    const updatedFolders = [...folders, newFolder];
    saveData(snippets, updatedFolders);
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  // 重置并打开编辑器
  const resetEditor = () => {
    setEditingSnippet(null);
    setEditorState({
      title: '', description: '', memoryTip: '', tags: '', folderId: activeFolder === 'all' ? '' : activeFolder, language: '',
      html: '<button class="btn">\n  Hover Me\n</button>',
      css: '.btn {\n  padding: 10px 20px;\n  background: #6366f1;\n  color: white;\n  border: none;\n  border-radius: 6px;\n  cursor: pointer;\n  transition: all 0.3s;\n}\n\n.btn:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);\n}',
      codeMode: 'visual', rawCode: ''
    });
    setView('editor');
  };

  // 计算当前筛选结果
  const filtered = snippets.filter(s => 
    (activeFolder === 'all' ? true : s.folderId === activeFolder) && 
    (filterType === 'all' ? true : s.type === filterType) && 
    (s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  // --- 视图渲染 logic ---

  // 1. 编辑器视图
  if (view === 'editor') {
    return (
      <div className="h-screen flex flex-col bg-slate-950 text-slate-200">
        {/* 编辑器头部导航 */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 shrink-0 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button onClick={() => setView('home')} className="text-slate-400 hover:text-white transition-colors"><ArrowLeft size={20} /></button>
            <div className="flex flex-col">
              <input value={editorState.title} onChange={e => setEditorState(p => ({...p, title: e.target.value}))} placeholder="未命名代码片段..." className="bg-transparent text-white font-medium focus:outline-none placeholder-slate-600 w-64" />
              <div className="flex items-center gap-2 mt-0.5">
                <input value={editorState.tags} onChange={e => setEditorState(p => ({...p, tags: e.target.value}))} placeholder="#标签, #逗号分隔" className="bg-transparent text-xs text-slate-400 focus:outline-none placeholder-slate-700 w-48" />
                <div className="flex items-center gap-1 bg-slate-800/30 rounded px-2 py-0.5 border border-slate-800">
                  <FolderIcon size={10} className="text-slate-500" />
                  <select value={editorState.folderId} onChange={e => setEditorState(p => ({...p, folderId: e.target.value}))} className="bg-transparent text-xs text-slate-400 focus:outline-none border-none cursor-pointer">
                    <option value="" className="bg-slate-900">未分类</option>
                    {folders.map(f => <option key={f.id} value={f.id} className="bg-slate-900">{f.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 rounded-lg p-1 flex">
              <button onClick={() => setEditorState(p => ({...p, codeMode: 'visual'}))} className={`px-3 py-1.5 text-xs rounded-md transition-all ${editorState.codeMode === 'visual' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}>视觉</button>
              <button onClick={() => setEditorState(p => ({...p, codeMode: 'code'}))} className={`px-3 py-1.5 text-xs rounded-md transition-all ${editorState.codeMode === 'code' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}>代码</button>
            </div>
            <button onClick={handleSaveSnippet} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-all text-sm font-bold shadow-lg shadow-indigo-900/20"><Save size={16} /> 保存闪念</button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* 左侧代码输入区 */}
          <div className="w-1/2 border-r border-slate-800 flex flex-col bg-slate-950">
            {editorState.codeMode === 'visual' ? (
              <>
                <div className="flex-1 flex flex-col border-b border-slate-800/50">
                  <div className="px-4 py-2 bg-slate-900/50 text-[10px] text-slate-500 font-bold uppercase tracking-widest">HTML</div>
                  <textarea value={editorState.html} onChange={e => setEditorState(p => ({...p, html: e.target.value}))} className="flex-1 bg-transparent p-4 font-mono text-sm text-slate-300 focus:outline-none resize-none" spellCheck={false} placeholder="<div>...</div>" />
                </div>
                <div className="flex-1 flex flex-col">
                  <div className="px-4 py-2 bg-slate-900/50 text-[10px] text-slate-500 font-bold uppercase tracking-widest">CSS</div>
                  <textarea value={editorState.css} onChange={e => setEditorState(p => ({...p, css: e.target.value}))} className="flex-1 bg-transparent p-4 font-mono text-sm text-sky-300 focus:outline-none resize-none" spellCheck={false} placeholder=".class { ... }" />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col">
                 <div className="px-4 py-2 bg-slate-900/50 text-[10px] text-slate-500 font-bold uppercase tracking-widest">CODE</div>
                 <textarea value={editorState.rawCode} onChange={e => setEditorState(p => ({...p, rawCode: e.target.value}))} className="flex-1 bg-transparent p-4 font-mono text-sm text-yellow-100/80 focus:outline-none resize-none" spellCheck={false} placeholder="// 在此输入代码..." />
              </div>
            )}
          </div>

          {/* 右侧详情 + 预览区 */}
          <div className="w-1/2 bg-slate-900/30 flex flex-col p-6">
            <div className="flex-1 relative flex flex-col gap-6">
               <div className="bg-slate-800/40 rounded-2xl border border-slate-700/50 p-6 flex flex-col gap-4 shadow-2xl">
                  <div>
                    <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1 block">记忆点 (Memory Tip)</label>
                    <textarea value={editorState.memoryTip} onChange={e => setEditorState(p => ({...p, memoryTip: e.target.value}))} placeholder="写下一个能帮你瞬间记起这段代码的钩子..." className="w-full bg-slate-900/50 border border-slate-700/30 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500/50 min-h-[80px] resize-none transition-colors" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">详细说明</label>
                    <textarea value={editorState.description} onChange={e => setEditorState(p => ({...p, description: e.target.value}))} placeholder="描述一下这段代码的作用..." className="w-full bg-slate-900/30 border border-slate-700/20 rounded-lg p-3 text-sm text-slate-300 focus:outline-none min-h-[60px] resize-none" />
                  </div>
               </div>
               <div className="flex-1 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl group relative">
                  <div className="absolute top-4 left-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="bg-black/60 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded border border-white/10">PREVIEW</span>
                  </div>
                  {editorState.codeMode === 'visual' ? (
                    <CodePreview html={editorState.html} css={editorState.css} interactive={true} />
                  ) : (
                    <div className="w-full h-full p-6 font-mono text-sm text-slate-500 flex items-center justify-center italic">代码模式在保存后预览。</div>
                  )}
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. 复习卡片模式
  if (view === 'review' && filtered.length > 0) {
    const cur = filtered[reviewIndex];
    return (
      <div className="h-screen bg-slate-950 flex flex-col items-center justify-center p-8 overflow-hidden relative">
         <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950 pointer-events-none" />
        <div className="w-full max-w-2xl flex justify-between mb-8 items-center z-10">
          <button onClick={() => setView('home')} className="p-2 text-slate-500 hover:text-white transition-colors"><X size={24} /></button>
          <div className="flex gap-4">
            <button onClick={() => { setIsFlipped(false); setReviewIndex((reviewIndex - 1 + filtered.length) % filtered.length); }} className="p-2 bg-slate-800 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors"><ChevronLeft size={24} /></button>
            <button onClick={() => { setIsFlipped(false); setReviewIndex((reviewIndex + 1) % filtered.length); }} className="p-2 bg-slate-800 rounded-lg text-slate-300 hover:bg-slate-700 transition-colors"><ChevronRight size={24} /></button>
          </div>
        </div>
        <div className="relative w-full max-w-xl aspect-[4/3] cursor-pointer group perspective-1000 z-10" style={{ perspective: '1000px' }} onClick={() => setIsFlipped(!isFlipped)}>
          <div className={`relative w-full h-full transition-transform duration-700 shadow-[0_0_50px_rgba(0,0,0,0.5)] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`} style={{ transformStyle: 'preserve-3d' }}>
            {/* 卡片正面 */}
            <div className="absolute inset-0 bg-slate-900 border-2 border-slate-800 rounded-3xl flex flex-col items-center justify-center p-12 text-center [backface-visibility:hidden]">
              <span className="text-indigo-400 text-xs font-bold uppercase mb-4 tracking-widest border border-indigo-500/30 px-3 py-1 rounded-full bg-indigo-500/10">Memory Card</span>
              <h1 className="text-3xl font-bold text-white mb-6 leading-tight max-w-md line-clamp-3">{cur.title}</h1>
              <div className="flex gap-2 mb-8">
                 {cur.tags.map(t => <span key={t} className="text-[10px] text-slate-500 bg-slate-950 px-2 py-1 rounded border border-slate-800">#{t}</span>)}
              </div>
              <p className="text-slate-500 text-sm italic animate-pulse">点击卡片翻转查看秘籍</p>
            </div>
            {/* 卡片背面 */}
            <div className="absolute inset-0 [transform:rotateY(180deg)] [backface-visibility:hidden] bg-slate-900 border-2 border-indigo-500/30 rounded-3xl p-8 flex flex-col">
              <h3 className="text-amber-400 font-bold flex items-center gap-2 mb-4 text-sm uppercase tracking-wider"><Zap size={16} /> 记忆秘籍</h3>
              <p className="text-slate-200 text-lg leading-relaxed mb-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">{cur.memoryTip || cur.description || "暂无描述"}</p>
              <div className="h-40 bg-slate-950 rounded-xl overflow-hidden border border-slate-800 relative">
                {cur.type === 'code' ? (
                  <pre className="p-4 text-xs text-indigo-200/60 font-mono overflow-auto h-full">{cur.code}</pre> 
                ) : (
                  <div className="h-[200%] w-[200%] origin-top-left scale-50"><CodePreview html={cur.html||''} css={cur.css||''} interactive={false} /></div>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 text-slate-500 text-xs font-mono z-10">{reviewIndex + 1} / {filtered.length}</div>
      </div>
    );
  }

  // 3. 首页视图 (默认)
  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      {/* 侧边栏 */}
      <aside className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0 z-10">
        <div className="p-8 flex items-center gap-3 text-indigo-400 font-bold text-xl select-none"><Zap className="text-indigo-500 fill-indigo-500/20" /> CodeFlash</div>
        <div className="px-6 mb-8 space-y-3">
          <button onClick={resetEditor} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-sm shadow-lg shadow-indigo-900/20 group"><Plus size={18} className="group-hover:scale-110 transition-transform"/> 记录闪念</button>
          <button onClick={() => { setReviewIndex(0); setIsFlipped(false); setView('review'); }} disabled={filtered.length === 0} className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 p-3 rounded-xl flex items-center justify-center gap-2 font-bold text-sm disabled:opacity-30 disabled:cursor-not-allowed transition-colors"><BookOpen size={18} /> 复习模式</button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 space-y-1 custom-scrollbar">
          <div className="text-[10px] font-black text-slate-600 uppercase px-3 mb-2 tracking-widest">Library</div>
          <button onClick={() => { setActiveFolder('all'); setFilterType('all'); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeFolder === 'all' && filterType === 'all' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-500 hover:bg-slate-900'}`}><Grid size={18} /> 全部记忆</button>
          <button onClick={() => { setActiveFolder('all'); setFilterType('visual'); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeFolder === 'all' && filterType === 'visual' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-500 hover:bg-slate-900'}`}><Eye size={18} /> 视觉动效</button>
          
          <div className="mt-8 flex items-center justify-between px-3 mb-2">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Folders</span>
            <button onClick={() => setIsCreatingFolder(true)} className="text-slate-600 hover:text-indigo-400 transition-colors"><Plus size={14}/></button>
          </div>
          <div className="space-y-1">
            {isCreatingFolder && (
              <div className="px-2 py-2 bg-slate-900/50 border border-indigo-500/30 rounded-lg mb-2 animate-fade-in">
                <input autoFocus className="bg-transparent text-sm text-white w-full outline-none mb-2 placeholder-slate-600" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="输入名称..." onKeyDown={e => e.key === 'Enter' && handleCreateFolder()} />
                <div className="flex gap-2">
                   <button onClick={handleCreateFolder} className="flex-1 bg-indigo-600 text-[10px] font-bold py-1 rounded text-white">确定</button>
                   <button onClick={() => setIsCreatingFolder(false)} className="flex-1 bg-slate-800 text-[10px] font-bold py-1 rounded text-slate-400">取消</button>
                </div>
              </div>
            )}
            {folders.map(f => { const Icon = ICON_MAP[f.icon || 'folder'] || FolderIcon; return (
              <button key={f.id} onClick={() => { setActiveFolder(f.id); setFilterType('all'); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors group ${activeFolder === f.id ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-500 hover:bg-slate-900'}`}>
                <Icon size={18} className={activeFolder === f.id ? "text-indigo-400" : "text-slate-600 group-hover:text-slate-400"} />
                <span className="truncate">{f.name}</span>
              </button>
            ); })}
          </div>
        </nav>
      </aside>

      {/* 主内容区域 */}
      <main className="flex-1 flex flex-col relative bg-slate-950 overflow-hidden">
        <header className="h-24 px-10 flex items-center justify-between z-10 shrink-0">
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">{activeFolder === 'all' ? (filterType === 'visual' ? 'Visual Effects' : 'My Snippets') : folders.find(f => f.id === activeFolder)?.name}</h1>
            <p className="text-slate-500 text-xs mt-1 ml-1 font-mono">Total: {filtered.length} items</p>
          </div>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} type="text" placeholder="搜索记忆..." className="w-96 bg-slate-900 border border-slate-800 text-slate-200 pl-12 pr-6 py-3 rounded-2xl outline-none focus:border-indigo-500/50 transition-all text-sm shadow-sm" />
          </div>
        </header>
        
        {/* 卡片网格区 */}
        <div className="flex-1 overflow-y-auto px-10 pb-12 custom-scrollbar">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filtered.map(s => (
                <SnippetCard 
                  key={s.id} 
                  snippet={s} 
                  onClick={() => { 
                    setEditingSnippet(s); 
                    setEditorState({
                      title:s.title, description:s.description||'', memoryTip:s.memoryTip||'', 
                      tags:s.tags.join(', '), folderId:s.folderId||'', language:s.language||'', 
                      html:s.html||'', css:s.css||'', codeMode:s.type, rawCode:s.code||''
                    }); 
                    setView('editor'); 
                  }} 
                  onDelete={e => handleDeleteSnippet(e, s.id)} 
                />
              ))}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-40 select-none">
              <Box size={64} className="mb-4" strokeWidth={1} />
              <p className="text-lg font-medium">知识库是空的</p>
              <p className="text-sm">点击左上角 "记录闪念" 开始吧</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}