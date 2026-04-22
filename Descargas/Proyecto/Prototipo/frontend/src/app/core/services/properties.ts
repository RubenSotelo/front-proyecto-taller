import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PropertiesService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/propiedades`;

  crearPropiedad(datosPropiedad: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, datosPropiedad);
  }

  obtenerPropiedadPorId(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }
}