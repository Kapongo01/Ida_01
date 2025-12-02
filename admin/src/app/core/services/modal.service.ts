// shared/services/modal.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ValidatorFn } from '@angular/forms';

// Interfaces locais (se não quiser importar do componente)
export interface FieldConfig {
  key: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'password' | 'select' | 'textarea' | 'file' | 'date';
  placeholder?: string;
  required?: boolean;
  options?: { value: string | number; label: string }[];
  validators?: ValidatorFn[];
  accept?: string;
}

export type FormDataValue = Record<string, string | number | File>;

export interface ModalConfig {
  title: string;
  fields: FieldConfig[];
  initialData?: Record<string, string | number>;
  submitButtonText?: string;
  onSubmit?: (data: FormDataValue | FormData) => void;
  onCancel?: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private isOpen = new BehaviorSubject<boolean>(false);
  private modalConfig = new BehaviorSubject<ModalConfig | null>(null);
  private loading = new BehaviorSubject<boolean>(false);

  isOpen$ = this.isOpen.asObservable();
  modalConfig$ = this.modalConfig.asObservable();
  loading$ = this.loading.asObservable();

  open(config: ModalConfig): void {
    this.modalConfig.next(config);
    this.isOpen.next(true);
  }

  close(): void {
    this.isOpen.next(false);
    this.modalConfig.next(null);
    this.loading.next(false);
  }

  setLoading(loading: boolean): void {
    this.loading.next(loading);
  }

  submit(data: FormDataValue | FormData): void {
    const config = this.modalConfig.value;
    if (config?.onSubmit) {
      config.onSubmit(data);
    }
  }

  cancel(): void {
    const config = this.modalConfig.value;
    if (config?.onCancel) {
      config.onCancel();
    }
    this.close();
  }
}
