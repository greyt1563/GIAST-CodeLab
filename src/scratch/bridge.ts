/**
 * postMessage bridge between the lesson page and the Scratch editor iframe
 * (public/scratch/editor.html + editor-host.js). Same-origin only.
 */
export type BridgeEvent =
  | { type: 'ready' }
  | { type: 'changed' }
  | { type: 'run-state'; running: boolean }
  | { type: 'error'; message: string };

export interface ProjectInfo {
  targets: { name: string; isStage: boolean; blocks: number; costumes: number; sounds: number; x: number; y: number }[];
  running: boolean;
}

interface Pending { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }

export class ScratchBridge {
  private pending = new Map<string, Pending>();
  private counter = 0;
  private listener: (e: MessageEvent) => void;

  constructor(private frame: HTMLIFrameElement, private onEvent: (e: BridgeEvent) => void) {
    this.listener = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== this.frame.contentWindow) return;
      const msg = e.data as { source?: string; type?: string; requestId?: string } & Record<string, unknown>;
      if (!msg || msg.source !== 'giast-scratch') return;
      if (msg.type === 'response' && msg.requestId) {
        const p = this.pending.get(msg.requestId);
        if (!p) return;
        this.pending.delete(msg.requestId);
        clearTimeout(p.timer);
        if (msg.ok) p.resolve(msg);
        else p.reject(new Error(String(msg.error ?? 'The Scratch editor reported an error.')));
        return;
      }
      this.onEvent(msg as unknown as BridgeEvent);
    };
    window.addEventListener('message', this.listener);
  }

  request(type: 'load' | 'export' | 'green-flag' | 'stop' | 'info', data?: ArrayBuffer | null, timeoutMs = 60000): Promise<Record<string, unknown>> {
    const win = this.frame.contentWindow;
    if (!win) return Promise.reject(new Error('The Scratch editor is not open.'));
    const requestId = `r${++this.counter}`;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        reject(new Error('The Scratch editor did not answer in time.'));
      }, timeoutMs);
      this.pending.set(requestId, { resolve, reject, timer });
      win.postMessage({ target: 'giast-scratch', type, requestId, data }, window.location.origin);
    });
  }

  load(data: ArrayBuffer | null) {
    return this.request('load', data);
  }
  async exportSb3(): Promise<ArrayBuffer> {
    const r = await this.request('export');
    return r.data as ArrayBuffer;
  }
  greenFlag() {
    return this.request('green-flag', undefined, 5000);
  }
  stop() {
    return this.request('stop', undefined, 5000);
  }
  async info(): Promise<ProjectInfo> {
    const r = await this.request('info', undefined, 5000);
    return r.info as ProjectInfo;
  }

  dispose() {
    window.removeEventListener('message', this.listener);
    this.pending.forEach((p) => {
      clearTimeout(p.timer);
      p.reject(new Error('Editor closed.'));
    });
    this.pending.clear();
  }
}
