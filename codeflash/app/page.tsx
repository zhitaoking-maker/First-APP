'use client';

import React, { useState, useEffect } from 'react';
import { Snippet, Folder } from './types';
import { CodePreview } from './components/CodePreview';
import { SnippetCard } from './components/SnippetCard';
import { 
  Plus, Search, Folder as FolderIcon, Grid, Box, 
  Code, Terminal, Database, Globe, Layout, Cpu, Zap, Layers, 
  Eye, X, ArrowLeft, Save
} from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  folder: FolderIcon, code: Code, terminal: Terminal, database: Database,
  globe: Globe, layout: Layout, cpu: Cpu, zap: Zap, layers: Layers, box: Box, eye: Eye
};

export default function CodeFlash() {
  const [view, setView] = useState<'home' | 'editor'>('home');
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [filterType, setFilterType] = useState<'all' | 'visual'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const [editorState, setEditorState] = useState({
    title: '', description: '', tags: '', folderId: '', language: '',
    html: '<button class="btn">Hover Me</button>', 
    css: '.btn { padding: 10px 20px; background: #6366f1; color: white; border: none; border-radius: 6px; cursor: pointer; }',
    codeMode: 'visual' as 'visual' | 'code', rawCode: ''
  });

  useEffect(() => {
    const savedSnippets = localStorage.getItem('codeflash_snippets');
    const savedFolders = localStorage.getItem('codeflash_folders');
    if (savedSnippets) setSnippets(JSON.parse(savedSnippets));
    if (savedFolders) setFolders(JSON.parse(savedFolders));
  }, []);

  const saveData = (newSnippets: Snippet[], newFolders: Folder[]) => {
    localStorage.setItem('codeflash_snippets', JSON.stringify(newSnippets));
    localStorage.setItem('codeflash_folders', JSON.stringify(newFolders));
    setSnippets(newSnippets);
    setFolders(newFolders);
  };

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
      folderId: editorState.folderId || undefined,
      createdAt: editingSnippet?.createdAt || Date.now()
    };
    const updatedSnippets = editingSnippet ? snippets.map(s => s.id === newSnippet.id ? newSnippet : s) : [newSnippet, ...snippets];
    saveData(updatedSnippets, folders);
    setView('home');
    setEditingSnippet(null);
  };

  const handleDeleteSnippet = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('确定删除这个代码片段吗?')) {
      const updated = snippets.filter(s => s.id !== id);
      saveData(updated, folders);
    }
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder: Folder = { id: crypto.randomUUID(), name: newFolderName, icon: 'folder' };
    const updatedFolders = [...folders, newFolder];
    saveData(snippets, updatedFolders);
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  const resetEditor = () => {
    setEditingSnippet(null);
    setEditorState({
      title: '', description: '', tags: '', folderId: activeFolder === 'all' ? '' : activeFolder, language: '',
      html: '<button class="btn">Hover Me</button>',
      css: '.btn { padding: 10px 20px; background: #6366f1; color: white; border: none; border-radius: 6px; cursor: pointer; }',
      codeMode: 'visual', rawCode: ''
    });
    setView('editor');
  };

  const filtered = snippets.filter(s => 
    (activeFolder === 'all' ? true : s.folderId === activeFolder) && 
    (filterType === 'all' ? true : s.type === filterType) && 
    (s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  if (view === 'editor') {
    return (
      <div className="h-screen flex flex-col bg-slate-950 text-slate-200">
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 shrink-0 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button onClick={() => setView('home')} className="text-slate-400 hover:text-white transition-colors"><ArrowLeft size={20} /></button>
            <div className="flex flex-col">
              <input value={editorState.title} onChange={e => setEditorState(p => ({...p, title: e.target.value}))} placeholder="未命名代码片段..." className="bg-transparent text-white font-medium focus:outline-none placeholder-slate-600 w-64" />
              <input value={editorState.tags} onChange={e => setEditorState(p => ({...p, tags: e.target.value}))} placeholder="#标签" className="bg-transparent text-xs text-slate-400 focus:outline-none placeholder-slate-700 w-48" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-800 rounded-lg p-1 flex">
              <button onClick={() => setEditorState(p => ({...p, codeMode: 'visual'}))} className={`px-3 py-1.5 text-xs rounded-md transition-all ${editorState.codeMode === 'visual' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}>视觉</button>
              <button onClick={() => setEditorState(p => ({...p, codeMode: 'code'}))} className={`px-3 py-1.5 text-xs rounded-md transition-all ${editorState.codeMode === 'code' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}>代码</button>
            </div>
            <button onClick={handleSaveSnippet} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-all text-sm font-bold shadow-lg shadow-indigo-900/20"><Save size={16} /> 保存片段</button>
          </div>
        </header>
        <div className="flex-1 flex overflow-hidden">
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
          <div className="w-1/2 bg-slate-900/30 flex flex-col p-6">
            <div className="flex-1 relative flex flex-col gap-6">
               <div className="bg-slate-800/40 rounded-2xl border border-slate-700/50 p-6 flex flex-col gap-4 shadow-2xl">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">详细说明</label>
                    <textarea value={editorState.description} onChange={e => setEditorState(p => ({...p, description: e.target.value}))} placeholder="描述一下这段代码的作用..." className="w-full bg-slate-900/30 border border-slate-700/20 rounded-lg p-3 text-sm text-slate-300 focus:outline-none min-h-[120px] resize-none" />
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

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <aside className="w-64 border-r border-slate-800 bg-slate-950 flex flex-col shrink-0 z-10">
        <div className="p-8 flex items-center gap-3 text-indigo-400 font-bold text-xl select-none"><Zap className="text-indigo-500 fill-indigo-500/20" /> CodeFlash</div>
        <div className="px-6 mb-8">
          <button onClick={resetEditor} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white p-3 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-sm shadow-lg shadow-indigo-900/20 group"><Plus size={18} /> 新建片段</button>
        </div>
        <nav className="flex-1 overflow-y-auto px-4 space-y-1">
          <button onClick={() => { setActiveFolder('all'); setFilterType('all'); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${activeFolder === 'all' ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-500 hover:bg-slate-900'}`}><Grid size={18} /> 全部片段</button>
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
            {folders.map(f => (
              <button key={f.id} onClick={() => setActiveFolder(f.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${activeFolder === f.id ? 'bg-indigo-500/10 text-indigo-400 font-bold' : 'text-slate-500 hover:bg-slate-900'}`}><FolderIcon size={18} /> {f.name}</button>
            ))}
          </div>
        </nav>
      </aside>
      <main className="flex-1 flex flex-col relative bg-slate-950 overflow-hidden">
        <header className="h-24 px-10 flex items-center justify-between z-10 shrink-0">
          <h1 className="text-3xl font-black text-white tracking-tight">My Snippets</h1>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} type="text" placeholder="搜索片段..." className="w-96 bg-slate-900 border border-slate-800 text-slate-200 pl-12 pr-6 py-3 rounded-2xl outline-none focus:border-indigo-500/50 transition-all text-sm shadow-sm" />
          </div>
        </header>
        <div className="flex-1 overflow-y-auto px-10 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filtered.map(s => (
              <SnippetCard key={s.id} snippet={s} onClick={() => { setEditingSnippet(s); setEditorState({ title:s.title, description:s.description||'', tags:s.tags.join(', '), folderId:s.folderId||'', language:s.language||'', html:s.html||'', css:s.css||'', codeMode:s.type, rawCode:s.code||'' }); setView('editor'); }} onDelete={e => handleDeleteSnippet(e, s.id)} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
