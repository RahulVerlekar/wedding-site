import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const canvas = document.getElementById("hero-3d-canvas");
const heroEl = document.getElementById("top");

if (canvas && heroEl) {
  init3DHero().catch(() => {
    // Graceful fallback to 2D CSS hero images if WebGL or Three.js fails
  });
}

async function init3DHero() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.set(0, 0, 2.35);

  const loader = new THREE.TextureLoader();
  const loadTex = (url) =>
    new Promise((resolve, reject) => {
      loader.load(
        url,
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          resolve(tex);
        },
        undefined,
        reject
      );
    });

  const [texArt, texReal, texDepth] = await Promise.all([
    loadTex("assets/hero-dev-art.jpg"),
    loadTex("assets/hero-dev-real.jpg"),
    loadTex("assets/hero-depth.jpg"),
  ]);

  texArt.colorSpace = THREE.SRGBColorSpace;
  texReal.colorSpace = THREE.SRGBColorSpace;

  const uniforms = {
    uTexArt: { value: texArt },
    uTexReal: { value: texReal },
    uTexDepth: { value: texDepth },
    uReveal: { value: 0 },
    uNightMix: { value: 0 },
    uTime: { value: 0 },
    uDepthStrength: { value: 0.16 },
    uContainerAspect: { value: 1.6 },
    uImageAspect: { value: (texArt.image?.width || 16) / (texArt.image?.height || 9) },
    uObjPos: { value: new THREE.Vector2(0.5, 0.34) },
    uHerPos: { value: new THREE.Vector2(0.545, 0.45) },
  };

  const vertexShader = /* glsl */ `
    uniform sampler2D uTexDepth;
    uniform float uDepthStrength;
    uniform float uContainerAspect;
    uniform float uImageAspect;
    uniform vec2 uObjPos;

    varying vec2 vCoverUv;
    varying float vDepth;

    vec2 getCoverUv(vec2 uv) {
      vec2 scale = vec2(1.0);
      if (uContainerAspect > uImageAspect) {
        scale.y = uImageAspect / uContainerAspect;
      } else {
        scale.x = uContainerAspect / uImageAspect;
      }
      return (uv - uObjPos) * scale + uObjPos;
    }

    void main() {
      vec2 coverUv = getCoverUv(uv);
      vCoverUv = coverUv;
      vec2 texel = vec2(0.0045, 0.0045);
      float d0 = texture2D(uTexDepth, clamp(coverUv, 0.001, 0.999)).r;
      float d1 = texture2D(uTexDepth, clamp(coverUv + vec2(texel.x, 0.0), 0.001, 0.999)).r;
      float d2 = texture2D(uTexDepth, clamp(coverUv - vec2(texel.x, 0.0), 0.001, 0.999)).r;
      float d3 = texture2D(uTexDepth, clamp(coverUv + vec2(0.0, texel.y), 0.001, 0.999)).r;
      float d4 = texture2D(uTexDepth, clamp(coverUv - vec2(0.0, texel.y), 0.001, 0.999)).r;
      float depth = (d0 * 2.0 + d1 + d2 + d3 + d4) / 6.0;
      vDepth = depth;

      vec3 pos = position;
      pos.z += depth * uDepthStrength;

      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform sampler2D uTexArt;
    uniform sampler2D uTexReal;
    uniform float uReveal;
    uniform float uNightMix;
    uniform float uTime;
    uniform vec2 uHerPos;

    varying vec2 vCoverUv;
    varying float vDepth;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec2 uv = clamp(vCoverUv, 0.001, 0.999);
      vec3 artCol = texture2D(uTexArt, uv).rgb;
      vec3 realCol = texture2D(uTexReal, uv).rgb;
      vec3 dayCol = mix(artCol, realCol, clamp(uReveal, 0.0, 1.0));

      // Night transformation: moonlit sky, twinkling stars, and warm couple lantern glow
      float luma = dot(dayCol, vec3(0.299, 0.587, 0.114));
      float skyMask = 1.0 - smoothstep(0.04, 0.22, vDepth);

      // Cool midnight & silver-blue moonlight grade
      vec3 nightSky = mix(vec3(0.025, 0.042, 0.11), vec3(0.11, 0.17, 0.30), smoothstep(0.18, 0.85, luma));
      vec3 nightLand = mix(vec3(0.02, 0.03, 0.07), dayCol * vec3(0.42, 0.54, 0.78), 0.72);
      vec3 nightCol = mix(nightLand, nightSky, skyMask);

      // Procedural twinkling stars in the night sky
      if (uNightMix > 0.01 && skyMask > 0.15) {
        vec2 starGrid = floor(uv * vec2(160.0, 90.0));
        vec2 starLocal = fract(uv * vec2(160.0, 90.0)) - 0.5;
        float rnd = hash21(starGrid);
        if (rnd > 0.986) {
          float d = length(starLocal);
          float twinkle = 0.55 + 0.45 * sin(uTime * (2.0 + rnd * 4.0) + rnd * 40.0);
          float star = smoothstep(0.26, 0.02, d) * twinkle * skyMask;
          nightCol += vec3(0.88, 0.93, 1.0) * star * 1.15;
        }
      }

      // Warm golden lantern glow around Rahul & Varsha so they shine at night
      float distCouple = length((uv - uHerPos) * vec2(1.4, 1.0));
      float warmSpot = smoothstep(0.32, 0.04, distCouple) * smoothstep(0.35, 0.85, vDepth);
      nightCol = mix(nightCol, dayCol * vec3(0.95, 0.86, 0.75), warmSpot * 0.72);
      nightCol += vec3(0.96, 0.72, 0.44) * warmSpot * 0.08;

      vec3 finalCol = mix(dayCol, nightCol, clamp(uNightMix, 0.0, 1.0));
      gl_FragColor = vec4(finalCol, 1.0);
    }
  `;

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
  });

  // Subdivided 3D plane sized with overscan so camera parallax never shows edges
  const geometry = new THREE.PlaneGeometry(3.4, 2.1, 160, 90);
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  let width = 1280;
  let height = 800;

  function resize() {
    const rect = heroEl.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    uniforms.uContainerAspect.value = width / height;
    const isMobile = width <= 640;
    uniforms.uObjPos.value.set(isMobile ? 0.51 : 0.5, isMobile ? 0.38 : 0.34);

    // Fit plane cleanly to frustum at z=0 with 12% overscan for parallax
    const vFov = (camera.fov * Math.PI) / 180;
    const planeH = 2 * Math.tan(vFov / 2) * camera.position.z * 1.12;
    const planeW = planeH * camera.aspect;
    mesh.scale.set(planeW / 3.4, planeH / 2.1, 1);
  }

  resize();
  window.addEventListener("resize", resize);
  document.body.classList.add("has-3d");

  let smoothNx = 0;
  let smoothNy = 0;
  let nightCurrent = 0;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function render(nowMs) {
    const t = nowMs * 0.001;
    const state = window.__heroState || { reveal: 0, mood: "calm", nx: 0, ny: 0, manualNight: null };

    uniforms.uTime.value = t;
    uniforms.uReveal.value = state.reveal;

    // Day vs Night target: manual toggle overrides, otherwise mood-lonely drifts to starry night
    let targetNight = 0;
    if (state.manualNight !== null) {
      targetNight = state.manualNight ? 1 : 0;
    } else if (state.mood === "lonely") {
      targetNight = 0.85;
    }

    nightCurrent += (targetNight - nightCurrent) * 0.035;
    uniforms.uNightMix.value = nightCurrent;

    // Update pill UI if auto-transitioning with lyrics
    if (state.manualNight === null) {
      const isNightNow = nightCurrent > 0.45;
      document.body.classList.toggle("is-night", isNightNow);
    }

    // Smooth 3D camera parallax (mouse + gentle breathing drift)
    const driftX = reducedMotion ? 0 : Math.sin(t * 0.45) * 0.035;
    const driftY = reducedMotion ? 0 : Math.cos(t * 0.35) * 0.022;
    const targetX = (reducedMotion ? 0 : state.nx * 0.11) + driftX;
    const targetY = (reducedMotion ? 0 : -state.ny * 0.065) + driftY;

    smoothNx += (targetX - smoothNx) * 0.06;
    smoothNy += (targetY - smoothNy) * 0.06;

    camera.position.x = smoothNx;
    camera.position.y = smoothNy;
    camera.lookAt(0, 0, 0.12);

    renderer.render(scene, camera);
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}
