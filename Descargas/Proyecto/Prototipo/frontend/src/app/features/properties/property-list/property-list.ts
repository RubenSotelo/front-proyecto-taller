import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SearchService } from '../../../core/services/search';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './property-list.html'
})
export class PropertyList implements OnInit {
  private searchService = inject(SearchService);

  propiedades: any[] = [];
  isLoading = true;
  errorMessage = '';

  // Paginación
  paginaActual = 1;
  totalPaginas = 1;
  totalResultados = 0;

  ngOnInit(): void {
    this.cargarPropiedades();
  }

  cargarPropiedades() {
    this.isLoading = true;
    this.errorMessage = '';

    // Llamamos al servicio de búsqueda
    this.searchService.buscarPropiedades({ pagina: this.paginaActual, limite: 9 }).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        
        // Estructura "a prueba de balas" para leer los datos de tu Backend
        const objetoDatos = res.datos || res.data || res;
        this.propiedades = objetoDatos.resultados || objetoDatos.propiedades || [];
        this.totalResultados = objetoDatos.total || this.propiedades.length;
        this.totalPaginas = objetoDatos.paginas || 1;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Error al cargar las propiedades. Verifica tu conexión.';
        console.error("Error exacto del backend:", err);
      }
    });
  }

  paginaAnterior() {
    if (this.paginaActual > 1) {
      this.paginaActual--;
      this.cargarPropiedades();
    }
  }

  paginaSiguiente() {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
      this.cargarPropiedades();
    }
  }

  formatearPrecio(monto: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(monto);
  }
}