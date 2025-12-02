import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private http = inject(HttpClient);

  private base = 'https://localhost:8080/admin';



getUsers(): Observable<User[]> {
  return this.http.get<User[]>(`${this.base}/users`);
}

}

