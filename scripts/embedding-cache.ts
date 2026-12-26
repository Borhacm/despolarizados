import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { EmbeddingStore } from "../src/lib/embedding-store";

/**
 * `EmbeddingStore` en un fichero, que GitHub Actions conserva entre ejecuciones. Se puede
 * borrar sin miedo. Al cambiar de modelo de embeddings, cambiar la versión del nombre aquí
 * y en `.github/workflows/ingesta.yml`.
 */
const FILE = resolve(process.cwd(), ".cache/embeddings/v1.json");
/** Días sin usarse tras los que se descarta un vector. */
const MAX_IDLE_DAYS = 7;

/** Vector en float32 (la misma precisión que guarda pgvector) y último día de uso. */
type ArticuloEntry = [vec: string, day: number];
type HistoriaEntry = [updatedMs: number, embedding: string | null, seed: string | null, day: number];
type CacheFile = { articulos: Record<string, ArticuloEntry>; historias: Record<string, HistoriaEntry> };

const encode = (v: number[]) => Buffer.from(Float32Array.from(v).buffer).toString("base64");
const decode = (s: string) => Array.from(new Float32Array(new Uint8Array(Buffer.from(s, "base64")).buffer));

export function openEmbeddingCache(): EmbeddingStore & { save(): void } {
  const today = Math.floor(Date.now() / 86400000);
  let articulos = new Map<string, ArticuloEntry>();
  let historias = new Map<string, HistoriaEntry>();
  try {
    const file = JSON.parse(readFileSync(FILE, "utf8")) as CacheFile;
    articulos = new Map(Object.entries(file.articulos));
    historias = new Map(Object.entries(file.historias));
  } catch {
    // Primera ejecución o fichero dañado: se empieza de cero.
  }

  return {
    getArticulo(id) {
      const e = articulos.get(id);
      if (!e) return null;
      e[1] = today;
      return decode(e[0]);
    },
    setArticulo(id, embedding) {
      articulos.set(id, [encode(embedding), today]);
    },
    getHistoria(id, updatedAt) {
      const e = historias.get(id);
      if (!e || e[0] !== new Date(updatedAt).getTime()) return null;
      e[3] = today;
      return { embedding: e[1] ? decode(e[1]) : null, seed: e[2] ? decode(e[2]) : null };
    },
    setHistoria(id, updatedAt, { embedding, seed }) {
      historias.set(id, [
        new Date(updatedAt).getTime(),
        embedding ? encode(embedding) : null,
        seed ? encode(seed) : null,
        today,
      ]);
    },
    save() {
      const fresh = today - MAX_IDLE_DAYS;
      const file: CacheFile = {
        articulos: Object.fromEntries([...articulos].filter(([, e]) => e[1] >= fresh)),
        historias: Object.fromEntries([...historias].filter(([, e]) => e[3] >= fresh)),
      };
      mkdirSync(dirname(FILE), { recursive: true });
      writeFileSync(`${FILE}.tmp`, JSON.stringify(file));
      renameSync(`${FILE}.tmp`, FILE);
    },
  };
}
