// src/app/core/services/event.service.ts
import { Injectable } from '@angular/core';
import { Subject, Observable, filter } from 'rxjs';
import { User } from './user-store.service';

export interface AppEvent {
  type: string;
  payload?: User | unknown;
  entity?: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private eventSubject = new Subject<AppEvent>();
  public events$ = this.eventSubject.asObservable();

  static readonly USERS_UPDATED = 'USERS_UPDATED';
  static readonly USER_CREATED = 'USER_CREATED';
  static readonly USER_UPDATED = 'USER_UPDATED';
  static readonly USER_DELETED = 'USER_DELETED';
  static readonly CURRENT_USER_UPDATED = 'CURRENT_USER_UPDATED';
  static readonly DATA_REFRESH_NEEDED = 'DATA_REFRESH_NEEDED';

  emit(eventType: string, payload?: User | unknown, entity?: string): void {
    const event: AppEvent = {
      type: eventType,
      payload,
      entity,
      timestamp: new Date()
    };

    console.log('<i class="fas fa-bullseye"></i> EventService: Emitindo evento', event);
    this.eventSubject.next(event);
  }

  on(eventType: string): Observable<AppEvent> {
    return this.events$.pipe(
      filter(event => event.type === eventType)
    );
  }

  notifyUsersUpdated(): void {
    this.emit(EventService.USERS_UPDATED);
  }

  notifyUserCreated(user: User): void {
    this.emit(EventService.USER_CREATED, user);
  }

  notifyUserUpdated(user: User): void {
    this.emit(EventService.USER_UPDATED, user);
    this.emit(EventService.CURRENT_USER_UPDATED, user);
  }

  notifyCurrentUserUpdated(user: User): void {
    this.emit(EventService.CURRENT_USER_UPDATED, user);
  }
}
