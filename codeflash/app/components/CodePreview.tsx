'use client';

import React, { useMemo } from 'react';

interface CodePreviewProps {
  html: string;
  css: string;
  scale?: number;          // 缩放比例，用于在小卡片里显示
  interactive?: boolean;   // 是否允许鼠标交互
  playAnimations?: boolean;// 是否播放 CSS 动画
}

export const CodePreview: React.FC<CodePreviewProps> = ({ 
  html, 
  css, 
  scale = 1, 
  interactive = true, 
  playAnimations = true 
}) => {
  // 使用 useMemo 缓存生成的 HTML 字符串，防止不必要的重复渲染
  const srcDoc = useMemo(() => `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          /* 基础重置样式 */
          body { margin: 0; padding: 16px; font-family: system-ui, -apple-system, sans-serif; color: #333; }
          * { box-sizing: border-box; }
          
          /* 用户输入的 CSS */
          ${css}
          
          /* 隐藏滚动条，保持预览美观 */
          ::-webkit-scrollbar { display: none; }
          
          /* 暂停动画的控制类 */
          body.paused, body.paused *, body.paused ::before { 
            animation-play-state: paused !important; 
          }
        </style>
      </head>
      <body class="${!playAnimations ? 'paused' : ''}">
        ${html}
      </body>
    </html>
  `, [html, css, playAnimations]);

  return (
    <div 
      className="w-full h-full bg-white rounded-md overflow-hidden relative shadow-sm" 
      style={{ 
        transform: `scale(${scale})`, 
        transformOrigin: 'top left', 
        width: `${100 / scale}%`, 
        height: `${100 / scale}%` 
      }}
    >
      {/* 使用 iframe 隔离环境，防止用户代码影响主页面 */}
      <iframe 
        title="preview" 
        srcDoc={srcDoc} 
        className={`w-full h-full border-none ${!interactive ? 'pointer-events-none' : ''}`} 
        sandbox="allow-scripts" // 允许执行脚本，但禁止弹窗等危险操作
      />
    </div>
  );
};