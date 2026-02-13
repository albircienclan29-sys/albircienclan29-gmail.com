import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ChevronDown } from 'lucide-react';
import { FileNode } from '../types';
import { JARVIS_FILE_STRUCTURE } from '../constants';

const TreeNode: React.FC<{ node: FileNode; level: number }> = ({ node, level }) => {
  const [isOpen, setIsOpen] = useState(true);
  const isFolder = node.type === 'folder';

  return (
    <div className="select-none">
      <div 
        className={`flex items-center py-1 px-2 hover:bg-white/5 cursor-pointer text-sm font-mono transition-colors ${level === 0 ? 'text-jarvis-cyan font-bold' : 'text-gray-400'}`}
        style={{ paddingLeft: `${level * 20}px` }}
        onClick={() => isFolder && setIsOpen(!isOpen)}
      >
        <span className="mr-2 opacity-70">
          {isFolder ? (
            isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : <span className="w-[14px] inline-block" />}
        </span>
        <span className="mr-2 text-jarvis-accent">
          {isFolder ? <Folder size={16} /> : <FileText size={16} />}
        </span>
        <span>{node.name}</span>
      </div>
      {isFolder && isOpen && node.children && (
        <div>
          {node.children.map((child, idx) => (
            <TreeNode key={idx} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

const CodebaseViewer: React.FC = () => {
  return (
    <div className="h-full p-6">
      <div className="h-full bg-jarvis-panel border border-jarvis-border flex flex-col">
        <div className="p-4 border-b border-jarvis-border bg-black/20 flex items-center justify-between">
          <h2 className="font-mono text-jarvis-cyan text-sm tracking-wider">SOURCE TREE</h2>
          <span className="text-xs text-gray-500">READ ONLY</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <TreeNode node={JARVIS_FILE_STRUCTURE} level={0} />
        </div>
        <div className="p-2 border-t border-jarvis-border text-xs font-mono text-gray-600 bg-black/40">
           /opt/jarvis/systems/core
        </div>
      </div>
    </div>
  );
};

export default CodebaseViewer;
