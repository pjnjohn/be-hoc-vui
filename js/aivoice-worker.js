/* GIỌNG AI – luồng riêng (Web Worker): tải, nạp mô hình Piper và tạo tiếng nói đều ở đây → màn hình không bao giờ bị đứng.
   Mọi file (thư viện onnxruntime, espeak, mô hình giọng) lưu trong Cache API 'be-hoc-vui-ai' → lần sau chạy offline.
   onnxruntime 1.18 bản wasm-core: CHỈ lõi 1 luồng – bản đa luồng xin trước vùng nhớ rất lớn, Safari iPhone báo "Out of memory". */
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/';
const ORT_JS = ORT + 'esm/ort.wasm-core.min.js', ORT_WASM = ORT + 'ort-wasm-simd.wasm';
const PH = 'https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize';
const PH_JS = 'https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.5/dist/piper-o91UDS6e.js';
const HF = 'https://huggingface.co/diffusionstudio/piper-voices/resolve/main/';
const PATHS = { 'vi_VN-vais1000-medium':'vi/vi_VN/vais1000/medium/vi_VN-vais1000-medium.onnx', 'vi_VN-vivos-x_low':'vi/vi_VN/vivos/x_low/vi_VN-vivos-x_low.onnx',
  'en_US-kristin-medium':'en/en_US/kristin/medium/en_US-kristin-medium.onnx',
  'en_GB-cori-medium':'en/en_GB/cori/medium/en_GB-cori-medium.onnx' };   // bản 186: giọng Anh-Anh (Cori Samuel đọc LibriVox – thu âm công cộng)   // bản 180: giọng tiếng Anh (dữ liệu LibriVox – công cộng), chạy ở luồng riêng thứ hai
const CACHE = 'be-hoc-vui-ai';
let ort = null, createPh = null, sess = null, step = '';
const files = v => [ORT_JS, ORT_WASM, PH_JS, PH + '.wasm', PH + '.data', HF + PATHS[v] + '.json', HF + PATHS[v]];

async function cachedFetch(url, onProg, done = 0, total = 0){
  const c = await caches.open(CACHE); const hit = await c.match(url); if (hit) return hit;
  const r = await fetch(url); if (!r.ok) throw new Error(r.status + ' ' + url.split('/').pop());
  const len = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const {done: end, value} = await rd.read(); if (end) break; parts.push(value); got += value.length; onProg && onProg({loaded: done + got, total}); }
  const blob = new Blob(parts), h = {'x-size': String(blob.size)}; await c.put(url, new Response(blob, {headers: h})); return new Response(blob, {headers: h});
}
const blobUrl = async (u, type) => URL.createObjectURL(new Blob([await (await cachedFetch(u)).arrayBuffer()], {type}));
async function lib(){
  if (ort) return;
  step = 'nạp thư viện';
  const m = await import(await blobUrl(ORT_JS, 'text/javascript')); ort = m.default || m;
  ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmPaths = {'ort-wasm-simd.wasm': await blobUrl(ORT_WASM, 'application/wasm')};
  createPh = (await import(await blobUrl(PH_JS, 'text/javascript'))).createPiperPhonemize;
}
const SIZES = {'vi_VN-vais1000-medium': 63.2e6, 'vi_VN-vivos-x_low': 27.8e6, 'en_US-kristin-medium': 63.5e6, 'en_GB-cori-medium': 63.5e6};   // ước lượng để hiện % (mô hình + thư viện ~ 20 MB)
async function download(v, onProg){
  step = 'tải giọng'; const total = SIZES[v] + 20e6; let done = 0;
  for (const u of files(v)) { const r = await cachedFetch(u, onProg, done, total); done += +r.headers.get('x-size') || 0; onProg({loaded: done, total}); }
}
async function session(v){
  if (sess && sess.v === v) return sess;
  if (sess) { try { sess.s.release && sess.s.release(); } catch (e) {} sess = null; }   // bản 186: chỉ giữ trong bộ nhớ giọng đang dùng (đổi Mỹ ↔ Anh thì nhả giọng cũ)
  await lib(); await download(v, () => {});
  step = 'đọc file giọng'; const cfg = await (await cachedFetch(HF + PATHS[v] + '.json')).json();
  let model = new Uint8Array(await (await cachedFetch(HF + PATHS[v])).arrayBuffer());
  step = 'nạp mô hình vào bộ nhớ'; const s = await ort.InferenceSession.create(model, {executionProviders: ['wasm']}); model = null;
  return (sess = {v, s, cfg});
}
let phUrls = null;
async function phonemize(text, voice){
  if (!phUrls) phUrls = {wasm: await blobUrl(PH + '.wasm', 'application/wasm'), data: await blobUrl(PH + '.data', 'application/octet-stream')};
  return new Promise((ok, no) => { createPh({ print: d => ok(JSON.parse(d)), printErr: m => no(new Error(m)),
      locateFile: u => u.endsWith('.wasm') ? phUrls.wasm : u.endsWith('.data') ? phUrls.data : u })
    .then(m => m.callMain(['-l', voice, '--input', JSON.stringify([{text}]), '--espeak_data', '/espeak-ng-data'])).catch(no); });
}
async function predict(text, v, sc){
  const {s, cfg} = await session(v);
  step = 'đổi chữ ra âm'; const ph = await phonemize(text, cfg.espeak.voice), inf = cfg.inference;
  const M = cfg.phoneme_id_map, ids = [...M['^']];   // mã âm theo bảng của chính giọng đó: ^ + (âm, _)… + $
  for (const p of [...(ph.phonemes || []).flat().join('')]) if (M[p]) ids.push(...M[p], ...M['_']);
  ids.push(...M['$']);
  const feeds = { input: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
    input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)])),
    scales: new ort.Tensor('float32', Float32Array.from(sc && sc.length===3 ? sc : typeof sc==='number' && sc>0.5 && sc<1.8 ? [inf.noise_scale, inf.length_scale*sc, inf.noise_w] : [inf.noise_scale, inf.length_scale, inf.noise_w])) };
  if (cfg.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([0n]));
  step = 'tạo tiếng nói'; const out = await s.run(feeds);
  return {pcm: out.output.data, rate: cfg.audio.sample_rate};
}
self.onmessage = async e => {
  const {id, op, args} = e.data;
  try {
    if (op === 'stored') { const c = await caches.open(CACHE), ks = new Set((await c.keys()).map(r => r.url)); postMessage({id, ok: files(args.v).every(u => ks.has(u))}); }
    else if (op === 'download') { await download(args.v, p => postMessage({id, prog: p})); postMessage({id, ok: true}); }
    else if (op === 'warm') { await predict('a', args.v); postMessage({id, ok: true}); }
    else if (op === 'predict') { const r = await predict(args.text, args.v, args.sc); postMessage({id, ok: r}, [r.pcm.buffer]); }
    else if (op === 'remove') { sess = null;   // bản 180: xoá đúng giọng được chọn; không còn giọng nào thì xoá luôn thư viện
      const c = await caches.open(CACHE); if (args && args.v && PATHS[args.v]) for (const u of [HF + PATHS[args.v], HF + PATHS[args.v] + '.json']) await c.delete(u);
      const ks = new Set((await c.keys()).map(r => r.url)); if (!args || !args.v || !Object.keys(PATHS).some(v => ks.has(HF + PATHS[v]))) await caches.delete(CACHE);
      postMessage({id, ok: true}); }
  } catch (err) { postMessage({id, err: `[${step}] ${(err && (err.name + ': ' + err.message)) || err}`}); }
};
