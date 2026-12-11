// Giả lập google.script.run để code giao diện cũ chạy được trên GitHub Pages.
// Dán URL deploy Apps Script (kết thúc bằng /exec) vào dòng dưới:
const API_URL = 'https://script.google.com/macros/s/AKfycbxp2CyrXMd3U3u9Qci4p3oNGe3SPOCcn36gjfZ-7g311vGWDz0cxQRmfhHG2AKr4Pz-cg/exec';

function makeRunner(ok, fail) {
  return new Proxy({}, {
    get(_, name) {
      if (name === 'withSuccessHandler') return f => makeRunner(f, fail);
      if (name === 'withFailureHandler') return f => makeRunner(ok, f);
      return (...args) => {
        fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },  // tránh preflight CORS
          body: JSON.stringify({ fn: name, args: args, token: localStorage.getItem('tk') || '' })
        })
        .then(r => r.json())
        .then(j => {
          if (j.error) throw new Error(j.error);
          if (ok) ok(j.result);
        })
        .catch(e => { if (fail) fail(e); else console.error(e); });
      };
    }
  });
}

window.google = { script: { get run() { return makeRunner(null, null); } } };
