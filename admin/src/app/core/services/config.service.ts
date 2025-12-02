// src/app/core/services/config.service.ts
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private baseUrl = 'http://localhost:8000/api/v1';

  getApiUrl(endpoint: string): string {
    const url = `${this.baseUrl}/${endpoint}`;
    console.log('🔧 ConfigService: URL gerada:', url);
    return url;
  }

  getUsersUrl(): string {
    return `${this.baseUrl}/users`;
  }

  getUserProfileUrl(): string {
    return `${this.baseUrl}/profile`;
  }

  getLoginUrl(): string {
    return `${this.baseUrl}/login`;
  }

  setBaseUrl(newUrl: string): void {
    this.baseUrl = newUrl;
    console.log('🔧 Base URL atualizada para:', newUrl);
  }
}