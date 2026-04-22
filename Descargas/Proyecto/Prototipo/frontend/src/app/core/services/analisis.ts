import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AnalisisService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/analisis`;

  analizarImagen(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('imagen', file);
    return this.http.post<any>(`${this.apiUrl}/analizar`, formData);
  }
}