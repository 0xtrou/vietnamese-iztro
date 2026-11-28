let mod;
const p = import(require("path").join(process.env.SEEDGEN_DIR, "shim.mjs"));
module.exports = {
  createClient: (...a) => {
    // sync facade: lazily proxy to async-loaded module
    let client;
    const get = async () => (client ??= (await p).createClient(...a));
    return {
      from: (t) => {
        const ops = [];
        const proxy = new Proxy({}, {
          get(_, k) {
            if (k === "then") return (res, rej) => get().then((c) => ops.reduce((b, [m, args]) => b[m](...args), c.from(t))).then(res, rej);
            return (...args) => { ops.push([k, args]); return proxy; };
          },
        });
        return proxy;
      },
      rpc: async (...args) => (await get()).rpc(...args),
      auth: {},
    };
  },
};
