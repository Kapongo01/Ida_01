import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts = signal<Toast[]>([]);
  private counter = 0;

  show(toast: Omit<Toast, 'id'>): void {
    const id = ++this.counter;
    const newToast: Toast = { 
      ...toast, 
      id,
      duration: toast.duration || 5000 
    };
    
    this.toasts.update(toasts => [...toasts, newToast]);
    
    setTimeout(() => {
      this.removeToast(id);
    }, newToast.duration);
  }

  success(message: string): void {
    this.show({ message, type: 'success' });
  }

  error(message: string): void {
    this.show({ message, type: 'error', duration: 7000 });
  }

  warning(message: string): void {
    this.show({ message, type: 'warning' });
  }

  info(message: string): void {
    this.show({ message, type: 'info' });
  }

  removeToast(id: number): void {
    this.toasts.update(toasts => toasts.filter(toast => toast.id !== id));
  }

  getToasts() {
    return this.toasts();
  }
}