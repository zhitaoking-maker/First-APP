// 定义核心数据结构

// 记忆片段 (Snippet) 的结构
export interface Snippet {
  id: string;          // 唯一标识符
  title: string;       // 标题
  type: 'visual' | 'code'; // 类型：视觉组件还是纯代码
  html?: string;       // HTML 内容 (仅视觉模式)
  css?: string;        // CSS 内容 (仅视觉模式)
  code?: string;       // 纯代码内容 (仅代码模式)
  language?: string;   // 编程语言 (如 javascript, python)
  tags: string[];      // 标签数组
  description?: string;// 详细描述
  memoryTip?: string;  // 记忆钩子/提示
  folderId?: string;   // 所属文件夹 ID
  createdAt: number;   // 创建时间戳
}

// 文件夹 (Folder) 的结构
export interface Folder {
  id: string;
  name: string;
  icon?: string;       // 图标名称
}