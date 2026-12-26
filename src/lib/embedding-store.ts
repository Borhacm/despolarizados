/**
 * Copia local de embeddings entre ejecuciones de la ingesta. Cada vector ocupa ~5 KB al
 * descargarlo de Supabase y se releían miles en cada pasada. Es opcional: sin ella (rutas de
 * Vercel, caché perdida) todo se lee de la base de datos como siempre.
 */
export type HistoriaVectors = { embedding: number[] | null; seed: number[] | null };

export interface EmbeddingStore {
  /** El embedding de un artículo no cambia una vez guardado. */
  getArticulo(id: string): number[] | null;
  setArticulo(id: string, embedding: number[]): void;
  /**
   * El de una historia sí cambia: solo vale si `updatedAt` coincide con el de la base de
   * datos. Por eso toda escritura de `historias.embedding` debe actualizar `updated_at`.
   */
  getHistoria(id: string, updatedAt: string): HistoriaVectors | null;
  setHistoria(id: string, updatedAt: string, vectors: HistoriaVectors): void;
}
