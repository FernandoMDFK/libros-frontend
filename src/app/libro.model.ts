export interface Libro {
  id?: number;
  titulo: string;
  autor: string;
  editorial: string;
  anioPublicacion?: number;
  categoria?: string;
  disponible?: boolean;
  createdAt?: string;
  updatedAt?: string;
}