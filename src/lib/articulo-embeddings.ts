import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmbeddingStore } from "@/lib/embedding-store";
import { parseVector } from "@/lib/vector";

/** Embeddings por id de artículo: primero la copia local y de la base de datos solo los que falten. */
export async function loadArticuloEmbeddings(
  supabase: SupabaseClient,
  ids: string[],
  store: EmbeddingStore,
): Promise<Map<string, number[]>> {
  const out = new Map<string, number[]>();
  const missing: string[] = [];
  for (const id of ids) {
    const emb = store.getArticulo(id);
    if (emb) out.set(id, emb);
    else missing.push(id);
  }
  for (let i = 0; i < missing.length; i += 100) {
    const { data, error } = await supabase
      .from("articulos")
      .select("id, embedding")
      .in("id", missing.slice(i, i + 100))
      .not("embedding", "is", null);
    if (error) throw error;
    for (const r of data ?? []) {
      const emb = parseVector(r.embedding);
      if (!emb) continue;
      store.setArticulo(r.id as string, emb);
      out.set(r.id as string, emb);
    }
  }
  return out;
}
