import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AnalisisService } from '../../../core/services/analisis';
import { PropertiesService } from '../../../core/services/properties';

@Component({
  selector: 'app-property-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './property-create.html'
})
export class PropertyCreate {
  private fb = inject(FormBuilder);
  private analisisService = inject(AnalisisService);
  private propertiesService = inject(PropertiesService);
  private router = inject(Router);

  // Estados de la interfaz
  isAnalyzing = false;
  isSaving = false;
  analysisResult: any = null;
  errorMessage = '';
  imagePreview: string | null = null;
  selectedFile: File | null = null;

  // Formulario Reactivo
  propertyForm: FormGroup = this.fb.group({
    titulo: ['', Validators.required],
    descripcion: ['', Validators.required],
    tipoOperacion: ['venta', Validators.required],
    tipoPropiedad: ['casa', Validators.required],
    precio: ['', [Validators.required, Validators.min(0)]],
    moneda: ['MXN', Validators.required],
    calle: ['', Validators.required],
    ciudad: ['', Validators.required],
    estado: ['', Validators.required],
    codigoPostal: ['', Validators.required],
    habitaciones: [1, [Validators.required, Validators.min(0)]],
    numBanos: [1, [Validators.required, Validators.min(0)]],
    areaConstruidaM2: [0, Validators.required]
  });

  // Manejo de la imagen
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => this.imagePreview = e.target.result;
      reader.readAsDataURL(file);
      
      this.analizarConIA(file);
    }
  }

  // Llamada al Microservicio de IA
  analizarConIA(file: File) {
    this.isAnalyzing = true;
    this.errorMessage = '';
    this.analysisResult = null;

    this.analisisService.analizarImagen(file).subscribe({
      next: (res: any) => {
        this.isAnalyzing = false;
        // Leemos la estructura como venga del backend
        const datosReales = res.datos || res.data || res;
        this.analysisResult = datosReales;
      },
      error: (err) => {
        this.isAnalyzing = false;
        this.errorMessage = 'La Inteligencia Artificial falló al analizar la imagen. Puedes continuar manualmente.';
        console.error(err);
      }
    });
  }

  // Guardar en la Base de Datos
  onSubmit() {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';

    // Estructuramos los datos exactamente como los pide tu Backend de Node.js
    const formValues = this.propertyForm.value;
    const nuevaPropiedad = {
      titulo: formValues.titulo,
      descripcion: formValues.descripcion,
      tipoOperacion: formValues.tipoOperacion,
      tipoPropiedad: formValues.tipoPropiedad,
      habitaciones: formValues.habitaciones,
      numBanos: formValues.numBanos,
      areaConstruidaM2: formValues.areaConstruidaM2,
      precio: {
        monto: formValues.precio,
        moneda: formValues.moneda
      },
      ubicacion: {
        calle: formValues.calle,
        ciudad: formValues.ciudad,
        estado: formValues.estado,
        codigoPostal: formValues.codigoPostal,
        pais: 'México'
      },
      // Si la IA detectó objetos, los enviamos. Si no, mandamos un array vacío.
      objetosDetectadosIA: this.analysisResult?.objetosDetectados || []
    };

    this.propertiesService.crearPropiedad(nuevaPropiedad).subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/']); // Regresamos al catálogo
      },
      error: (err) => {
        this.isSaving = false;
        this.errorMessage = err.error?.mensaje || 'Error al guardar la propiedad.';
      }
    });
  }
}