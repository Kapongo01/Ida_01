// test-interceptor.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class TestInterceptorService {
  private http = inject(HttpClient);

  private apiUrl = 'http://127.0.0.1:8000/api/v1';



  testProtectedEndpoint() {
    console.log('🧪 Testando endpoint protegido...');
    return this.http.get(`${this.apiUrl}/user`); // Ajuste para um endpoint real da sua API
  }

  testPublicEndpoint() {
    console.log('🧪 Testando endpoint público...');
    return this.http.get(`${this.apiUrl}/public`); // Ajuste para um endpoint público real
  }
}
