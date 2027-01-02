// A small sprite batcher on WebGL. Every corner has its own colour, its own share of haze and its own distance (so that a wall
// seen from above keeps its storeys straight). Colours are premultiplied: additive light and ordinary paint share one batch.
const VS = `attribute vec3 p;attribute vec2 t;attribute vec4 c;attribute vec4 f;uniform vec2 s;varying vec2 u;varying vec4 k;varying vec4 h;
void main(){u=t;k=c;h=f;gl_Position=vec4((p.x*s.x-1.)*p.z,(1.-p.y*s.y)*p.z,0.,p.z);}`;
const FS = `precision mediump float;varying vec2 u;varying vec4 k;varying vec4 h;uniform sampler2D m;
void main(){vec4 q=texture2D(m,u);q=vec4(q.rgb*k.rgb,q.a*k.a);gl_FragColor=vec4(mix(q.rgb,h.rgb*q.a,h.a),q.a);}`;
const MAX = 3000, STRIDE = 28;

export function screen(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const buf = new ArrayBuffer(MAX * 4 * STRIDE), F = new Float32Array(buf), B = new Uint8Array(buf);
  let n = 0, tex = null, W = 1, H = 1, prog, lost = false; const pages = [];
  function setup() {
    prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
    const ix = new Uint16Array(MAX * 6); for (let i = 0; i < MAX; i++) ix.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    for (const [name, size, type, norm, at] of [['p', 3, gl.FLOAT, false, 0], ['t', 2, gl.FLOAT, false, 12], ['c', 4, gl.UNSIGNED_BYTE, true, 20], ['f', 4, gl.UNSIGNED_BYTE, true, 24]]) { const a = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, size, type, norm, STRIDE, at); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const p of pages) upload(p);
  }
  function upload(p) {
    p.id = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, p.id); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.src);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, p.mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    if (p.mips) { gl.generateMipmap(gl.TEXTURE_2D); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { lost = false; setup(); });
  setup();
  const flush = () => { if (n && tex && !lost) { gl.bindTexture(gl.TEXTURE_2D, tex.id); gl.bufferSubData(gl.ARRAY_BUFFER, 0, n === MAX ? B : B.subarray(0, n * 4 * STRIDE)); gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0); } n = 0; };
  const use = p => { if (p !== tex) { flush(); tex = p; } if (n === MAX) flush(); };
  const byte = v => v <= 0 ? 0 : v >= 1 ? 255 : v * 255 | 0;
  let j = 0;
  function corner(x, y, w, u, v, r, g, b, a, a2, fr, fg, fb, fa) {
    const i = j * 7, k = j * 28 + 20; F[i] = x; F[i + 1] = y; F[i + 2] = w; F[i + 3] = u; F[i + 4] = v;
    B[k] = byte(r * a); B[k + 1] = byte(g * a); B[k + 2] = byte(b * a); B[k + 3] = byte(a2); B[k + 4] = byte(fr); B[k + 5] = byte(fg); B[k + 6] = byte(fb); B[k + 7] = byte(fa); j++;
  }
  return {
    gl, size(w, h) { W = w; H = h; },
    page(src, mips = false) { const p = { src, mips, w: src.width, h: src.height }; pages.push(p); upload(p); return p; },
    begin(r, g, b) { gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(r, g, b, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(prog); gl.uniform2f(gl.getUniformLocation(prog, 's'), 2 / W, 2 / H); n = 0; tex = null; },
    flush,
    // cell: { p: page, x, y, w, h }. o: r g b a, add (0 paint, 1 light), fog [r, g, b, share].
    sprite(cell, x, y, w, h, rot = 0, col = WHITE, a = 1, add = 0, fog = NONE) {
      if (a <= 0.004) return; const R = Math.hypot(w, h) / 2; if (x + R < 0 || x - R > W || y + R < 0 || y - R > H) return;
      use(cell.p); j = n * 4; const c = Math.cos(rot), s = Math.sin(rot), ax = c * w / 2, ay = s * w / 2, bx = -s * h / 2, by = c * h / 2, pw = cell.p.w, ph = cell.p.h, u0 = cell.x / pw, v0 = cell.y / ph, u1 = (cell.x + cell.w) / pw, v1 = (cell.y + cell.h) / ph, [r, g, b] = col, a2 = a * (1 - add), [fr, fg, fb, fa] = fog;
      corner(x - ax - bx, y - ay - by, 1, u0, v0, r, g, b, a, a2, fr, fg, fb, fa); corner(x + ax - bx, y + ay - by, 1, u1, v0, r, g, b, a, a2, fr, fg, fb, fa); corner(x + ax + bx, y + ay + by, 1, u1, v1, r, g, b, a, a2, fr, fg, fb, fa); corner(x - ax + bx, y - ay + by, 1, u0, v1, r, g, b, a, a2, fr, fg, fb, fa); n++;
    },
    // Four corners [x, y, w, fogShare], clockwise from the texture's top left. cut: [u0, v0, u1, v1] as shares of the cell.
    face(cell, A, B1, C, D, col, a = 1, fog = NONE, cut = FULL, add = 0) {
      use(cell.p); j = n * 4; const pw = cell.p.w, ph = cell.p.h, u0 = (cell.x + cell.w * cut[0]) / pw, v0 = (cell.y + cell.h * cut[1]) / ph, u1 = (cell.x + cell.w * cut[2]) / pw, v1 = (cell.y + cell.h * cut[3]) / ph, [r, g, b] = col, a2 = a * (1 - add), [fr, fg, fb] = fog;
      corner(A[0], A[1], A[2], u0, v0, r, g, b, a, a2, fr, fg, fb, A[3]); corner(B1[0], B1[1], B1[2], u1, v0, r, g, b, a, a2, fr, fg, fb, B1[3]); corner(C[0], C[1], C[2], u1, v1, r, g, b, a, a2, fr, fg, fb, C[3]); corner(D[0], D[1], D[2], u0, v1, r, g, b, a, a2, fr, fg, fb, D[3]); n++;
    }
  };
}
export const WHITE = [1, 1, 1], NONE = [0, 0, 0, 0], FULL = [0, 0, 1, 1];
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export const blend = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
