const Module = require("module");
const orig = Module._resolveFilename;
const target = require("path").join(process.env.SEEDGEN_DIR, "shim.cjs");
Module._resolveFilename = function (req, ...rest) {
  if (req === "@supabase/supabase-js") return target;
  return orig.call(this, req, ...rest);
};
