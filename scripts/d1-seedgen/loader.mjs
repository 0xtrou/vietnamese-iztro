import { register } from "node:module";
register("data:text/javascript," + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  if (spec === "@supabase/supabase-js") return { url: ${JSON.stringify("file://" + process.env.SEEDGEN_DIR + "/shim.mjs")}, shortCircuit: true };
  return next(spec, ctx);
}`));
