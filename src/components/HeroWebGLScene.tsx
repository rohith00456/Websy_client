"use client";

import { useEffect, useRef, useState } from "react";

interface HeroWebGLSceneProps {
  onLoadProgress: (progress: number) => void;
  onSceneReady: () => void;
  veilLifted: boolean;
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const TRAIL_FRAG_SRC = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uPrevTrail;
uniform vec2 uMouse;
uniform vec2 uPrevMouse;
uniform float uActive;
uniform float uDecay;
uniform float uAspect;
uniform float uTime;
uniform float uRadius;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  // Organic liquid drift on previous trail frame
  float n1 = noise(vUv * 7.0 + vec2(uTime * 0.35, -uTime * 0.25)) - 0.5;
  float n2 = noise(vUv * 7.0 + vec2(-uTime * 0.28, uTime * 0.32) + 4.3) - 0.5;
  vec2 advect = vec2(n1, n2) * 0.0022;

  float prev = texture2D(uPrevTrail, clamp(vUv + advect, 0.0, 1.0)).r * uDecay;

  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  vec2 a = vec2(uPrevMouse.x * uAspect, uPrevMouse.y);
  vec2 b = vec2(uMouse.x * uAspect, uMouse.y);

  float d = sdSegment(p, a, b);
  float edgeWarp = (noise(vUv * 12.0 + uTime * 0.8) - 0.5) * 0.026;
  float stroke = (1.0 - smoothstep(uRadius * 0.44, uRadius, d + edgeWarp)) * uActive;

  float val = clamp(max(prev, stroke), 0.0, 1.0);
  gl_FragColor = vec4(val, val, val, 1.0);
}
`;

const SCENE_FRAG_SRC = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uAthleteColor;
uniform sampler2D uAthleteDepth;
uniform sampler2D uAthleteNormal;
uniform sampler2D uFemaleColor;
uniform sampler2D uFemaleDepth;
uniform sampler2D uFemaleNormal;
uniform sampler2D uTrailMap;

uniform vec2 uResolution;
uniform vec2 uMouseNorm;      // -1..1 smoothed cursor
uniform vec2 uLightNorm;      // -1..1 cursor light
uniform float uTime;
uniform float uBurnProgress;  // 0..1 crown-to-waist burn

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm2(vec2 p) {
  float v = 0.0;
  v += 0.65 * noise(p);
  p *= 2.04;
  v += 0.35 * noise(p);
  return v;
}

// Compute portrait UV in (0..1) from screen UV (3:4 portrait)
vec2 screenToPortrait(vec2 uv, float aspect, vec2 parallax) {
  float pHeight = aspect >= 0.85 ? 1.03 : min(0.64, 0.94 * aspect / 0.75);
  float pBottom = aspect >= 0.85 ? -0.14 : 0.30;
  float pWidth = (pHeight * 0.75) / aspect;
  vec2 pUv;
  pUv.x = (uv.x - 0.5 + parallax.x) / pWidth + 0.5;
  pUv.y = (uv.y - pBottom + parallax.y) / pHeight;
  return pUv;
}

float inside01(vec2 uv) {
  return step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
}

vec3 relightPortrait(vec3 albedo, vec3 normalSample, float alpha, vec2 pPos, vec2 lPos) {
  vec3 N = normalize(vec3(normalSample.x, normalSample.y, max(0.25, normalSample.z)));
  vec3 L = normalize(vec3(lPos - pPos, 0.68));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H = normalize(L + V);

  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 26.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 warmKey = vec3(1.0, 0.94, 0.86);
  vec3 coolRim = vec3(0.75, 0.94, 1.0);
  return albedo * (0.76 + 0.38 * diff)
       + warmKey * (0.14 * spec * alpha)
       + coolRim * (0.09 * fresnel * diff * alpha);
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 pPos = (vUv * 2.0 - 1.0) * vec2(aspect, 1.0);
  vec2 lPos = uLightNorm * vec2(aspect, 1.0) * 1.15;

  // 1) Base Male Athlete: 3-step depth parallax + normal-map relighting
  vec2 baseShift = vec2(-uMouseNorm.x * 0.014, uMouseNorm.y * 0.010);
  vec2 pUv0 = screenToPortrait(vUv, aspect, baseShift);
  float d0 = inside01(pUv0) > 0.5 ? texture2D(uAthleteDepth, clamp(pUv0, 0.0, 1.0)).r : 0.0;

  vec2 depthShift = vec2(-uMouseNorm.x * 0.026, uMouseNorm.y * 0.018) * (d0 - 0.35);
  vec2 pUv1 = screenToPortrait(vUv, aspect, baseShift + depthShift * 0.65);
  float d1 = inside01(pUv1) > 0.5 ? texture2D(uAthleteDepth, clamp(pUv1, 0.0, 1.0)).r : d0;

  vec2 pUv = screenToPortrait(vUv, aspect, baseShift + vec2(-uMouseNorm.x * 0.026, uMouseNorm.y * 0.018) * (d1 - 0.35));
  float pBounds = inside01(pUv);

  vec4 athleteSample = pBounds > 0.5 ? texture2D(uAthleteColor, pUv) : vec4(0.0);
  float mobileBottomFade = aspect < 0.85 ? smoothstep(0.02, 0.25, pUv.y) : 1.0;
  float athleteAlpha = athleteSample.a * pBounds * mobileBottomFade;
  vec3 aNormalTex = texture2D(uAthleteNormal, clamp(pUv, 0.0, 1.0)).xyz * 2.0 - 1.0;
  vec3 relitAthlete = relightPortrait(athleteSample.rgb, aNormalTex, athleteAlpha, pPos, lPos);

  // 2) Female Fitness Athlete Overlay: matching 3-step depth parallax + normal-map relighting
  vec2 fUv0 = screenToPortrait(vUv, aspect, baseShift);
  float fd0 = inside01(fUv0) > 0.5 ? texture2D(uFemaleDepth, clamp(fUv0, 0.0, 1.0)).r : 0.0;

  vec2 fDepthShift = vec2(-uMouseNorm.x * 0.028, uMouseNorm.y * 0.019) * (fd0 - 0.35);
  vec2 fUv1 = screenToPortrait(vUv, aspect, baseShift + fDepthShift * 0.65);
  float fd1 = inside01(fUv1) > 0.5 ? texture2D(uFemaleDepth, clamp(fUv1, 0.0, 1.0)).r : fd0;

  vec2 fUv = screenToPortrait(vUv, aspect, baseShift + vec2(-uMouseNorm.x * 0.028, uMouseNorm.y * 0.019) * (fd1 - 0.35));
  float fBounds = inside01(fUv);

  // Early-out for pure background pixels outside portrait and shadow bounds
  vec2 shadowUvOffset = vec2(0.068, 0.038);
  vec2 sUv = fUv + shadowUvOffset;
  float sBounds = inside01(sUv);
  if (pBounds < 0.5 && fBounds < 0.5 && sBounds < 0.5) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec4 femaleSample = fBounds > 0.5 ? texture2D(uFemaleColor, fUv) : vec4(0.0);
  float femaleAlpha = femaleSample.a * fBounds * mobileBottomFade;
  vec3 fNormalTex = texture2D(uFemaleNormal, clamp(fUv, 0.0, 1.0)).xyz * 2.0 - 1.0;
  vec3 relitFemale = relightPortrait(femaleSample.rgb, fNormalTex, femaleAlpha, pPos, lPos);

  // 3) Burn-away crown (fUv.y = 1) -> waist (fUv.y = 0) with organic noise & cyan glowing front
  float burnActive = step(0.005, uBurnProgress) * step(uBurnProgress, 0.995);
  float burnNoise = burnActive > 0.5 ? (fbm2(fUv * 8.0 + vec2(0.0, uTime * 0.25)) - 0.5) * 0.12 : 0.0;
  float burnField = fUv.y + burnNoise;
  float burnFront = mix(1.04, -0.10, clamp(uBurnProgress, 0.0, 1.0));
  float burnMask = uBurnProgress >= 0.995 ? 0.0 : (1.0 - smoothstep(burnFront - 0.035, burnFront + 0.035, burnField));
  float burnGlow = burnActive > 0.5 ? exp(-pow((burnField - burnFront) / 0.032, 2.0)) * femaleAlpha : 0.0;

  // 4) Liquid-edged cursor reveal mask from FBO trail
  float trailVal = texture2D(uTrailMap, vUv).r;
  float liquidWarp = trailVal > 0.005
    ? (fbm2(vUv * vec2(8.0 * aspect, 8.0) + vec2(uTime * 0.55, -uTime * 0.4)) - 0.5) * 0.16
    : 0.0;
  float liquidField = trailVal + liquidWarp * smoothstep(0.02, 0.35, trailVal);
  float cursorMask = smoothstep(0.20, 0.29, liquidField);
  float liquidEdgeGlow = smoothstep(0.16, 0.24, liquidField) * (1.0 - smoothstep(0.27, 0.36, liquidField));

  float femaleReveal = clamp(max(burnMask, cursorMask), 0.0, 1.0);
  float femaleVis = femaleReveal * femaleAlpha;

  // 5) Faint 3D wireframe wave scanning invisible female silhouette every 3.1s
  float scanCycle = mod(uTime, 3.1) / 3.1;
  float scanY = mix(1.02, 0.05, scanCycle);
  float scanBand = exp(-pow((fUv.y - scanY) / 0.09, 2.0));

  float gridX = abs(fract(fUv.x * 22.0 + fNormalTex.x * 0.35) - 0.5);
  float gridY = abs(fract(fUv.y * 28.0 + fNormalTex.y * 0.35) - 0.5);
  float wireLine = 1.0 - smoothstep(0.015, 0.055, min(gridX, gridY));
  float invisibleFemale = femaleAlpha * (1.0 - femaleReveal);
  float wireIntensity = wireLine * (0.02 + 0.22 * scanBand) * invisibleFemale;

  // 6) Grey band-striped shadow on the backdrop behind the revealed female athlete (down-left)
  float shadowFemaleAlpha = sBounds > 0.5 ? texture2D(uFemaleColor, sUv).a : 0.0;

  float pHeightScreen = aspect >= 0.85 ? 1.03 : min(0.64, 0.94 * aspect / 0.75);
  vec2 screenOffset = vec2(
    shadowUvOffset.x * (pHeightScreen * 0.75 / max(aspect, 0.45)),
    shadowUvOffset.y * pHeightScreen
  );
  float shadowTrail = shadowFemaleAlpha > 0.01 ? texture2D(uTrailMap, clamp(vUv + screenOffset, 0.0, 1.0)).r : 0.0;
  float shadowWarp = shadowTrail > 0.005
    ? (fbm2((vUv + screenOffset) * vec2(8.0 * aspect, 8.0) + vec2(uTime * 0.55, -uTime * 0.4)) - 0.5) * 0.16
    : 0.0;
  float shadowCursorMask = smoothstep(0.20, 0.29, shadowTrail + shadowWarp * smoothstep(0.02, 0.35, shadowTrail));
  float shadowBurnMask = uBurnProgress >= 0.995 ? 0.0 : (1.0 - smoothstep(burnFront - 0.035, burnFront + 0.035, sUv.y + burnNoise));
  float shadowMask = clamp(max(shadowBurnMask, shadowCursorMask), 0.0, 1.0) * shadowFemaleAlpha;

  float stripePhase = (vUv.x * aspect * 72.0 + vUv.y * 108.0);
  float stripeBand = smoothstep(0.30, 0.52, abs(fract(stripePhase) - 0.5) * 2.0);
  float baseSilhouetteMask = max(athleteAlpha, femaleVis);
  float shadowOpacity = shadowMask * mix(0.12, 0.25, stripeBand) * (1.0 - baseSilhouetteMask * 0.94);
  vec3 shadowColor = vec3(0.22, 0.24, 0.23);

  // 7) Composite layers over transparent canvas (contours sit right behind)
  vec3 outColor = shadowColor;
  float outAlpha = shadowOpacity;

  // Base male athlete
  outColor = mix(outColor, relitAthlete, athleteAlpha);
  outAlpha = clamp(outAlpha + athleteAlpha * (1.0 - outAlpha), 0.0, 1.0);

  // Faint wireframe scan over hidden female silhouette
  vec3 wireColor = mix(vec3(0.45, 0.48, 0.50), vec3(0.12, 0.88, 0.98), scanBand);
  outColor = mix(outColor, wireColor, clamp(wireIntensity, 0.0, 0.55));
  outAlpha = clamp(outAlpha + wireIntensity * 0.35 * (1.0 - outAlpha), 0.0, 1.0);

  // Revealed female fitness athlete (replaces base portrait inside the liquid mask / burn mask)
  outColor = mix(outColor, relitFemale, femaleVis);
  outAlpha = clamp(outAlpha + femaleVis * (1.0 - outAlpha), 0.0, 1.0);

  // Cyan burn front & liquid edge shimmer
  vec3 cyanGlowCol = vec3(0.08, 0.92, 1.0);
  vec3 liquidCol = mix(vec3(0.83, 0.64, 0.45), cyanGlowCol, 0.65);
  float edgeSpark = liquidEdgeGlow * max(femaleAlpha, athleteAlpha * 0.45) * (1.0 - burnMask);
  outColor += cyanGlowCol * (burnGlow * 1.35) + liquidCol * (edgeSpark * 0.60);
  outAlpha = clamp(outAlpha + burnGlow * 0.85 + edgeSpark * 0.35, 0.0, 1.0);

  gl_FragColor = vec4(outColor * outAlpha, outAlpha);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Failed to allocate WebGL shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error("Failed to allocate WebGL program");
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${info}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
}

function createTextureFromImage(
  gl: WebGLRenderingContext,
  img: HTMLImageElement
): WebGLTexture {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

function createTrailFbo(gl: WebGLRenderingContext, w: number, h: number) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  const fbo = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    tex,
    0
  );
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { fbo, tex, w, h };
}

export default function HeroWebGLScene({
  onLoadProgress,
  onSceneReady,
  veilLifted,
}: HeroWebGLSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const veilLiftedRef = useRef(veilLifted);
  veilLiftedRef.current = veilLifted;
  const [fallbackActive, setFallbackActive] = useState(false);

  const onLoadProgressRef = useRef(onLoadProgress);
  onLoadProgressRef.current = onLoadProgress;
  const onSceneReadyRef = useRef(onSceneReady);
  onSceneReadyRef.current = onSceneReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });

    if (!gl) {
      setFallbackActive(true);
      onLoadProgressRef.current(100);
      onSceneReadyRef.current();
      return;
    }

    let cancelled = false;
    let rafId: number | null = null;
    const texturesToClean: WebGLTexture[] = [];
    const fbosToClean: WebGLFramebuffer[] = [];

    const assetUrls = [
      "/images/hero-athlete-cutout.png",
      "/images/hero-athlete-depth.png",
      "/images/hero-athlete-normal.png",
      "/images/hero-female-cutout.png",
      "/images/hero-female-depth.png",
      "/images/hero-female-normal.png",
    ];

    const loadImages = async (): Promise<HTMLImageElement[]> => {
      let loadedCount = 0;
      return Promise.all(
        assetUrls.map(
          (url) =>
            new Promise<HTMLImageElement>((resolve, reject) => {
              const img = new Image();
              img.decoding = "async";
              img.onload = () => {
                loadedCount += 1;
                if (!cancelled) {
                  onLoadProgressRef.current(Math.round((loadedCount / assetUrls.length) * 85));
                }
                resolve(img);
              };
              img.onerror = () => reject(new Error(`Failed to load ${url}`));
              img.src = url;
            })
        )
      );
    };

    const init = async () => {
      try {
        const imgs = await loadImages();
        if (cancelled) return;

        const trailProg = createProgram(gl, VERT_SRC, TRAIL_FRAG_SRC);
        const sceneProg = createProgram(gl, VERT_SRC, SCENE_FRAG_SRC);

        const quadBuf = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );

        const texAthleteColor = createTextureFromImage(gl, imgs[0]);
        const texAthleteDepth = createTextureFromImage(gl, imgs[1]);
        const texAthleteNormal = createTextureFromImage(gl, imgs[2]);
        const texFemaleColor = createTextureFromImage(gl, imgs[3]);
        const texFemaleDepth = createTextureFromImage(gl, imgs[4]);
        const texFemaleNormal = createTextureFromImage(gl, imgs[5]);
        texturesToClean.push(
          texAthleteColor,
          texAthleteDepth,
          texAthleteNormal,
          texFemaleColor,
          texFemaleDepth,
          texFemaleNormal
        );

        const TRAIL_W = 512;
        const TRAIL_H = 384;
        let trailA = createTrailFbo(gl, TRAIL_W, TRAIL_H);
        let trailB = createTrailFbo(gl, TRAIL_W, TRAIL_H);
        texturesToClean.push(trailA.tex, trailB.tex);
        fbosToClean.push(trailA.fbo, trailB.fbo);

        const tPos = gl.getAttribLocation(trailProg, "aPos");
        const uTPrev = gl.getUniformLocation(trailProg, "uPrevTrail");
        const uTMouse = gl.getUniformLocation(trailProg, "uMouse");
        const uTPrevMouse = gl.getUniformLocation(trailProg, "uPrevMouse");
        const uTActive = gl.getUniformLocation(trailProg, "uActive");
        const uTDecay = gl.getUniformLocation(trailProg, "uDecay");
        const uTAspect = gl.getUniformLocation(trailProg, "uAspect");
        const uTTime = gl.getUniformLocation(trailProg, "uTime");
        const uTRadius = gl.getUniformLocation(trailProg, "uRadius");

        const sPos = gl.getAttribLocation(sceneProg, "aPos");
        const uSAthleteColor = gl.getUniformLocation(sceneProg, "uAthleteColor");
        const uSAthleteDepth = gl.getUniformLocation(sceneProg, "uAthleteDepth");
        const uSAthleteNormal = gl.getUniformLocation(sceneProg, "uAthleteNormal");
        const uSFemaleColor = gl.getUniformLocation(sceneProg, "uFemaleColor");
        const uSFemaleDepth = gl.getUniformLocation(sceneProg, "uFemaleDepth");
        const uSFemaleNormal = gl.getUniformLocation(sceneProg, "uFemaleNormal");
        const uSTrailMap = gl.getUniformLocation(sceneProg, "uTrailMap");
        const uSResolution = gl.getUniformLocation(sceneProg, "uResolution");
        const uSMouseNorm = gl.getUniformLocation(sceneProg, "uMouseNorm");
        const uSLightNorm = gl.getUniformLocation(sceneProg, "uLightNorm");
        const uSTime = gl.getUniformLocation(sceneProg, "uTime");
        const uSBurnProgress = gl.getUniformLocation(sceneProg, "uBurnProgress");

        let width = 1;
        let height = 1;
        let isVisible = true;
        const resize = () => {
          const parent = canvas.parentElement;
          if (!parent) return;
          const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
          width = Math.max(1, Math.floor(parent.clientWidth * dpr));
          height = Math.max(1, Math.floor(parent.clientHeight * dpr));
          if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
          }
        };
        resize();
        const ro = new ResizeObserver(resize);
        if (canvas.parentElement) ro.observe(canvas.parentElement);

        const io = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              isVisible = entry.isIntersecting;
            }
          },
          { threshold: 0 }
        );
        io.observe(canvas);

        const pointer = { x: 0.5, y: 0.5, active: false, lastMoveMs: 0 };
        const smoothed = { x: 0.5, y: 0.5 };
        const prevTrailPt = { x: 0.5, y: 0.5 };
        const lightSmoothed = { x: 0.25, y: 0.35 };
        const parallaxSmoothed = { x: 0, y: 0 };

        const updatePointer = (clientX: number, clientY: number) => {
          const rect = canvas.getBoundingClientRect();
          const ux = (clientX - rect.left) / Math.max(1, rect.width);
          const uy = 1.0 - (clientY - rect.top) / Math.max(1, rect.height);
          pointer.x = Math.min(1, Math.max(0, ux));
          pointer.y = Math.min(1, Math.max(0, uy));
          if (!pointer.active) {
            smoothed.x = pointer.x;
            smoothed.y = pointer.y;
            prevTrailPt.x = pointer.x;
            prevTrailPt.y = pointer.y;
          }
          pointer.active = true;
          pointer.lastMoveMs = performance.now();
        };

        const onPointerMove = (e: PointerEvent) => {
          updatePointer(e.clientX, e.clientY);
        };
        const onTouchStart = (e: TouchEvent) => {
          if (e.touches[0]) {
            updatePointer(e.touches[0].clientX, e.touches[0].clientY);
          }
        };
        const onTouchMove = (e: TouchEvent) => {
          if (e.touches[0]) {
            updatePointer(e.touches[0].clientX, e.touches[0].clientY);
          }
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("touchmove", onTouchMove, { passive: true });

        let firstFrameSent = false;
        let burnStartMs: number | null = null;
        let lastFrameMs = performance.now();
        const sceneStartMs = lastFrameMs;

        const render = (now: number) => {
          if (cancelled) return;
          const dtSec = Math.min(0.05, Math.max(0.001, (now - lastFrameMs) / 1000));
          lastFrameMs = now;

          // Pause GPU draws once scrolled completely past hero (after first frame)
          if (firstFrameSent && !isVisible) {
            rafId = requestAnimationFrame(render);
            return;
          }
          const elapsedSec = (now - sceneStartMs) / 1000;

          const follow = 1 - Math.pow(0.0005, dtSec);
          smoothed.x += (pointer.x - smoothed.x) * follow;
          smoothed.y += (pointer.y - smoothed.y) * follow;

          // Gentle ambient drift on mobile/idle before pointer interaction
          const idleDriftX = Math.sin(elapsedSec * 0.65) * 0.22;
          const idleDriftY = Math.cos(elapsedSec * 0.5) * 0.14;
          const targetPx = pointer.active ? pointer.x * 2 - 1 : idleDriftX;
          const targetPy = pointer.active ? pointer.y * 2 - 1 : idleDriftY;
          const parallaxFollow = 1 - Math.pow(0.008, dtSec);
          parallaxSmoothed.x += (targetPx - parallaxSmoothed.x) * parallaxFollow;
          parallaxSmoothed.y += (targetPy - parallaxSmoothed.y) * parallaxFollow;

          const targetLx = pointer.active ? pointer.x * 2 - 1 : 0.25 + idleDriftX;
          const targetLy = pointer.active ? pointer.y * 2 - 1 : 0.35 + idleDriftY;
          lightSmoothed.x += (targetLx - lightSmoothed.x) * parallaxFollow;
          lightSmoothed.y += (targetLy - lightSmoothed.y) * parallaxFollow;

          let burnProgress = 0;
          if (veilLiftedRef.current) {
            if (burnStartMs === null) burnStartMs = now;
            const burnElapsed = (now - burnStartMs) / 1000;
            const t = Math.max(0, Math.min(1, (burnElapsed - 0.24) / 1.75));
            // Quintic ease-in-out for ultra-smooth burn sweep
            burnProgress =
              t < 0.5
                ? 16 * t * t * t * t * t
                : 1 - Math.pow(-2 * t + 2, 5) / 2;
          }

          // Smooth exponential falloff when pointer pauses (no step jump)
          const idleMs = Math.max(0, now - pointer.lastMoveMs - 60);
          const trailActive = pointer.active ? Math.exp(-idleMs / 200) : 0.0;
          const aspect = width / Math.max(1, height);

          // Pass 1: Update liquid cursor trail FBO
          gl.bindFramebuffer(gl.FRAMEBUFFER, trailB.fbo);
          gl.viewport(0, 0, TRAIL_W, TRAIL_H);
          gl.useProgram(trailProg);

          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
          gl.enableVertexAttribArray(tPos);
          gl.vertexAttribPointer(tPos, 2, gl.FLOAT, false, 0, 0);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, trailA.tex);
          gl.uniform1i(uTPrev, 0);
          gl.uniform2f(uTMouse, smoothed.x, smoothed.y);
          gl.uniform2f(uTPrevMouse, prevTrailPt.x, prevTrailPt.y);
          gl.uniform1f(uTActive, trailActive);
          gl.uniform1f(uTDecay, Math.pow(0.24, dtSec));
          gl.uniform1f(uTAspect, aspect);
          gl.uniform1f(uTTime, elapsedSec);
          gl.uniform1f(uTRadius, aspect >= 0.85 ? 0.165 : 0.195);

          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          prevTrailPt.x = smoothed.x;
          prevTrailPt.y = smoothed.y;

          const tmp = trailA;
          trailA = trailB;
          trailB = tmp;

          // Pass 2: Full-bleed WebGL Hero Composite
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
          gl.viewport(0, 0, width, height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.useProgram(sceneProg);

          gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
          gl.enableVertexAttribArray(sPos);
          gl.vertexAttribPointer(sPos, 2, gl.FLOAT, false, 0, 0);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texAthleteColor);
          gl.uniform1i(uSAthleteColor, 0);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, texAthleteDepth);
          gl.uniform1i(uSAthleteDepth, 1);

          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, texAthleteNormal);
          gl.uniform1i(uSAthleteNormal, 2);

          gl.activeTexture(gl.TEXTURE3);
          gl.bindTexture(gl.TEXTURE_2D, texFemaleColor);
          gl.uniform1i(uSFemaleColor, 3);

          gl.activeTexture(gl.TEXTURE4);
          gl.bindTexture(gl.TEXTURE_2D, texFemaleDepth);
          gl.uniform1i(uSFemaleDepth, 4);

          gl.activeTexture(gl.TEXTURE5);
          gl.bindTexture(gl.TEXTURE_2D, texFemaleNormal);
          gl.uniform1i(uSFemaleNormal, 5);

          gl.activeTexture(gl.TEXTURE6);
          gl.bindTexture(gl.TEXTURE_2D, trailA.tex);
          gl.uniform1i(uSTrailMap, 6);

          gl.uniform2f(uSResolution, width, height);
          gl.uniform2f(uSMouseNorm, parallaxSmoothed.x, parallaxSmoothed.y);
          gl.uniform2f(uSLightNorm, lightSmoothed.x, lightSmoothed.y);
          gl.uniform1f(uSTime, elapsedSec);
          gl.uniform1f(uSBurnProgress, burnProgress);

          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          if (!firstFrameSent) {
            firstFrameSent = true;
            onLoadProgressRef.current(100);
            onSceneReadyRef.current();
          }

          rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);

        return () => {
          ro.disconnect();
          io.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("touchstart", onTouchStart);
          window.removeEventListener("touchmove", onTouchMove);
          if (rafId !== null) cancelAnimationFrame(rafId);
          gl.deleteProgram(trailProg);
          gl.deleteProgram(sceneProg);
          gl.deleteBuffer(quadBuf);
        };
      } catch {
        if (!cancelled) {
          setFallbackActive(true);
          onLoadProgressRef.current(100);
          onSceneReadyRef.current();
        }
      }
      return undefined;
    };

    let cleanupInner: (() => void) | undefined;
    init().then((fn) => {
      cleanupInner = fn;
    });

    return () => {
      cancelled = true;
      cleanupInner?.();
      for (const tex of texturesToClean) gl.deleteTexture(tex);
      for (const fbo of fbosToClean) gl.deleteFramebuffer(fbo);
    };
  }, []);

  if (fallbackActive) {
    return (
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-athlete-cutout.png"
          alt="WELFIT GYM Athlete"
          className="h-[92vh] w-auto object-contain object-bottom"
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive WebGL dual-athlete depth-parallax scene"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    />
  );
}
