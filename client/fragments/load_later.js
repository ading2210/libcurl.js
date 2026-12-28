/* REPLACE
\(async function\(\)\{function receiveInstance
*/
async function createWasm(){function receiveInstance

/* REPLACE
\}\)\(\)\.then\(\(\) ?=?> ?run\(\)\);
*/
} createWasm().then(() => run());

/* REPLACE
createWasm\(\)\.then\(\(\) ?=?> ?run\(\)\);
*/
var wasm_started = false;
function start_wasm() {
  if (wasm_started) return;
  wasm_started = true;
  createWasm().then(() => run());
}
var _embedded_wasm = findWasmBinary();
if (typeof _embedded_wasm !== "string") {
  wasmBinaryFile = _embedded_wasm;
  start_wasm();
}
