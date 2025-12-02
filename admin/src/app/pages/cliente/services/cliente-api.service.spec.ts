import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ClienteApiService } from './cliente-api.service';

describe('ClienteApiService', () => {
  let service: ClienteApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule], // ← ADICIONAR
      providers: [ClienteApiService]
    });
    service = TestBed.inject(ClienteApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
