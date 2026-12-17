import { subscribeTheme } from "@/lib/theme"

// A WebGL2 shader that draws a grid of characters whose density follows a
// moving field. Colors come from CSS custom properties, so the field follows
// the page theme. It renders at about 30fps, pauses while off screen or in a
// hidden tab, and draws a single still frame when reduced motion is on.

export type AsciiFieldMode = "flow" | "drift"

export type AsciiFieldOptions = {
  mode: AsciiFieldMode
  /** Custom property holding the base character color. */
  inkVar: string
  /** Custom property holding the highlight color. */
  glowVar: string
  /** Cell size in CSS pixels: [width, height]. */
  cell?: [number, number]
}

const VERTEX = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uCell; uniform float uTime; uniform vec2 uPointer;
uniform sampler2D uAtlas; uniform float uCount; uniform vec3 uInk; uniform vec3 uGlow; uniform int uMode;
out vec4 o;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
float field(vec2 uv, float aspect){
  vec2 p = vec2(uv.x * aspect, uv.y); float t = uTime;
  if (uMode == 0) { // flow: a stream moving left to right
    float lane = exp(-pow((uv.y - .5 - .1 * sin(uv.x * 3. + t * .35)) / .3, 2.));
    float pulse = .5 + .5 * sin(uv.x * 16. - t * 2.4 + fbm(p * 3. + t * .2) * 4.);
    float ends = smoothstep(.0, .18, uv.x) * smoothstep(.0, .18, 1. - uv.x);
    return min(1., 1.3 * lane * (.3 + .7 * pulse) * (.55 + .45 * fbm(p * 2. - vec2(t * .35, 0.))) * ends);
  }
  // drift: slow clouds
  return smoothstep(.3, .72, fbm(p * 1.7 + vec2(t * .05, -t * .035)));
}
void main(){
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 cell = floor(frag / uCell), local = fract(frag / uCell);
  vec2 center = (cell + .5) * uCell, uv = center / uRes;
  float v = field(uv, uRes.x / uRes.y);
  vec2 pd = (center - uPointer) / uRes.y;
  float hover = exp(-dot(pd, pd) * 45.);
  v = clamp(v * .9 + hover * .5 * (.4 + v), 0., 1.);
  float idx = floor(clamp(v + (hash(cell) - .5) * .14, 0., .999) * uCount);
  float g = texture(uAtlas, vec2((idx + local.x) / uCount, local.y)).a;
  float alpha = g * smoothstep(.05, .22, v) * (.35 + .65 * v);
  vec3 col = mix(uInk, uGlow, clamp(smoothstep(.45, .95, v) + hover * .6, 0., 1.));
  o = vec4(col * alpha, alpha);
}`

const CHARS = " .·:-=+*x#%@"
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
const FRAME_MS = 33

let probe: CanvasRenderingContext2D | null = null

/** Resolves any CSS color (including oklch) to linear 0–1 RGB by painting one pixel. */
function resolveColor(element: Element, property: string): [number, number, number] {
  const value = getComputedStyle(element).getPropertyValue(property).trim()
  probe ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true })
  if (!probe || !value) return [0.5, 0.5, 0.5]
  probe.clearRect(0, 0, 1, 1)
  probe.fillStyle = "black"
  probe.fillStyle = value
  probe.fillRect(0, 0, 1, 1)
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data
  return [r / 255, g / 255, b / 255]
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

/** Starts the field on a canvas and returns a cleanup function. */
export function mountAsciiField(canvas: HTMLCanvasElement, options: AsciiFieldOptions): () => void {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true })
  if (!gl) return () => {}

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return () => {}
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return () => {}
  }
  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, "p")
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const uniform = (name: string) => gl.getUniformLocation(program, name)
  const [cellWidth, cellHeight] = options.cell ?? [8, 14]
  gl.uniform1i(uniform("uMode"), options.mode === "flow" ? 0 : 1)
  gl.uniform1f(uniform("uCount"), CHARS.length)

  const texture = gl.createTexture()
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
  let pointer: [number, number] = [-1e5, -1e5]
  let dpr = 1
  let raf = 0
  let last = 0
  let time = 8
  let visible = false

  function draw() {
    gl!.uniform1f(uniform("uTime"), time)
    gl!.uniform2f(uniform("uPointer"), pointer[0], pointer[1])
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
  }

  function recolor() {
    gl!.uniform3fv(uniform("uInk"), resolveColor(canvas, options.inkVar))
    gl!.uniform3fv(uniform("uGlow"), resolveColor(canvas, options.glowVar))
    if (!raf) draw()
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    canvas.width = width
    canvas.height = height
    gl!.viewport(0, 0, width, height)

    // Glyph atlas: one row of characters, white on transparent; the shader reads alpha.
    const atlasCellWidth = Math.round(cellWidth * dpr)
    const atlasCellHeight = Math.round(cellHeight * dpr)
    const atlas = document.createElement("canvas")
    atlas.width = atlasCellWidth * CHARS.length
    atlas.height = atlasCellHeight
    const context = atlas.getContext("2d")
    if (!context) return
    context.fillStyle = "white"
    context.textAlign = "center"
    context.textBaseline = "middle"
    context.font = `500 ${Math.round(atlasCellHeight * 0.74)}px ${MONO}`
    ;[...CHARS].forEach((char, i) => context.fillText(char, i * atlasCellWidth + atlasCellWidth / 2, atlasCellHeight / 2))

    gl!.bindTexture(gl!.TEXTURE_2D, texture)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, atlas)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.NEAREST)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.NEAREST)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE)
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE)
    gl!.uniform2f(uniform("uRes"), width, height)
    gl!.uniform2f(uniform("uCell"), atlasCellWidth, atlasCellHeight)
    draw()
  }

  const running = () => visible && !document.hidden && !reduceMotion.matches

  function frame(now: number) {
    raf = 0
    if (!running()) return
    if (now - last >= FRAME_MS) {
      time += Math.min((now - last) / 1000, 0.1)
      last = now
      draw()
    }
    raf = requestAnimationFrame(frame)
  }

  function sync() {
    if (running() && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    } else if (!running()) {
      draw()
    }
  }

  const host = canvas.parentElement ?? canvas
  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse" || reduceMotion.matches) return
    const rect = canvas.getBoundingClientRect()
    pointer = [(event.clientX - rect.left) * dpr, (event.clientY - rect.top) * dpr]
    if (!raf) draw()
  }
  function onPointerLeave() {
    pointer = [-1e5, -1e5]
    if (!raf) draw()
  }

  recolor()
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  intersectionObserver.observe(canvas)
  document.addEventListener("visibilitychange", sync)
  reduceMotion.addEventListener("change", sync)
  host.addEventListener("pointermove", onPointerMove, { passive: true })
  host.addEventListener("pointerleave", onPointerLeave)
  const unsubscribeTheme = subscribeTheme(recolor)

  return () => {
    cancelAnimationFrame(raf)
    raf = 0
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    document.removeEventListener("visibilitychange", sync)
    reduceMotion.removeEventListener("change", sync)
    host.removeEventListener("pointermove", onPointerMove)
    host.removeEventListener("pointerleave", onPointerLeave)
    unsubscribeTheme()
    gl.deleteTexture(texture)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}
