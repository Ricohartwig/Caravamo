import { createClient } from "@supabase/supabase-js";
import { embedText, embeddingLiteral } from "../src/lib/ai/embedding";

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error("NEXT_PUBLIC_SUPABASE_URL und SUPABASE_SERVICE_ROLE_KEY werden gebraucht.");
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data, error } = await supabase
    .from("vehicles")
    .select("id, title, description, make, model, category, status")
    .in("status", ["active", "sold"]);

  if (error) {
    console.error(error.message);
    process.exit(1);
  }

  let updated = 0;
  for (const vehicle of data ?? []) {
    const vector = embedText(
      [vehicle.title, vehicle.description, vehicle.make, vehicle.model, vehicle.category]
        .filter(Boolean)
        .join(" "),
    );
    const { error: updateError } = await supabase
      .from("vehicles")
      .update({ embedding: embeddingLiteral(vector) })
      .eq("id", vehicle.id);
    if (updateError) {
      console.error(vehicle.id, updateError.message);
      process.exit(1);
    }
    updated += 1;
  }

  console.log(`Embeddings aktualisiert: ${updated}`);
}

void main();
