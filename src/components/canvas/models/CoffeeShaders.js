import * as THREE from 'three';

/**
 * Procedural crema + progressive rosetta / heart latte art shader.
 * uArtType: 0 = pure crema, 1 = rosetta, 2 = heart
 */
export function createLatteSurfaceMaterial({ artProgress = 1, artType = 1 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uArtProgress: { value: artProgress },
      uArtType: { value: artType },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        float r = length(uv - 0.5);
        p.z += sin(r * 16.0 - uTime * 1.4) * 0.0025 * (1.0 - smoothstep(0.35, 0.5, r));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uArtProgress;
      uniform float uArtType;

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

      void main() {
        vec2 uv = (vUv - 0.5) * 2.0;
        float r = length(uv);
        if (r > 1.0) discard;

        // Crema base with micro-bubble noise & subtle tiger flecking
        float n1 = noise(uv * 10.0 + uTime * 0.05);
        float n2 = noise(uv * 28.0);
        vec3 cremaDark = vec3(0.36, 0.19, 0.09);
        vec3 cremaMid = vec3(0.67, 0.42, 0.21);
        vec3 cremaGold = vec3(0.87, 0.69, 0.44);
        vec3 milkWhite = vec3(0.96, 0.91, 0.83);

        vec3 base = mix(cremaMid, cremaGold, smoothstep(0.25, 0.8, n1));
        base = mix(base, cremaDark, smoothstep(0.75, 0.95, n2) * 0.45);

        float pattern = 0.0;

        if (uArtType > 0.5 && uArtType < 1.5) {
          // Rosetta pattern: symmetric leaf lobes + central stem
          float yNorm = clamp((uv.y + 0.65) / 1.3, 0.0, 1.0);
          float reveal = smoothstep(yNorm - 0.14, yNorm + 0.02, uArtProgress);

          float leafFreq = 11.0;
          float widthEnv = sin(yNorm * 3.14159) * 0.52;
          float wiggle = sin(uv.y * 22.0) * 0.045;
          float xDist = abs(uv.x + wiggle);
          float leafWave = 0.5 + 0.5 * cos(uv.y * leafFreq * 3.14159 - abs(uv.x) * 6.0);
          float leaves = smoothstep(widthEnv, widthEnv - 0.14, xDist) * smoothstep(0.32, 0.72, leafWave);

          // Top heart finial
          vec2 hUv = (uv - vec2(0.0, 0.38)) * 3.6;
          hUv.y -= sqrt(abs(hUv.x)) * 0.55;
          float topHeart = 1.0 - smoothstep(0.55, 0.72, length(hUv));

          // Central draw stem
          float stemMask = (1.0 - smoothstep(0.015, 0.055, abs(uv.x))) * smoothstep(-0.62, 0.52, uv.y) * step(uv.y, 0.54);
          float stemReveal = smoothstep(0.72, 1.0, uArtProgress);

          pattern = max(leaves * reveal, topHeart * smoothstep(0.6, 0.95, uArtProgress));
          pattern = max(pattern, stemMask * stemReveal);
        } else if (uArtType >= 1.5) {
          // Classic poured heart
          vec2 p = uv * 1.45;
          p.y += 0.12;
          p.y -= sqrt(abs(p.x)) * 0.52;
          float d = length(p);
          float heart = 1.0 - smoothstep(0.52 * uArtProgress, 0.62 * max(uArtProgress, 0.05), d);
          float innerRing = 1.0 - smoothstep(0.32 * uArtProgress, 0.42 * max(uArtProgress, 0.05), d);
          pattern = clamp(heart * 0.85 + innerRing * 0.25, 0.0, 1.0) * smoothstep(0.02, 0.18, uArtProgress);
        }

        // Rim meniscus darkening
        float rim = smoothstep(0.84, 1.0, r);
        vec3 col = mix(base, milkWhite, pattern * 0.92);
        col = mix(col, cremaDark * 0.85, rim * 0.42);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createSteamMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.32 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        float sway = sin(uv.y * 4.5 - uTime * 1.35 + position.x * 2.0) * 0.11 * uv.y;
        p.x += sway;
        p.z += cos(uv.y * 3.8 - uTime * 1.05) * 0.07 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec2 uv = vUv;
        float n = noise(vec2(uv.x * 3.5, uv.y * 4.0 - uTime * 0.85));
        float n2 = noise(vec2(uv.x * 7.0 + 1.3, uv.y * 7.0 - uTime * 1.35));
        float wisp = smoothstep(0.32, 0.78, n * 0.65 + n2 * 0.35);

        float horizFade = smoothstep(0.0, 0.35, uv.x) * (1.0 - smoothstep(0.65, 1.0, uv.x));
        float vertFade = smoothstep(0.0, 0.22, uv.y) * (1.0 - smoothstep(0.55, 1.0, uv.y));
        float alpha = wisp * horizFade * vertFade * uOpacity;

        vec3 warmSteam = mix(vec3(0.95, 0.88, 0.78), vec3(0.89, 0.72, 0.47), 0.25);
        gl_FragColor = vec4(warmSteam, alpha);
      }
    `,
  });
}

export function createSplashMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying float vWave;
      uniform float uTime;
      uniform float uProgress;
      void main() {
        vUv = uv;
        vec3 p = position;
        float angle = atan(p.z, p.x);
        float crown = sin(angle * 7.0 + uTime * 2.0) * 0.08 + cos(angle * 11.0 - uTime * 1.4) * 0.04;
        p.y += crown * uv.y * uProgress;
        float flare = 1.0 + uv.y * 0.35 * uProgress;
        p.xz *= flare;
        vWave = crown;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying float vWave;
      uniform float uProgress;
      void main() {
        float fade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
        vec3 amber = vec3(0.75, 0.48, 0.24);
        vec3 gold = vec3(0.92, 0.76, 0.51);
        vec3 col = mix(amber, gold, clamp(vUv.y + vWave * 2.0, 0.0, 1.0));
        gl_FragColor = vec4(col, fade * 0.72 * uProgress);
      }
    `,
  });
}

export function createFlameMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.x += sin(uTime * 12.0 + uv.y * 6.0) * 0.03 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;
      void main() {
        float flicker = 0.78 + 0.22 * sin(uTime * 18.0 + vUv.x * 20.0);
        float vertical = (1.0 - smoothstep(0.25, 1.0, vUv.y)) * smoothstep(0.0, 0.15, vUv.y);
        vec3 blueCore = vec3(0.32, 0.62, 1.0);
        vec3 amberTip = vec3(1.0, 0.56, 0.16);
        vec3 col = mix(blueCore, amberTip, smoothstep(0.15, 0.65, vUv.y));
        gl_FragColor = vec4(col, vertical * flicker * 0.85 * uIntensity);
      }
    `,
  });
}

export function createPourStreamMaterial(baseColor = '#c07a3e', highlightColor = '#f3d29b') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uHighlightColor: { value: new THREE.Color(highlightColor) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uBaseColor;
      uniform vec3 uHighlightColor;
      void main() {
        float flow = sin(vUv.y * 24.0 + uTime * 14.0) * 0.5 + 0.5;
        vec3 col = mix(uBaseColor, uHighlightColor, flow * 0.45);
        float edge = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));
        gl_FragColor = vec4(col, edge * 0.94 * uOpacity);
      }
    `,
  });
}
