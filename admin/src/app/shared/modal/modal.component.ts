import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, ValidatorFn } from '@angular/forms';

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

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent implements OnInit {
  private fb = inject(FormBuilder);

  @Input() title = '';
  @Input() fields: FieldConfig[] = [];
  @Input() initialData: Record<string, string | number> = {};
  @Input() submitButtonText = 'Salvar';
  @Input() cancelButtonText = 'Cancelar';
  @Input() loading = false;
  @Input() size: 'small' | 'medium' | 'large' | 'xlarge' = 'medium';
  @Output() submitForm = new EventEmitter<FormDataValue | FormData>();
  @Output() canceled = new EventEmitter<void>();

  form!: FormGroup;

  // CORREÇÃO: Usando Record em vez de index signature
  filePreviews: Record<string, string> = {}; // Múltiplos arquivos
  selectedFiles: Record<string, File> = {}; // Armazenar arquivos por campo

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    const formGroup: Record<string, [string | number, ValidatorFn[]]> = {};

    this.fields.forEach(field => {
      const initialValue = this.initialData[field.key] || '';
      const validators: ValidatorFn[] = field.required ? [Validators.required] : [];

      if (field.validators) {
        validators.push(...field.validators);
      }

      formGroup[field.key] = [initialValue, validators];
    });

    this.form = this.fb.group(formGroup);
  }

  onSubmit(): void {
    if (this.form.valid) {
      // Verificar se há arquivos para upload
      const hasFiles = Object.keys(this.selectedFiles).length > 0;

      if (hasFiles) {
        // Usar FormData se houver arquivos
        const formData = new FormData();

        // Adicionar todos os campos do formulário
        Object.keys(this.form.value).forEach(key => {
          const value = this.form.value[key];

          // Se for um campo de arquivo, usar o arquivo selecionado
          if (this.selectedFiles[key]) {
            formData.append(key, this.selectedFiles[key], this.selectedFiles[key].name);
          } else if (value !== null && value !== undefined) {
            // Para outros campos, converter para string
            formData.append(key, value.toString());
          }
        });

        console.log('<i class="fas fa-paper-plane"></i> Enviando FormData com arquivos:', Object.keys(this.selectedFiles));
        this.submitForm.emit(formData);
      } else {
        // Sem arquivos, enviar objeto normal
        console.log('<i class="fas fa-paper-plane"></i> Enviando dados normais:', this.form.value);
        this.submitForm.emit(this.form.value);
      }
    } else {
      this.markAllFieldsAsTouched();
    }
  }

  onCancel(): void {
    this.canceled.emit();
  }

  onFileSelected(event: Event, fieldKey: string): void {
    const input = event.target as HTMLInputElement;

    if (input.files && input.files[0]) {
      const file = input.files[0];

      console.log('📁 Arquivo selecionado:', {
        field: fieldKey,
        nome: file.name,
        tipo: file.type,
        tamanho: file.size
      });

      // Validar o arquivo
      const validationError = this.validateFile(file, fieldKey);
      if (validationError) {
        this.form.get(fieldKey)?.setErrors({ fileError: validationError });
        return;
      }

      // Armazenar o arquivo
      this.selectedFiles[fieldKey] = file;

      // Limpar erros anteriores
      this.form.get(fieldKey)?.setErrors(null);

      // Criar preview para imagens
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = () => {
          this.filePreviews[fieldKey] = reader.result as string;
        };
        reader.readAsDataURL(file);
      }

      console.log('✅ Arquivo válido para:', fieldKey);
    } else {
      // Limpar arquivo se nenhum foi selecionado
      delete this.selectedFiles[fieldKey];
      delete this.filePreviews[fieldKey];
    }
  }

  private validateFile(file: File, fieldKey: string): string | null {
    const fieldConfig = this.fields.find(f => f.key === fieldKey);

    if (!fieldConfig) return null;

    // Validar tipo para campos de imagem
    if (fieldConfig.type === 'file' && fieldConfig.accept?.includes('image')) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        return 'Tipo de arquivo não permitido. Use JPEG, PNG, JPG ou GIF.';
      }
    }

    // Validar tamanho (max 2MB como no Laravel)
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      return 'Arquivo muito grande. Máximo 2MB.';
    }

    return null;
  }

  removeFilePreview(fieldKey: string): void {
    delete this.selectedFiles[fieldKey];
    delete this.filePreviews[fieldKey];

    // Resetar o input file
    const fileInput = document.getElementById(fieldKey) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }

    this.form.patchValue({ [fieldKey]: null });
  }

  private markAllFieldsAsTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }

  getFieldError(fieldKey: string): string {
    const control = this.form.get(fieldKey);
    if (control?.errors && control.touched) {
      const errors = control.errors;

      if (errors['required']) return 'Este campo é obrigatório';
      if (errors['email']) return 'Email inválido';
      if (errors['minlength']) {
        return `Mínimo ${errors['minlength'].requiredLength} caracteres`;
      }
      if (errors['fileError']) {
        return errors['fileError'];
      }
    }
    return '';
  }

  isFieldInvalid(fieldKey: string): boolean {
    const control = this.form.get(fieldKey);
    return !!(control?.invalid && control.touched);
  }

  // Métodos de acessibilidade
  onOverlayKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
      event.preventDefault();
      this.onCancel();
    }
  }

  onButtonKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.onCancel();
    }
  }

  onFormKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onCancel();
    }
  }
}
