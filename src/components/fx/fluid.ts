/**
 * A small real-time fluid: Jos Stam's "stable fluids" on the GPU
 * (advection, curl and vorticity confinement, Jacobi pressure solve,
 * gradient subtraction), written directly against WebGL2.
 *
 * Dye is injected by pointer movement, scroll and clicks. The display pass
 * caps the added light so text drawn under it (the canvas is screen-blended
 * over the page) keeps WCAG AA contrast.
 */

const baseVertex = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const header = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
`

const shaders = {
  splat: `${header}
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`,
  advection: `${header}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = texture(uSource, coord);
  float decay = 1.0 + dissipation * dt;
  fragColor = result / decay;
}`,
  divergence: `${header}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  curl: `${header}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,
  vorticity: `${header}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * dt;
  velocity = clamp(velocity, -1000.0, 1000.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,
  pressure: `${header}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${header}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`,
  clear: `${header}
uniform sampler2D uTexture;
uniform float value;
void main () {
  fragColor = value * texture(uTexture, vUv);
}`,
  display: `${header}
uniform sampler2D uTexture;
uniform float uMaxLuminance;
uniform float uIntensity;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main () {
  vec3 dye = max(texture(uTexture, vUv).rgb, 0.0);
  vec3 c = (1.0 - exp(-dye * 1.6)) * uIntensity;      // soft shoulder, 0..uIntensity
  vec3 lin = pow(c, vec3(2.2));
  float lum = dot(lin, vec3(0.2126, 0.7152, 0.0722));
  lin *= min(1.0, uMaxLuminance / max(lum, 1e-6));
  c = pow(lin, vec3(1.0 / 2.2));
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;        // dither: no banding in the glow
  fragColor = vec4(max(c, 0.0), 1.0);
}`,
}

type ProgramName = keyof typeof shaders
type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> }
type FBO = { texture: WebGLTexture; fbo: WebGLFramebuffer; width: number; height: number; texelX: number; texelY: number; attach: (id: number) => number }
type DoubleFBO = { width: number; height: number; texelX: number; texelY: number; read: FBO; write: FBO; swap: () => void }

export type FluidOptions = { simResolution: number; dyeResolution: number; pressureIterations: number; curl: number; velocityDissipation: number; densityDissipation: number }

export class FluidSim {
  private gl: WebGL2RenderingContext
  private programs = {} as Record<ProgramName, Program>
  private velocity!: DoubleFBO
  private dye!: DoubleFBO
  private divergenceFbo!: FBO
  private curlFbo!: FBO
  private pressure!: DoubleFBO
  private quad: WebGLBuffer
  private vao: WebGLVertexArrayObject
  private format: { internal: number; type: number }
  readonly canvas: HTMLCanvasElement
  options: FluidOptions
  maxLuminance = 0.0075
  intensity = 0.42

  static create(canvas: HTMLCanvasElement, options: FluidOptions) {
    const gl = canvas.getContext('webgl2', { alpha: false, depth: false, stencil: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' })
    if (!gl) return null
    if (!gl.getExtension('EXT_color_buffer_float')) return null
    try {
      return new FluidSim(gl, canvas, options)
    } catch {
      return null
    }
  }

  private constructor(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement, options: FluidOptions) {
    this.gl = gl
    this.canvas = canvas
    this.options = options
    this.format = { internal: gl.RGBA16F, type: gl.HALF_FLOAT }

    const vs = this.compile(gl.VERTEX_SHADER, baseVertex)
    for (const name of Object.keys(shaders) as ProgramName[]) {
      const fs = this.compile(gl.FRAGMENT_SHADER, shaders[name])
      const program = gl.createProgram()
      gl.attachShader(program, vs)
      gl.attachShader(program, fs)
      gl.bindAttribLocation(program, 0, 'aPosition')
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link failed')
      const uniforms: Program['uniforms'] = {}
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i)
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name)
      }
      this.programs[name] = { program, uniforms }
    }

    this.vao = gl.createVertexArray()
    gl.bindVertexArray(this.vao)
    this.quad = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
    const ib = gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.enableVertexAttribArray(0)
    this.initFramebuffers()
  }

  private compile(type: number, source: string) {
    const gl = this.gl
    const s = gl.createShader(type)
    if (!s) throw new Error('shader')
    gl.shaderSource(s, source)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'compile failed')
    return s
  }

  private resolution(res: number) {
    const w = this.gl.drawingBufferWidth
    const h = this.gl.drawingBufferHeight
    const aspect = w > h ? w / h : h / w
    const min = Math.round(res)
    const max = Math.round(res * aspect)
    return w > h ? { width: max, height: min } : { width: min, height: max }
  }

  private createFBO(w: number, h: number, filter: number): FBO {
    const gl = this.gl
    gl.activeTexture(gl.TEXTURE0)
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, this.format.internal, w, h, 0, gl.RGBA, this.format.type, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('fbo incomplete')
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texelX: 1 / w,
      texelY: 1 / h,
      attach: (id: number) => {
        gl.activeTexture(gl.TEXTURE0 + id)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        return id
      },
    }
  }

  private createDouble(w: number, h: number, filter: number): DoubleFBO {
    let a = this.createFBO(w, h, filter)
    let b = this.createFBO(w, h, filter)
    return {
      width: w,
      height: h,
      texelX: 1 / w,
      texelY: 1 / h,
      get read() {
        return a
      },
      get write() {
        return b
      },
      swap() {
        const t = a
        a = b
        b = t
      },
    }
  }

  private initFramebuffers() {
    const gl = this.gl
    const sim = this.resolution(this.options.simResolution)
    const dye = this.resolution(this.options.dyeResolution)
    this.dye = this.createDouble(dye.width, dye.height, gl.LINEAR)
    this.velocity = this.createDouble(sim.width, sim.height, gl.LINEAR)
    this.divergenceFbo = this.createFBO(sim.width, sim.height, gl.NEAREST)
    this.curlFbo = this.createFBO(sim.width, sim.height, gl.NEAREST)
    this.pressure = this.createDouble(sim.width, sim.height, gl.NEAREST)
  }

  resize(width: number, height: number) {
    if (this.canvas.width === width && this.canvas.height === height) return
    this.canvas.width = width
    this.canvas.height = height
    this.disposeFramebuffers()
    this.initFramebuffers()
  }

  private use(name: ProgramName) {
    const p = this.programs[name]
    this.gl.useProgram(p.program)
    return p.uniforms
  }

  private blit(target: FBO | null) {
    const gl = this.gl
    if (target) {
      gl.viewport(0, 0, target.width, target.height)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }

  /** x, y in 0..1 (y up). dx, dy: force in pixels per second. */
  splat(x: number, y: number, dx: number, dy: number, color: [number, number, number], radius = 0.0022) {
    const gl = this.gl
    const aspect = this.canvas.width / this.canvas.height
    let u = this.use('splat')
    gl.uniform1i(u.uTarget!, this.velocity.read.attach(0))
    gl.uniform1f(u.aspectRatio!, aspect)
    gl.uniform2f(u.point!, x, y)
    gl.uniform3f(u.color!, dx, dy, 0)
    gl.uniform1f(u.radius!, aspect > 1 ? radius * aspect : radius)
    this.blit(this.velocity.write)
    this.velocity.swap()

    u = this.use('splat')
    gl.uniform1i(u.uTarget!, this.dye.read.attach(0))
    gl.uniform3f(u.color!, color[0], color[1], color[2])
    this.blit(this.dye.write)
    this.dye.swap()
  }

  step(dt: number) {
    const gl = this.gl
    const o = this.options
    gl.disable(gl.BLEND)

    let u = this.use('curl')
    gl.uniform2f(u.texelSize!, this.velocity.texelX, this.velocity.texelY)
    gl.uniform1i(u.uVelocity!, this.velocity.read.attach(0))
    this.blit(this.curlFbo)

    u = this.use('vorticity')
    gl.uniform2f(u.texelSize!, this.velocity.texelX, this.velocity.texelY)
    gl.uniform1i(u.uVelocity!, this.velocity.read.attach(0))
    gl.uniform1i(u.uCurl!, this.curlFbo.attach(1))
    gl.uniform1f(u.curl!, o.curl)
    gl.uniform1f(u.dt!, dt)
    this.blit(this.velocity.write)
    this.velocity.swap()

    u = this.use('divergence')
    gl.uniform2f(u.texelSize!, this.velocity.texelX, this.velocity.texelY)
    gl.uniform1i(u.uVelocity!, this.velocity.read.attach(0))
    this.blit(this.divergenceFbo)

    u = this.use('clear')
    gl.uniform1i(u.uTexture!, this.pressure.read.attach(0))
    gl.uniform1f(u.value!, 0.8)
    this.blit(this.pressure.write)
    this.pressure.swap()

    u = this.use('pressure')
    gl.uniform2f(u.texelSize!, this.velocity.texelX, this.velocity.texelY)
    gl.uniform1i(u.uDivergence!, this.divergenceFbo.attach(0))
    for (let i = 0; i < o.pressureIterations; i++) {
      gl.uniform1i(u.uPressure!, this.pressure.read.attach(1))
      this.blit(this.pressure.write)
      this.pressure.swap()
    }

    u = this.use('gradient')
    gl.uniform2f(u.texelSize!, this.velocity.texelX, this.velocity.texelY)
    gl.uniform1i(u.uPressure!, this.pressure.read.attach(0))
    gl.uniform1i(u.uVelocity!, this.velocity.read.attach(1))
    this.blit(this.velocity.write)
    this.velocity.swap()

    u = this.use('advection')
    gl.uniform2f(u.texelSize!, this.velocity.texelX, this.velocity.texelY)
    const vel = this.velocity.read.attach(0)
    gl.uniform1i(u.uVelocity!, vel)
    gl.uniform1i(u.uSource!, vel)
    gl.uniform1f(u.dt!, dt)
    gl.uniform1f(u.dissipation!, o.velocityDissipation)
    this.blit(this.velocity.write)
    this.velocity.swap()

    gl.uniform1i(u.uVelocity!, this.velocity.read.attach(0))
    gl.uniform1i(u.uSource!, this.dye.read.attach(1))
    gl.uniform1f(u.dissipation!, o.densityDissipation)
    this.blit(this.dye.write)
    this.dye.swap()
  }

  render() {
    const gl = this.gl
    const u = this.use('display')
    gl.uniform2f(u.texelSize!, 1 / gl.drawingBufferWidth, 1 / gl.drawingBufferHeight)
    gl.uniform1i(u.uTexture!, this.dye.read.attach(0))
    gl.uniform1f(u.uMaxLuminance!, this.maxLuminance)
    gl.uniform1f(u.uIntensity!, this.intensity)
    this.blit(null)
  }

  private disposeFramebuffers() {
    const gl = this.gl
    const all: FBO[] = [this.dye.read, this.dye.write, this.velocity.read, this.velocity.write, this.pressure.read, this.pressure.write, this.divergenceFbo, this.curlFbo]
    for (const f of all) {
      gl.deleteTexture(f.texture)
      gl.deleteFramebuffer(f.fbo)
    }
  }

  destroy() {
    this.disposeFramebuffers()
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
