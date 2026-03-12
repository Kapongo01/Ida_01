// src/app/core/services/crud.service.ts (ATUALIZADO)
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { ConfigService } from './config.service';

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  per_page?: number;
  current_page?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CrudService {
  private config = inject(ConfigService);
  private http = inject(HttpClient);
  private toastr = inject(ToastrService);

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : '',
      'Accept': 'application/json'
    });
  }

  // ✅ MÉTODOS SIMPLES E DIRETOS (EVITA COMPLEXIDADE)
  create<T>(endpoint: string, data: Partial<T> | FormData): Observable<T> {
    const url = this.config.getApiUrl(endpoint); // ✅ MÉTODO SIMPLES
    const body = data instanceof FormData ? data : this.toFormData(data);

    console.log('<i class="fas fa-paper-plane"></i> CREATE URL:', url);

    return this.http.post<T>(url, body, { headers: this.getHeaders() })
      .pipe(
        tap(() => this.toastr.success('Criado com sucesso')),
        catchError(err => this.handleError(err, 'criação'))
      );
  }

  update<T>(endpoint: string, id: number | string, data: Partial<T> | FormData): Observable<T> {
    const url = `${this.config.getApiUrl(endpoint)}/${id}`; // ✅ MÉTODO SIMPLES

    console.log('<i class="fas fa-paper-plane"></i> UPDATE URL:', url);

    let body: FormData | (Partial<T> & { _method: string });

    if (data instanceof FormData) {
      body = data;
      if (!body.has('_method')) {
        (body as FormData).append('_method', 'PUT');
      }
    } else {
      const hasFile = Object.values(data).some(v => v instanceof File);
      body = hasFile ? this.toFormData(data, true) : { ...data, _method: 'PUT' };
    }

    return this.http.post<T>(url, body, { headers: this.getHeaders() })
      .pipe(
        tap(() => this.toastr.success('Atualizado com sucesso')),
        catchError(err => this.handleError(err, 'atualização'))
      );
  }

  list<T>(endpoint: string): Observable<T[]> {
    const url = this.config.getApiUrl(endpoint); // ✅ MÉTODO SIMPLES

    console.log('<i class="fas fa-paper-plane"></i> LIST URL:', url);

    return this.http.get<T[]>(url, { headers: this.getHeaders() })
      .pipe(catchError(err => this.handleError(err, 'listagem')));
  }

  listPaginated<T>(
    endpoint: string,
    params?: Record<string, string>
  ): Observable<PaginatedResponse<T>> {
    const url = this.config.getApiUrl(endpoint); // ✅ MÉTODO SIMPLES

    console.log('<i class="fas fa-paper-plane"></i> LIST PAGINATED URL:', url);

    return this.http.get<PaginatedResponse<T>>(url, {
      headers: this.getHeaders(),
      params
    }).pipe(
      catchError(err => this.handleError(err, 'listagem paginada'))
    );
  }

  getById<T>(endpoint: string, id: number | string): Observable<T> {
    const url = `${this.config.getApiUrl(endpoint)}/${id}`; // ✅ MÉTODO SIMPLES

    console.log('<i class="fas fa-paper-plane"></i> GET BY ID URL:', url);

    return this.http.get<T>(url, { headers: this.getHeaders() })
      .pipe(catchError(err => this.handleError(err, 'busca')));
  }

  delete(endpoint: string, id: number | string): Observable<void> {
    const url = `${this.config.getApiUrl(endpoint)}/${id}`; // ✅ MÉTODO SIMPLES

    console.log('<i class="fas fa-paper-plane"></i> DELETE URL:', url);

    return this.http.delete<void>(url, { headers: this.getHeaders() })
      .pipe(
        tap(() => this.toastr.success('Removido com sucesso')),
        catchError(err => this.handleError(err, 'remoção'))
      );
  }

  uploadFile(file: File, endpoint: string, fieldName: string): Observable<{ url: string }> {
    const url = this.config.getApiUrl(endpoint); // ✅ MÉTODO SIMPLES

    console.log('<i class="fas fa-paper-plane"></i> UPLOAD URL:', url);

    const formData = new FormData();
    formData.append(fieldName, file, file.name);
    return this.http.post<{ url: string }>(url, formData, { headers: this.getHeaders() })
      .pipe(
        tap(() => this.toastr.success('Arquivo enviado com sucesso!')),
        catchError(err => this.handleError(err, 'upload'))
      );
  }

  private toFormData<T extends Record<string, unknown>>(obj: T, isUpdate = false): FormData {
    const formData = new FormData();
    Object.entries(obj).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        return;
      }

      if (value instanceof File) {
        formData.append(key, value, value.name);
      } else {
        formData.append(key, String(value));
      }
    });

    if (isUpdate) formData.append('_method', 'PUT');
    return formData;
  }

  private handleError(error: unknown, operation: string): Observable<never> {
    console.error(`❌ Erro durante ${operation}:`, error);
    let message = `Erro desconhecido durante ${operation}`;

    if (error && typeof error === 'object' && 'message' in error) {
      const httpError = error as { message: string };
      message = httpError.message;
    }

    this.toastr.error(message);
    return throwError(() => error);
  }
}
