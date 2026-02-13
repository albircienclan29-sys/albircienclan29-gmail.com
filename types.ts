export interface FileNode {
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

export enum ModuleStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  PROCESSING = 'PROCESSING',
  WARNING = 'WARNING'
}

export interface SystemMetric {
  name: string;
  value: number;
  unit: string;
  status: ModuleStatus;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  TERMINAL = 'TERMINAL',
  VISUAL_CORTEX = 'VISUAL_CORTEX',
  CODEBASE = 'CODEBASE',
  VOICE_LINK = 'VOICE_LINK'
}