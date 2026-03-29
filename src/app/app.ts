import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LibroService } from './libro.service';
import { Libro } from './libro.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  libros: Libro[] = [];
  modoEdicion = false;
  idEditando: number | null = null;
  libro: Libro = this.vacio();

  constructor(
    private libroService: LibroService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargar();
  }

  vacio(): Libro {
    return {
      titulo: '',
      autor: '',
      editorial: '',
      anioPublicacion: undefined,
      categoria: '',
      disponible: true
    };
  }

  cargar(): void {
    this.libroService.getLibros().subscribe({
      next: (data) => {
        this.libros = data.map(l => ({
          ...l,
          disponible: l.disponible == true || (l.disponible as any) == 1
        }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar:', err)
    });
  }

  guardar(): void {
    if (!this.libro.titulo || !this.libro.autor || !this.libro.editorial) {
      alert('Título, autor y editorial son obligatorios');
      return;
    }

    const datos: Libro = {
      titulo: this.libro.titulo,
      autor: this.libro.autor,
      editorial: this.libro.editorial,
      anioPublicacion: this.libro.anioPublicacion,
      categoria: this.libro.categoria,
      disponible: this.libro.disponible ?? true
    };

    if (this.modoEdicion && this.idEditando !== null) {
      this.libroService.actualizar(this.idEditando, datos).subscribe({
        next: () => {
          this.cargar();
          this.limpiar();
        },
        error: (err) => console.error('Error al actualizar:', err)
      });
    } else {
      this.libroService.crear(datos).subscribe({
        next: () => {
          this.cargar();
          this.limpiar();
        },
        error: (err) => console.error('Error al crear:', err)
      });
    }
  }

editar(lib: Libro): void {
  this.modoEdicion = false;
  this.libro = this.vacio();
  this.cdr.detectChanges();

  setTimeout(() => {
    this.modoEdicion = true;
    this.idEditando = lib.id!;
    this.libro = {
      titulo: lib.titulo ?? '',
      autor: lib.autor ?? '',
      editorial: lib.editorial ?? '',
      anioPublicacion: lib.anioPublicacion ? Number(lib.anioPublicacion) : undefined,
      categoria: lib.categoria ?? '',
      disponible: lib.disponible == true || (lib.disponible as any) == 1
    };
    this.cdr.detectChanges();
  }, 50);
}

  eliminar(id: number): void {
    if (confirm('¿Eliminar este libro?')) {
      this.libroService.eliminar(id).subscribe({
        next: () => {
          this.cargar();
        },
        error: (err) => console.error('Error al eliminar:', err)
      });
    }
  }

  limpiar(): void {
    this.modoEdicion = false;
    this.idEditando = null;
    this.libro = this.vacio();
    this.cdr.detectChanges();
  }
}