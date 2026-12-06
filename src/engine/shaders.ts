export const VOXEL_VERTEX_SHADER = `#version 300 es
precision highp float;

// Per-vertex mesh attributes
layout(location = 0) in vec3 aVertPos;
layout(location = 1) in vec3 aVertNorm;
layout(location = 2) in float aFaceTag;

// Per-instance dual-state morph attributes
layout(location = 3) in vec4 aFromPosZ;   // x, y, baseZ, cellSize
layout(location = 4) in vec4 aFromColor;  // r, g, b, a
layout(location = 5) in vec4 aFromMeta;   // ao, edge, seed, sizeWeight

layout(location = 6) in vec4 aToPosZ;
layout(location = 7) in vec4 aToColor;
layout(location = 8) in vec4 aToMeta;

uniform sampler2D uFluidTex;
uniform mat4 uViewProj;
uniform mat3 uModelRot;
uniform vec2 uExtentScale;
uniform float uTime;
uniform float uMorphProgress;
uniform float uMorphActive;
uniform float uFlowAmplitude;
uniform float uDepthScale;
uniform float uGap;
uniform float uBloomPulse;
uniform vec2 uBloomCenter;

out vec3 vColor;
out float vAlpha;
out vec3 vNormal;
out vec3 vViewPos;
out float vAo;
out float vFaceTag;
out float vEnergy;
out float vMorphGlow;

float smootherstep(float e0, float e1, float x) {
  float t = clamp((x - e0) / max(0.0001, e1 - e0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

// Analytical 2D curl-like ribbon flow for artful liquid morph trajectories
vec2 morphCurl(vec2 p, float t, float seed) {
  float a = p.x * 3.1 + t * 2.4 + seed * 3.14;
  float b = p.y * 3.1 - t * 2.1 - seed * 2.31;
  return vec2(sin(b) + 0.55 * cos(a * 1.4), -cos(a) + 0.55 * sin(b * 1.4));
}

void main() {
  // Staggered spatial + seed morph timing so voxels glide in cohesive liquid ribbons
  float waveOrder = clamp((aFromPosZ.x * 0.25 + aToPosZ.y * 0.25 + 0.5) * 0.55 + aFromMeta.z * 0.45, 0.0, 1.0);
  float delay = waveOrder * 0.34;
  float localT = uMorphActive > 0.5 ? smootherstep(delay, delay + 0.66, uMorphProgress) : 1.0;

  vec4 posZ = mix(aFromPosZ, aToPosZ, localT);
  vec4 col = mix(aFromColor, aToColor, localT);
  vec4 meta = mix(aFromMeta, aToMeta, localT);

  // Liquid morph ribbon arc: lifts in Z and curls organically mid-flight
  float arc = sin(3.14159265 * localT) * uMorphActive;
  vec2 ribbonOffset = morphCurl(posZ.xy, uTime * 0.55, meta.z) * arc * 0.28;
  float arcLift = arc * 0.36;

  vec2 baseXY = posZ.xy + ribbonOffset;

  // Sample 2D Navier-Stokes + wave texture (normalized UV in [0..1])
  vec2 uv = clamp(baseXY * 0.5 / max(vec2(0.35), uExtentScale) + 0.5, 0.01, 0.99);
  vec4 fluid = texture(uFluidTex, uv);
  vec2 fVel = (fluid.rg - 0.5) * 2.4;
  float fWave = (fluid.b - 0.5) * 2.0;
  float fCurl = (fluid.a - 0.5) * 2.0;

  float speed = length(fVel);
  float amp = uFlowAmplitude;

  // Viscous lateral drift & silky vertical undulation
  vec2 liquidXY = baseXY + fVel * (0.045 * amp);
  float breath = sin(uTime * 1.35 + baseXY.x * 2.6 + baseXY.y * 2.1 + meta.z * 2.2) * (0.016 * amp);

  // Radial bloom ripple wave
  float bloomDist = length(uv - uBloomCenter);
  float bloomRing = exp(-pow((bloomDist - (1.0 - uBloomPulse) * 0.65) * 7.5, 2.0)) * uBloomPulse;

  float cell = posZ.w;
  float xyScale = cell * max(0.35, 1.0 - uGap) * (1.0 + arc * 0.22 + bloomRing * 0.14);
  float heightScale = max(0.035, (posZ.z * uDepthScale + 0.03) * 0.34 + fWave * 0.14 * amp + breath + arcLift + bloomRing * 0.16);

  // Liquid surface tilt based on local velocity & curl so specular highlights ripple across the surface
  float tiltX = clamp(-fVel.y * 0.22 * amp - fCurl * 0.10 * amp, -0.45, 0.45);
  float tiltY = clamp(fVel.x * 0.22 * amp + fCurl * 0.10 * amp, -0.45, 0.45);

  vec3 localP = vec3(
    aVertPos.x * xyScale,
    aVertPos.y * xyScale,
    aVertPos.z * heightScale
  );

  // Subtle tilt around voxel base before translating to world
  vec3 tiltedP = vec3(
    localP.x + localP.z * tiltY,
    localP.y - localP.z * tiltX,
    localP.z
  );

  vec3 tiltedN = normalize(vec3(
    aVertNorm.x + aVertNorm.z * tiltY * 1.4,
    aVertNorm.y - aVertNorm.z * tiltX * 1.4,
    aVertNorm.z
  ));

  vec3 worldCenter = vec3(liquidXY, 0.0);
  vec3 worldPos = uModelRot * (worldCenter + tiltedP);
  vec3 worldNorm = normalize(uModelRot * tiltedN);

  vColor = col.rgb;
  vAlpha = col.a * (1.0 - arc * 0.12);
  vNormal = worldNorm;
  vViewPos = worldPos;
  vAo = meta.x;
  vFaceTag = aFaceTag;
  vEnergy = clamp(speed * 0.85 + abs(fWave) * 0.55 + bloomRing * 0.9, 0.0, 1.5);
  vMorphGlow = arc;

  gl_Position = uViewProj * vec4(worldPos, 1.0);
}
`;

export const VOXEL_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;
in vec3 vNormal;
in vec3 vViewPos;
in float vAo;
in float vFaceTag;
in float vEnergy;
in float vMorphGlow;

uniform float uSpecular;
uniform float uTime;

out vec4 fragColor;

void main() {
  if (vAlpha < 0.02) discard;

  vec3 N = normalize(vNormal);
  vec3 V = normalize(vec3(0.0, 0.0, 4.2) - vViewPos);

  // Key light (warm cream-gold from upper-left front)
  vec3 L1 = normalize(vec3(-0.55, 0.68, 0.92));
  // Rim/fill light (mystical violet-indigo from lower-right)
  vec3 L2 = normalize(vec3(0.75, -0.58, 0.45));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);

  // Preserve crisp original artwork legibility on the front cap while giving side walls rich 2.5D depth
  float isSide = 1.0 - smoothstep(0.25, 0.75, vFaceTag);
  vec3 sideTint = mix(vColor, vColor * vec3(0.56, 0.48, 0.72), 0.58);
  vec3 albedo = mix(vColor, sideTint, isSide);

  vec3 keyLight = vec3(1.04, 0.98, 0.91) * (0.42 + 0.64 * diff1);
  vec3 rimLight = vec3(0.52, 0.36, 0.95) * (0.22 * diff2);
  vec3 lit = albedo * (keyLight + rimLight) * mix(0.68, 1.0, vAo);

  // Silk-like specular sheen on bevel shoulders & liquid crests
  vec3 H1 = normalize(L1 + V);
  float ndoth = max(dot(N, H1), 0.0);
  float specPow = mix(18.0, 38.0, vFaceTag);
  float spec = pow(ndoth, specPow) * uSpecular * (0.28 + 0.55 * (1.0 - abs(vFaceTag - 0.55) * 1.4));
  lit += vec3(1.0, 0.91, 0.78) * spec;

  // Subtle flowstate iridescent coral-gold & violet highlight on energized fluid crests & morph arcs
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  vec3 crestTint = mix(vec3(0.62, 0.38, 1.0), vec3(1.0, 0.46, 0.34), 0.5 + 0.5 * sin(uTime * 0.9 + vViewPos.x * 3.0));
  lit += crestTint * (fresnel * 0.22 * (0.4 + vEnergy) + vMorphGlow * 0.24);

  // Premultiplied alpha output eliminates dark edge halos against any webpage background
  float a = clamp(vAlpha, 0.0, 1.0);
  fragColor = vec4(lit * a, a);
}
`;

export const STARDUST_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aMote; // x, y, size, phase
layout(location = 1) in vec3 aMoteColor;

uniform mat4 uViewProj;
uniform mat3 uModelRot;
uniform float uPixelRatio;
uniform float uMoteAlpha;
uniform float uTime;

out vec3 vColor;
out float vAlpha;

void main() {
  vec3 pos = uModelRot * vec3(aMote.xy, 0.14 + 0.06 * sin(uTime * 1.5 + aMote.w));
  gl_Position = uViewProj * vec4(pos, 1.0);
  float twinkle = 0.55 + 0.45 * sin(uTime * 2.2 + aMote.w * 6.283);
  gl_PointSize = aMote.z * uPixelRatio * (0.85 + 0.35 * twinkle);
  vColor = aMoteColor;
  vAlpha = uMoteAlpha * twinkle;
}
`;

export const STARDUST_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;

out vec4 fragColor;

void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float r2 = dot(c, c) * 4.0;
  if (r2 >= 1.0) discard;
  float halo = exp(-r2 * 3.2) * (1.0 - r2);
  float a = halo * vAlpha;
  fragColor = vec4(vColor * a, a);
}
`;
