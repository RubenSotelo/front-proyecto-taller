import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PropertiesService } from '../../../core/services/properties';

@Component({
  selector: 'app-property-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './property-detail.html'
})
export class PropertyDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private propertiesService = inject(PropertiesService);

  propiedad: any = null;
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    // Extraemos el ID dinámico de la URL (ej. /properties/5)
    const id = this.route.snapshot.paramMap.get('id');
    
    if (id) {
      this.cargarPropiedad(id);
    } else {
      this.isLoading = false;
      this.errorMessage = 'ID de propiedad no válido.';
    }
  }

  cargarPropiedad(id: string) {
    this.isLoading = true;
    this.errorMessage = '';

    this.propertiesService.obtenerPropiedadPorId(id).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        // A prueba de balas: buscamos la propiedad en la respuesta de tu backend
        this.propiedad = res.datos || res.data || res.propiedad || res;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = 'Error al cargar los detalles de la propiedad. Puede que no exista.';
        console.error(err);
      }
    });
  }

  formatearPrecio(monto: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(monto);
  }

  // Función para extraer los objetos de IA de donde vengan en tu BD
  getObjetosIA(): any[] {
    if (!this.propiedad) return [];
    // Busca en diferentes lugares posibles según cómo lo guarde tu BD
    return this.propiedad.perfilVisual?.objetosDetectados || this.propiedad.objetosDetectadosIA || [];
  }
}