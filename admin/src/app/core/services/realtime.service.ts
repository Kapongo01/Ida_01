// realtime.service.ts
import { Injectable, signal } from '@angular/core';
import { WebSocketSubject, webSocket } from 'rxjs/webSocket';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar: string;
  role: string;
}

export interface Message {
  id: number;
  content: string;
  senderId: number;
  timestamp: string;
}


export interface Notification {
  id: number;
  message: string;
  icon: string;
  read: boolean;
  time: string;
}

export type RealtimeMessage =
  | { type: 'user-updated'; payload: User }
  | { type: 'notification-new'; payload: Notification }
  | { type: 'message-new'; payload: Message }
  | { type: 'user-list-updated'; payload: User[] }
  | { type: string; payload?: unknown }; // fallback seguro



@Injectable({ providedIn: 'root' })
export class RealtimeService {
  // --- Sinais Angular para estado global ---
  public currentUser = signal<User | null>(null);
  public notifications = signal<Notification[]>([]);
  public messages = signal<Message[]>([]); // adapte conforme seu projeto

  // WebSocket para ouvir mudanças do backend
private socket!: WebSocketSubject<RealtimeMessage>;


  constructor() {
    this.connectWebSocket();
  }

  private connectWebSocket() {
    // URL do backend que envia eventos em tempo real
    this.socket = webSocket('ws://localhost:3000/ws');

    this.socket.subscribe({
      next: (msg) => this.handleMessage(msg),
      error: (err) => console.error('WS error', err),
      complete: () => console.warn('WS closed'),
    });
  }

private handleMessage(msg: RealtimeMessage) {
  switch (msg.type) {
    case 'user-updated':
      if (this.currentUser()?.id === (msg.payload as User).id) {
        this.currentUser.set(msg.payload as User);
      }
      break;

    case 'notification-new':
      this.notifications.update(n => [msg.payload as Notification, ...n]);
      break;

    case 'message-new':
      this.messages.update(m => [msg.payload as Message, ...m]);
      break;

    case 'user-list-updated':
      // msg.payload é User[]
      break;

    default:
      console.warn('WS: tipo não tratado', msg.type, msg.payload);
  }
}



  // Atualiza o usuário logado manualmente (após login ou edição)
  setCurrentUser(user: User) {
    this.currentUser.set(user);
  }

  // Enviar ação pro backend (ex.: notificação lida)
sendMessage(msg: RealtimeMessage) {
  this.socket.next(msg);
}

}

