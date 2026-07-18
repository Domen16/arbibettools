/**
 * Reconnecting WebSocket client for odds-api.io live odds.
 * Docs: https://docs.odds-api.io/api-reference/websocket
 *
 * Connect with buildWebSocketUrl(). The manager auto-reconnects with backoff and
 * fans messages out to subscribers. React Native ships a global WebSocket, so this
 * works on iOS/Android/web without any polyfill.
 */
import type { WsMessage } from './types';

export type SocketStatus = 'idle' | 'connecting' | 'open' | 'closed' | 'error';

type StatusListener = (status: SocketStatus) => void;
type MessageListener = (message: WsMessage) => void;

export class OddsSocket {
  private url: string;
  private ws: WebSocket | null = null;
  private statusListeners = new Set<StatusListener>();
  private messageListeners = new Set<MessageListener>();
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private shouldReconnect = true;
  private _status: SocketStatus = 'idle';

  constructor(url: string) {
    this.url = url;
  }

  get status(): SocketStatus {
    return this._status;
  }

  private setStatus(status: SocketStatus) {
    this._status = status;
    this.statusListeners.forEach((l) => l(status));
  }

  connect() {
    if (this.ws && (this._status === 'open' || this._status === 'connecting')) return;
    this.shouldReconnect = true;
    this.open();
  }

  private open() {
    this.setStatus('connecting');
    try {
      this.ws = new WebSocket(this.url);
    } catch {
      this.setStatus('error');
      this.scheduleReconnect();
      return;
    }

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.setStatus('open');
    };

    this.ws.onmessage = (event) => {
      let parsed: WsMessage;
      try {
        parsed = JSON.parse(event.data as string);
      } catch {
        return;
      }
      this.messageListeners.forEach((l) => l(parsed));
    };

    this.ws.onerror = () => {
      this.setStatus('error');
    };

    this.ws.onclose = () => {
      this.setStatus('closed');
      if (this.shouldReconnect) this.scheduleReconnect();
    };
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return;
    // Exponential backoff capped at 15s.
    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 15000);
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.shouldReconnect) this.open();
    }, delay);
  }

  onStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this._status);
    return () => this.statusListeners.delete(listener);
  }

  onMessage(listener: MessageListener): () => void {
    this.messageListeners.add(listener);
    return () => this.messageListeners.delete(listener);
  }

  close() {
    this.shouldReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
    this.setStatus('closed');
  }
}
