/**
 * GLSL for "The Ascent" — the Meronix world.
 *
 * One analytic sky function is shared by the sky dome and the sea, so the
 * sea reflects the exact sky (sun, giant moon, cloud bands, stars) without
 * render-to-texture passes. Everything is procedural: no textures, no models,
 * no network requests.
 */

export const noiseChunk = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float vnoise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i);
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y), mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < OCTAVES; i++) {
    v += a * vnoise(p);
    p = r * p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}
`

export const skyUniformsChunk = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform vec3 uSunColor;
uniform vec3 uCloudColor;
uniform vec3 uMoonColor;
uniform float uStars;
uniform float uSunSize;
`

/** skyColor(dir): the whole sky as a pure function of view direction. */
export const skyFunctionChunk = /* glsl */ `
vec3 skyColor(vec3 dir, bool withSun) {
  float h = dir.y;
  float t = clamp(h, 0.0, 1.0);

  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.085, t));
  col = mix(col, uZenith, smoothstep(0.05, 0.6, t));
  // Below the horizon (only seen in reflections): deepen into the haze.
  col = mix(uHorizon * 0.42, col, smoothstep(-0.12, 0.0, h));

  float sd = dot(dir, uSunDir);
  float sdp = max(sd, 0.0);
  // Atmospheric glow around the sun and along the horizon.
  col += uGlow * (pow(sdp, 10.0) * 0.32 + pow(sdp, 64.0) * 0.75);
  float haze = exp(-abs(h) * 26.0);
  col += uGlow * haze * (0.1 + 0.42 * pow(sdp, 3.0));

  // Giant pale moon: a surreal second body hanging in the upper sky.
  vec3 mRight = normalize(cross(uMoonDir, vec3(0.0, 1.0, 0.0)));
  vec3 mUp = cross(mRight, uMoonDir);
  float mRadius = 0.36;
  vec2 mp = vec2(dot(dir, mRight), dot(dir, mUp)) / mRadius;
  float mr2 = dot(mp, mp);
  float facing = step(0.0, dot(dir, uMoonDir));
  if (mr2 < 1.0 && facing > 0.5) {
    float mz = sqrt(1.0 - mr2);
    vec3 mN = normalize(mp.x * mRight + mp.y * mUp - mz * uMoonDir);
    float lit = clamp(dot(mN, normalize(uSunDir + vec3(0.0, 0.0, 0.9))) * 1.15, 0.0, 1.0);
    float craters = vnoise(mp * 5.0 + 3.0) * 0.6 + vnoise(mp * 13.0) * 0.4;
    vec3 moon = uMoonColor * (0.16 + 0.84 * lit) * (0.82 + 0.28 * craters);
    float edge = smoothstep(1.0, 0.94, mr2);
    float atmo = smoothstep(0.02, 0.5, h); // dissolves into horizon haze
    col = mix(col, col * 0.7 + moon * 0.85, edge * 0.7 * atmo);
  }
  // Soft halo around the moon disc
  float mAng = acos(clamp(dot(dir, uMoonDir), -1.0, 1.0));
  col += uMoonColor * 0.05 * smoothstep(0.62, 0.36, mAng) * smoothstep(0.02, 0.4, h);

  // Stars, strongest at the zenith.
  if (uStars > 0.0) {
    vec2 sp = dir.xz / (h + 0.35) * 220.0;
    vec2 cell = floor(sp);
    float star = hash12(cell);
    float tw = 0.6 + 0.4 * sin(uTime * (1.0 + star * 3.0) + star * 40.0);
    float s = smoothstep(0.9965, 1.0, star) * smoothstep(0.12, 0.6, h) * tw;
    col += vec3(1.0, 0.95, 0.9) * s * uStars * 1.6;
  }

  // Sun: an enormous, slightly flattened disc with limb darkening and a halo ring.
  if (withSun) {
    float ang = acos(clamp(sd, -1.0, 1.0));
    float disc = smoothstep(uSunSize, uSunSize * 0.965, ang);
    float limb = 1.0 - pow(clamp(ang / uSunSize, 0.0, 1.0), 3.0) * 0.55;
    vec3 sunCol = mix(uGlow * 1.2, uSunColor, limb);
    col += uGlow * smoothstep(uSunSize * 1.7, uSunSize, ang) * 0.35;
    col = mix(col, sunCol * 1.12, disc);
    float ring = smoothstep(0.006, 0.0, abs(ang - uSunSize * 2.35)) * 0.32;
    col += uGlow * ring * smoothstep(-0.02, 0.06, h);
  }

  // Cloud bands: thin, horizontal stratus that cut across the sun.
  float az = atan(dir.x, -dir.z);
  float band = smoothstep(0.0, 0.03, h) * smoothstep(0.34, 0.06, h);
  if (band > 0.001) {
    vec2 cp = vec2(az * 2.6 + uTime * 0.004, h * 34.0);
    float n = fbm(cp + vec2(0.0, fbm(cp * 0.5) * 1.6));
    float streak = smoothstep(0.52, 0.78, n) * band;
    float sunLit = pow(sdp, 10.0);
    vec3 cloud = mix(uCloudColor, uGlow * 1.6, sunLit * 0.85);
    // edges catch light, bodies are dark silhouettes
    col = mix(col, cloud, streak * 0.78);
    col += uGlow * smoothstep(0.5, 0.56, n) * (1.0 - smoothstep(0.56, 0.7, n)) * band * (0.15 + sunLit);
  }
  return col;
}
`

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // pin to the far plane
}
`

export const skyFragment = /* glsl */ `
${skyUniformsChunk}
${noiseChunk}
${skyFunctionChunk}
varying vec3 vDir;
void main() {
  vec3 col = skyColor(normalize(vDir), true);
  // Dither to kill banding in the gradients.
  col += (hash12(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export const seaVertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

export const seaFragment = /* glsl */ `
${skyUniformsChunk}
uniform vec3 uDeep;
uniform float uOpacity;
uniform vec4 uShock;
uniform vec3 uEdgeColor;
${noiseChunk}
${skyFunctionChunk}
varying vec3 vWorld;

vec3 seaNormal(vec2 p, float dist) {
  float fade = 1.0 - smoothstep(20.0, 140.0, dist);
  float t = uTime * 0.35;
  float e = 0.06;
  float s = 0.55;
  vec2 q = p * vec2(0.55, 1.4);
  float h0 = vnoise(q * s + vec2(t, t * 0.4)) + 0.5 * vnoise(q * s * 2.3 - vec2(t * 1.3, 0.0));
  float hx = vnoise((q + vec2(e, 0.0)) * s + vec2(t, t * 0.4)) + 0.5 * vnoise((q + vec2(e, 0.0)) * s * 2.3 - vec2(t * 1.3, 0.0));
  float hz = vnoise((q + vec2(0.0, e)) * s + vec2(t, t * 0.4)) + 0.5 * vnoise((q + vec2(0.0, e)) * s * 2.3 - vec2(t * 1.3, 0.0));
  float k = 0.34 * fade;
  return normalize(vec3(-(hx - h0) / e * k, 1.0, -(hz - h0) / e * k));
}

void main() {
  vec3 toFrag = vWorld - cameraPosition;
  float dist = length(toFrag);
  vec3 V = toFrag / dist;
  vec3 N = seaNormal(vWorld.xz, dist);
  // Click shockwave: a ring racing out across the water from the tower.
  float age = uTime - uShock.w;
  float ring = 0.0;
  if (age > 0.0 && age < 5.0) {
    vec2 rel = vWorld.xz - uShock.xz;
    float rd = length(rel);
    float x = rd - age * 11.0;
    ring = exp(-x * x * 0.18) * exp(-age * 0.75) * (1.0 - smoothstep(60.0, 140.0, rd));
    vec2 dir = rel / max(rd, 0.001);
    N = normalize(N + vec3(dir.x, 0.0, dir.y) * ring * 0.55 * sin(x * 1.6));
  }
  vec3 R = reflect(V, N);
  R.y = abs(R.y);
  vec3 refl = skyColor(normalize(R), false);
  float fres = 0.04 + 0.96 * pow(1.0 - max(dot(-V, N), 0.0), 5.0);
  vec3 col = mix(uDeep, refl, clamp(fres * 1.1, 0.0, 1.0));

  // Sun glitter path: very sharp specular on rippled normals.
  float sp = max(dot(R, uSunDir), 0.0);
  col += uSunColor * (pow(sp, 1400.0) * 9.0 + pow(sp, 160.0) * 0.55) * (1.0 - smoothstep(60.0, 220.0, dist) * 0.5);
  col += uGlow * pow(sp, 24.0) * 0.12;

  // Distance haze melts the sea into the horizon line.
  vec3 horizonDir = normalize(vec3(V.x, 0.0001, V.z));
  vec3 horizonCol = skyColor(horizonDir, false);
  float hz = smoothstep(30.0, 260.0, dist);
  col += uEdgeColor * ring * 0.9;
  col = mix(col, horizonCol, hz);

  gl_FragColor = vec4(col, mix(uOpacity, 1.0, hz));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/**
 * Monolith material for the floating structure (instanced boxes).
 * - Lit by the low sun (key + strong rim) and a sky hemisphere fill.
 * - Box edges are drawn analytically as glowing blueprint lines.
 * - aReveal (per instance) dissolves the solid in after its edges are drawn:
 *   strategy (the drawing) becomes execution (the built form).
 * - uBlueprint fades every solid face away, leaving the drawing.
 * - uBand highlights a range of floors (a stage of the growth framework).
 */
export const slabVertex = /* glsl */ `
attribute vec3 aSize;
attribute float aReveal;
attribute float aFloor;
uniform float uTime;
uniform vec4 uShock;
uniform float uMirror;
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vLocal;
varying vec3 vSize;
varying float vReveal;
varying float vFloor;
varying float vShock;
void main() {
  mat4 m = modelMatrix * instanceMatrix;
  vec4 w = m * vec4(position, 1.0);
  // Click shockwave: every block is knocked outward and up as the wave front passes it.
  vec3 center = (m * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 origin = uShock.xyz;
  if (uMirror > 0.5) origin.y = -origin.y;
  float age = uTime - uShock.w;
  float shock = 0.0;
  if (age > 0.0 && age < 4.0) {
    float d = distance(center, origin);
    float x = d - age * 10.0;
    shock = exp(-x * x * 0.32) * exp(-age * 1.05);
    vec2 radial = center.xz - origin.xz;
    radial /= max(length(radial), 0.001);
    float up = uMirror > 0.5 ? -1.0 : 1.0;
    w.xyz += vec3(radial.x, 0.0, radial.y) * shock * 0.55 + vec3(0.0, shock * 0.32 * up, 0.0);
  }
  vShock = shock;
  vWorld = w.xyz;
  vNormalW = normalize(mat3(m) * normal);
  vLocal = position;
  vSize = aSize;
  vReveal = aReveal;
  vFloor = aFloor;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

export const slabFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uGlow;
uniform vec3 uZenith;
uniform vec3 uHorizon;
uniform vec3 uAlbedo;
uniform vec3 uEdgeColor;
uniform float uEdge;
uniform float uBlueprint;
uniform vec2 uBand;
uniform float uBandMix;
uniform float uMirror;
uniform vec3 uFogColor;
uniform float uFogDensity;
#define OCTAVES 2
${noiseChunk}
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vLocal;
varying vec3 vSize;
varying float vReveal;
varying float vFloor;
varying float vShock;

void main() {
  // Distance to nearest box edge, in world units (unit box geometry * aSize).
  vec3 p = vLocal * vSize;
  vec3 d = vSize * 0.5 - abs(p);
  float dmin = min(d.x, min(d.y, d.z));
  float dmax = max(d.x, max(d.y, d.z));
  float dmid = d.x + d.y + d.z - dmin - dmax;
  float edgeW = 0.016 + 0.01 * uBlueprint;
  float edge = 1.0 - smoothstep(edgeW * 0.4, edgeW, dmid);
  float edgeGlow = (1.0 - smoothstep(0.0, edgeW * 6.0, dmid)) * 0.35;

  float inBand = step(uBand.x, vFloor) * step(vFloor, uBand.y) * uBandMix;

  // Dissolve: the drawing appears first, the solid fills in after.
  float grain = vnoise3(vWorld * 3.1) * 0.75 + hash13(floor(vWorld * 40.0)) * 0.25;
  float solidReveal = clamp(vReveal * 1.25 - 0.25, 0.0, 1.0);
  float solidMask = step(grain, solidReveal * (1.0 - uBlueprint));
  float lineMask = step(0.04, vReveal);
  if (solidMask < 0.5 && (edge + edgeGlow) * lineMask < 0.02) discard;

  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorld);
  float ndl = max(dot(N, uSunDir), 0.0);
  float hemi = N.y * 0.5 + 0.5;
  vec3 ambient = mix(uHorizon * 0.22, uZenith * 1.6 + vec3(0.03, 0.025, 0.05), hemi);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * (0.35 + 0.65 * pow(max(dot(-V, uSunDir), 0.0), 2.0));
  float top = smoothstep(0.7, 1.0, N.y);

  vec3 albedo = uAlbedo * (0.86 + 0.28 * vnoise3(vWorld * 0.9 + vFloor));
  vec3 col = albedo * (ambient + uSunColor * ndl * 1.35) + uGlow * rim * 0.9 + uGlow * top * 0.06;
  col = mix(col, col * 0.6 + uEdgeColor * 0.28, inBand * 0.6);

  vec3 lineCol = uEdgeColor * (1.4 + inBand * 1.6) * (uEdge + inBand * 0.8 + uBlueprint * 0.8 + vShock * 3.2);
  col += uEdgeColor * vShock * 0.45;
  vec3 finalCol = solidMask > 0.5 ? col : vec3(0.0);
  finalCol += lineCol * edge * lineMask;
  finalCol += uEdgeColor * edgeGlow * lineMask * (0.25 + uBlueprint * 0.6 + inBand * 0.8) * (solidMask > 0.5 ? 0.35 : 1.0);

  // Fog into the horizon haze.
  float dist = length(cameraPosition - vWorld);
  float fog = 1.0 - exp(-pow(dist * uFogDensity, 1.6));
  finalCol = mix(finalCol, uFogColor, fog);

  // Reflection copy below the sea: darker, deeper, fading with depth.
  if (uMirror > 0.5) {
    float depth = clamp(-vWorld.y / 14.0, 0.0, 1.0);
    finalCol = mix(finalCol * 0.55, uFogColor * 0.6, depth * 0.85);
  }

  gl_FragColor = vec4(finalCol, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export const motesVertex = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uHeight;
attribute float aSeed;
varying float vAlpha;
void main() {
  vec3 p = position;
  float speed = 0.18 + aSeed * 0.35;
  p.y = mod(p.y + uTime * speed, uHeight);
  p.x += sin(uTime * 0.3 + aSeed * 30.0) * 0.4;
  p.z += cos(uTime * 0.25 + aSeed * 20.0) * 0.4;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = (1.2 + aSeed * 2.6) * uPixelRatio;
  gl_PointSize = size * (26.0 / -mv.z);
  float life = smoothstep(0.0, 1.5, p.y) * (1.0 - smoothstep(uHeight - 3.0, uHeight, p.y));
  vAlpha = life * (0.35 + 0.65 * fract(aSeed * 7.13)) * (0.6 + 0.4 * sin(uTime * 2.0 + aSeed * 50.0));
}
`

export const motesFragment = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(uColor * a * vAlpha, a * vAlpha);
  #include <colorspace_fragment>
}
`

/**
 * The summit orb: molten liquid glass.
 * - The surface wobbles with layered noise, bulges toward the pointer
 *   (uPull) and rings like a struck bell after a click (uWobble).
 * - It reflects and refracts the analytic sky (the same function the sea
 *   uses), with a slightly different index per colour channel for
 *   dispersion, so no extra render passes are needed.
 * - An ember core glows inside (HDR, so it blooms) with a slow inner swirl,
 *   and thin-film iridescence plays across the rim.
 */
export const orbVertex = /* glsl */ `
#define OCTAVES 2
uniform float uTime;
uniform vec4 uPull;
uniform vec4 uWobble;
${noiseChunk}
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vObj;

float disp(vec3 n) {
  float t = uTime;
  float d = (vnoise3(n * 1.6 + vec3(0.0, t * 0.32, t * 0.21)) - 0.5) * 0.26
          + (vnoise3(n * 3.4 - vec3(t * 0.41, 0.0, t * 0.27)) - 0.5) * 0.1;
  float pull = pow(max(dot(n, uPull.xyz), 0.0), 5.0) * uPull.w * 0.5;
  float wob = sin(dot(n, uWobble.xyz) * 5.5 - t * 17.0) * uWobble.w * 0.11;
  return d + pull + wob;
}

void main() {
  vec3 n = normalize(position);
  vec3 p = n * (1.0 + disp(n));
  vec3 helper = abs(n.y) < 0.98 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t1 = normalize(cross(n, helper));
  vec3 t2 = cross(n, t1);
  float e = 0.015;
  vec3 n1 = normalize(n + t1 * e);
  vec3 n2 = normalize(n + t2 * e);
  vec3 p1 = n1 * (1.0 + disp(n1));
  vec3 p2 = n2 * (1.0 + disp(n2));
  vec3 nrm = normalize(cross(p1 - p, p2 - p));
  if (dot(nrm, n) < 0.0) nrm = -nrm;
  vObj = p;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nrm);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

export const orbFragment = /* glsl */ `
#define OCTAVES 3
${skyUniformsChunk}
uniform vec3 uCore;
uniform float uCorePulse;
uniform vec3 uCenter;
uniform float uRadius;
uniform vec4 uWobble;
${noiseChunk}
${skyFunctionChunk}
varying vec3 vNormalW;
varying vec3 vWorld;
varying vec3 vObj;

vec3 throughGlass(vec3 V, vec3 N, float eta) {
  vec3 t = refract(V, N, 1.0 / eta);
  // Leave through the far side: bend again around the exit normal.
  vec3 exitP = vWorld + t * uRadius * 1.7;
  vec3 exitN = normalize(exitP - uCenter);
  vec3 o = refract(t, -exitN, eta);
  if (dot(o, o) < 0.001) o = reflect(t, -exitN);
  return normalize(o);
}

void main() {
  vec3 V = normalize(vWorld - cameraPosition);
  vec3 N = normalize(vNormalW);
  float cosT = clamp(dot(-V, N), 0.0, 1.0);
  float F = 0.035 + 0.965 * pow(1.0 - cosT, 5.0);

  vec3 R = reflect(V, N);
  vec3 refl = skyColor(R, true);
  vec3 refr = vec3(
    skyColor(throughGlass(V, N, 1.46), true).r,
    skyColor(throughGlass(V, N, 1.5), true).g,
    skyColor(throughGlass(V, N, 1.55), true).b
  );

  // Ember core: brightest where the ray inside passes closest to the centre.
  vec3 tIn = refract(V, N, 1.0 / 1.5);
  vec3 toC = uCenter - vWorld;
  float along = max(dot(toC, tIn), 0.0);
  float dist = length(toC - tIn * along) / uRadius;
  float core = exp(-dist * dist * 6.5) * (0.78 + 0.22 * uCorePulse);
  float swirl = vnoise3(vObj * 2.3 + vec3(0.0, uTime * 0.55, uTime * 0.2));
  vec3 coreCol = uCore * (core * 3.4 + pow(swirl, 4.0) * 1.6 * (1.0 - min(dist, 1.0)));
  coreCol *= 1.0 + uWobble.w * 1.5;

  vec3 film = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + (1.0 - cosT) * 1.7 + uTime * 0.025));
  vec3 col = refr * vec3(1.0, 0.93, 0.9) * (1.0 - F) + coreCol + refl * F + film * F * 0.6;
  col += uSunColor * pow(max(dot(R, uSunDir), 0.0), 240.0) * 7.0;
  col += uGlow * pow(1.0 - cosT, 3.0) * 0.4;

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/** Final grade after tone mapping: radial chromatic aberration, vignette, animated film grain. */
export const finishShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: [1, 1] as [number, number] },
    uAberration: { value: 0.0028 },
    uGrain: { value: 0.05 },
    uVignette: { value: 0.42 },
  },
  vertexShader: /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`,
  fragmentShader: /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uTime;
uniform vec2 uResolution;
uniform float uAberration;
uniform float uGrain;
uniform float uVignette;
varying vec2 vUv;
float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  vec2 c = vUv - 0.5;
  float r2 = dot(c, c);
  vec2 off = c * r2 * uAberration * 4.0;
  vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
  col *= mix(1.0, smoothstep(0.95, 0.18, sqrt(r2) * 1.25), uVignette);
  float g = hash(vUv * uResolution + fract(uTime * 7.13) * 311.0) - 0.5;
  col += g * uGrain * (1.0 - dot(col, vec3(0.299, 0.587, 0.114)) * 0.6);
  gl_FragColor = vec4(col, 1.0);
}
`,
}
