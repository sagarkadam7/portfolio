// Everything the hotel needs from the graphics card. Light is baked, so a pixel is one lookup
// into the light map, a little material grain, and one highlight from the room's main lamp.
export const MATERIALS = 128;
export const MOVERS = 40;

const FRAME = `
layout(std140) uniform Frame {
  mat4 uView;
  vec4 uEye;      // xyz, time
  vec4 uBox;      // lowest corner, size
  vec4 uScale;    // brightest value of each light pass
  vec4 uSky;      // colour of each light pass, exposure in uSky.a
  vec4 uLamp;
  vec4 uAlarm;
  vec4 uSun;
  vec4 uPaneTop;
  vec4 uPaneLow;
  vec4 uZone[16];  // lamps, highlight, glow, spare
  vec4 uPoint[16]; // the main lamp of each room
  vec4 uTint[${MATERIALS}];
  vec4 uMove[${MOVERS * 2}];
};`;

// The film curve and the colour grade are worked out once, in engine.js, and looked up here.
const TONE = `
precision mediump sampler3D;
uniform sampler3D uFilm;
vec3 tone(vec3 c) { return texture(uFilm, c / (c + 0.25) * 0.96875 + 0.015625).rgb; }
float dither() { return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5; }`;

const LIGHT = `
vec3 lit(vec4 l, float lamps) {
  l *= l * uScale;
  return l.x * uSky.rgb + l.y * lamps * uLamp.rgb + l.z * uAlarm.rgb + l.w * uSun.rgb;
}`;

export const world = {
  vertex: (moving, mapped) => `#version 300 es
precision highp float;
precision highp int;
${FRAME}
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 aLight;
layout(location=3) in uvec4 aMat;
out highp vec3 vPos;
out mediump vec3 vNormal;
out ${mapped ? "highp vec2" : "mediump vec4"} vLight;
flat out mediump vec4 vTint;
flat out mediump vec4 vZone;
flat out mediump vec4 vFeel;                                        // grain size, grain strength, polish, kind
flat out highp vec3 vPoint;
// plaster, polished, brass, glow, wood, window, cut edge, leaves, cloth, stone
const vec3 FEEL[10] = vec3[10](vec3(1.1, 0.16, 0.0), vec3(0.4, 0.14, 0.42), vec3(0.6, 0.1, 1.0), vec3(0.0), vec3(1.0, 1.0, 0.2), vec3(0.0), vec3(1.1, 0.08, 0.0), vec3(${mapped ? "0.36" : "1.3"}, 0.9, 0.0), vec3(6.0, 0.34, 0.0), vec3(2.1, 0.5, 0.0));
void main() {
  vec3 p = aPos * uBox.w + uBox.xyz;
  vec3 n = aNormal;
  vTint = uTint[aMat.x];
  vZone = uZone[aMat.y];
  vPoint = uPoint[aMat.y].xyz;
  int kind = int(vTint.a + 0.5);
  vFeel = vec4(FEEL[kind], vTint.a);
  if (kind == 4 && n.z > 0.7) vFeel.z = 0.34;
  ${
    moving
      ? `
  vec4 a = uMove[aMat.z * 2u], b = uMove[aMat.z * 2u + 1u];
  float turn = b.w;
  if (turn != 0.0) {
    p -= b.xyz;
    if (turn > 10.0) {                                              // hinged like a door
      float c = cos(turn - 20.0), s = sin(turn - 20.0);
      mat2 r = mat2(c, s, -s, c);
      p.xy = r * p.xy; n.xy = r * n.xy;
    } else {                                                        // turning like a clock hand
      float c = cos(turn), s = sin(turn);
      mat2 r = mat2(c, s, -s, c);
      p.xz = r * p.xz; n.xz = r * n.xz;
    }
    p += b.xyz;
  }
  p += a.xyz;
  vZone.w += a.w;`
      : ""
  }
  if (kind == 3) vTint.rgb *= vZone.z;
  if (kind == 5) {
    float high = p.z > 9.0 ? (p.z - 9.4) / 2.6 : fract(p.z / 3.7 + 0.4) * 1.3 - 0.25;
    vZone.x = clamp(high, 0.0, 1.0);
  }
  vPos = p;
  vNormal = n;
  vLight = aLight${mapped ? ".xy" : ""};
  gl_Position = uView * vec4(p, 1.0);
}`,
  fragment: (mapped) => `#version 300 es
precision highp float;
precision highp int;
${FRAME}
uniform sampler2D uMap;
uniform sampler2D uGrain;
in highp vec3 vPos;
in mediump vec3 vNormal;
in ${mapped ? "highp vec2" : "mediump vec4"} vLight;
flat in mediump vec4 vTint;
flat in mediump vec4 vZone;
flat in mediump vec4 vFeel;
flat in highp vec3 vPoint;
out vec4 colour;
${TONE}
${LIGHT}
void main() {
  // Every lookup happens up here: drivers run a lookup inside a branch whether the branch is taken or not.
  int kind = int(vFeel.w + 0.5);
  vec3 c = vTint.rgb;
  vec3 s = abs(vNormal);
  bool top = s.z > 0.7;
  vec2 q = top ? vPos.xy : s.y > s.x ? vPos.xz : vPos.yz;
  bool wood = kind == 4;
  float shade = 0.5;
  ${
    mapped
      ? `float across = vPos.y * 6.9;
  float w = fwidth(across);
  float row = floor(across);
  if (wood && top) shade = fract(sin(row * 12.9 + floor(vPos.x * 0.53 + fract(row * 0.618) * 3.0) * 78.2) * 437.5);`
      : ""
  }
  vec4 grain = texture(uGrain, wood ? (top ? q : q.yx) * vec2(0.21, 1.7) + shade * 7.0 : q * vFeel.x);
  vec3 l = lit(${mapped ? "texture(uMap, vLight)" : "vLight"}, vZone.x);
  if (wood) {
    c *= (0.78 + 0.26 * shade) * (0.72 + 0.56 * grain.g);
    ${
      mapped
        ? `if (top) {
      float edge = fract(across);
      c *= 1.0 - 0.5 * clamp(1.0 - w * 2.5, 0.0, 1.0) * (1.0 - smoothstep(0.0, w * 1.4 + 0.03, min(edge, 1.0 - edge)));
    }`
        : ""
    }
  } else c *= 1.0 + (grain.r - 0.5) * vFeel.y;
  if (kind == 6) l = l * 0.5 + uSky.rgb * 0.1 + uPaneLow.a * vec3(1.0, 0.93, 0.8);   // where the saw went through
  ${mapped ? "if (kind == 7) c *= 0.66 + 0.68 * grain.b;" : ""}
  if (vFeel.z > 0.0) {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(uEye.xyz - vPos);
    vec3 r = reflect(-v, n);
    float spot = max(dot(r, normalize(vPoint - vPos)), 0.0);
    spot *= spot; spot *= spot; spot *= spot; spot *= spot; spot *= spot;
    if (kind == 2) {                                                // brass: dark and bright bands of the room
      float band = abs(fract(r.x * 0.64 + r.z * 0.54) * 2.0 - 1.0);
      c = mix(c * 0.5, c * 1.7 + 0.12, smoothstep(0.25, 0.95, band * 0.55 + r.z * 0.32 + 0.3)) * l + l * spot * vZone.y * 2.2;
    } else {
      float rim = 1.0 - clamp(dot(n, v), 0.0, 1.0);
      rim *= rim;
      c = c * l + l * vFeel.z * (spot * vZone.y * 2.0 + rim * rim * 0.55);
    }
  } else if (kind == 5) c = mix(uPaneLow.rgb, uPaneTop.rgb, vZone.x);
  else if (kind != 3) c *= l;
  colour = vec4(tone(c * (1.0 + vZone.w) * uSky.a) + dither() * 0.0045, 1.0);
}`,
};

export const people = {
  vertex: `#version 300 es
precision highp float;
precision highp int;
${FRAME}
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec2 aPart;                                   // limb, piece of clothing
layout(location=3) in vec4 iPlace;                                  // x, y, z, heading
layout(location=4) in vec4 iPose;                                   // step, stride, sitting, height
layout(location=5) in vec4 iMore;                                   // arms up, lean, room, brightness
layout(location=6) in uvec4 iWear;                                  // skin, hair, top, bottom
layout(location=7) in vec4 iUp;
layout(location=8) in vec4 iFront;
layout(location=9) in vec4 iLeft;
layout(location=10) in vec4 iRight;
out mediump vec3 vTint;
out mediump vec4 vLight;
out mediump vec3 vNormal;
out highp vec3 vPos;
flat out mediump vec4 vZone;
void bend(inout vec3 p, inout vec3 n, float y, float z, float a) {
  float c = cos(a), s = sin(a);
  mat2 m = mat2(c, s, -s, c);
  p.yz = m * (p.yz - vec2(y, z)) + vec2(y, z);
  n.yz = m * n.yz;
}
void main() {
  vec3 p = aPos, n = aNormal;
  int part = int(aPart.x + 0.5);
  float side = (part == 2 || part == 3 || part == 8 || part == 9) ? 1.0 : -1.0;
  float swing = sin(iPose.x) * side * iPose.y;
  float sit = iPose.z;
  float up = iMore.x;
  if (part >= 2 && part <= 5) {
    float knee = max(0.0, cos(iPose.x) * side) * 1.15 * iPose.y;
    if (part == 3 || part == 5) bend(p, n, 0.0, 0.5, knee + sit * 1.5);
    bend(p, n, 0.0, 0.93, -swing * 0.62 - sit * 1.5);
  } else if (part >= 6) {
    if (part == 7 || part == 9) bend(p, n, 0.0, 1.13, -(0.18 + 0.75 * iPose.y + sit * 0.9) * (1.0 - up) - up * (0.35 + 0.3 * sin(uEye.w * 7.0 + iPlace.x)));
    bend(p, n, 0.0, 1.41, -swing * 0.75 - sit * 0.55 - up * 2.75);
  } else if (part == 1) {
    bend(p, n, 0.0, 1.5, iMore.y * -0.6);
  }
  if (part < 2 || part >= 6) bend(p, n, 0.0, 0.93, iMore.y + iPose.y * 0.1);
  p.z -= sit * 0.44;
  p.z += abs(cos(iPose.x)) * 0.045 * iPose.y;
  p *= iPose.w;
  float c = cos(iPlace.w), s = sin(iPlace.w);
  mat2 turn = mat2(c, s, -s, c);
  p.xy = turn * p.xy;
  n.xy = turn * n.xy;
  p += iPlace.xyz;
  vPos = p;
  vNormal = n;
  vec3 w = n * n;
  vec4 around = n.x < 0.0 ? iLeft : iRight;
  vec4 frontal = n.y < 0.0 ? iFront : iFront * 0.55;
  vLight = w.z * (n.z > 0.0 ? iUp : iUp * 0.45) + w.y * frontal + w.x * around;
  int slot = int(aPart.y + 0.5);
  uint wear = slot == 0 ? iWear.x : slot == 1 ? iWear.y : slot == 2 ? iWear.z : iWear.w;
  vTint = uTint[wear].rgb * (slot == 4 ? 0.28 : 1.0) * iMore.w;
  vZone = uZone[int(iMore.z + 0.5)];
  gl_Position = uView * vec4(p, 1.0);
}`,
  fragment: `#version 300 es
precision highp float;
precision highp int;
${FRAME}
in mediump vec3 vTint;
in mediump vec4 vLight;
in mediump vec3 vNormal;
in highp vec3 vPos;
flat in mediump vec4 vZone;
out vec4 colour;
${TONE}
${LIGHT}
void main() {
  vec3 l = lit(vLight, vZone.x);
  float rim = pow(1.0 - clamp(dot(normalize(vNormal), normalize(uEye.xyz - vPos)), 0.0, 1.0), 3.0);
  vec3 c = vTint * l * (1.0 + rim * 0.7);
  colour = vec4(tone(c * uSky.a * 1.1) + dither() * 0.0045, 1.0);
}`,
};

// Soft contact shadows, lamp halos, and marks on the floor: flat cards, blended.
export const cards = {
  vertex: `#version 300 es
precision highp float;
precision highp int;
${FRAME}
layout(location=0) in vec2 aCorner;
layout(location=1) in vec4 iPlace;                                  // centre, size
layout(location=2) in vec4 iTint;                                   // colour, strength
layout(location=3) in vec4 iShape;                                  // 0 faces us / 1 lies flat, stretch, turn, softness
out mediump vec2 vAt;
out mediump vec4 vTint;
out mediump float vSoft;
void main() {
  vAt = aCorner;
  vTint = iTint;
  vSoft = iShape.w;
  vec3 p = iPlace.xyz;
  if (iShape.x > 0.5) {
    float c = cos(iShape.z), s = sin(iShape.z);
    p.xy += mat2(c, s, -s, c) * (aCorner * vec2(iPlace.w * iShape.y, iPlace.w));
    gl_Position = uView * vec4(p, 1.0);
  } else {
    vec3 out3 = normalize(uEye.xyz - p);
    vec3 side = normalize(cross(vec3(0.0, 0.0, 1.0), out3));
    vec3 up = cross(out3, side);
    p += out3 * 0.22 + (side * aCorner.x * iShape.y + up * aCorner.y) * iPlace.w;
    gl_Position = uView * vec4(p, 1.0);
  }
}`,
  fragment: `#version 300 es
precision mediump float;
in mediump vec2 vAt;
in mediump vec4 vTint;
in mediump float vSoft;
out vec4 colour;
void main() {
  float d = clamp(1.0 - length(vAt), 0.0, 1.0);
  float a = vSoft > 1.5 ? smoothstep(0.0, 0.12, d) * (1.0 - smoothstep(0.14, 0.3, d)) : pow(d, 1.0 + vSoft * 2.4);
  colour = vec4(vTint.rgb * vTint.a * a, 0.0) + vec4(0.0, 0.0, 0.0, vTint.r + vTint.g + vTint.b == 0.0 ? vTint.a * a : 0.0);
}`,
};

// Signs, labels, the price list: one drawn sheet, cut into pieces.
export const prints = {
  vertex: `#version 300 es
precision highp float;
precision highp int;
${FRAME}
layout(location=0) in vec3 aPos;
layout(location=1) in vec2 aUv;
layout(location=2) in vec4 aLight;
layout(location=3) in uvec4 aMat;                                   // room, moving part + 1, shines
out mediump vec2 vUv;
out mediump vec4 vLight;
flat out mediump vec4 vZone;
flat out mediump float vShine;
void main() {
  vec3 p = aPos * uBox.w + uBox.xyz;
  vZone = uZone[aMat.x];
  if (aMat.y > 0u) {
    vec4 a = uMove[(aMat.y - 1u) * 2u], b = uMove[(aMat.y - 1u) * 2u + 1u];
    float c = cos(b.w), s = sin(b.w);
    p -= b.xyz;
    p.xz = mat2(c, s, -s, c) * p.xz;
    p += b.xyz + a.xyz;
    vZone.w += a.w;
  }
  vUv = aUv;
  vLight = aLight;
  vShine = float(aMat.z);
  gl_Position = uView * vec4(p, 1.0);
}`,
  fragment: `#version 300 es
precision highp float;
precision highp int;
${FRAME}
uniform sampler2D uSheet;
in mediump vec2 vUv;
in mediump vec4 vLight;
flat in mediump vec4 vZone;
flat in mediump float vShine;
out vec4 colour;
${TONE}
${LIGHT}
void main() {
  vec4 t = texture(uSheet, vUv);
  if (t.a < 0.004) discard;
  vec3 ink = pow(t.rgb / max(t.a, 0.01), vec3(2.2));
  vec3 l = vShine > 0.5 ? vec3(1.6) : lit(vLight, vZone.x) * (1.0 + vZone.w);
  colour = vec4(tone(ink * l * uSky.a) * t.a, t.a);
}`,
};

// The wire that joins the five systems.
export const wire = {
  vertex: `#version 300 es
precision highp float;
precision highp int;
${FRAME}
layout(location=0) in vec3 aPos;
layout(location=1) in float aRun;
out mediump float vRun;
void main() {
  vRun = aRun;
  gl_Position = uView * vec4(aPos, 1.0);
}`,
  fragment: `#version 300 es
precision highp float;
uniform vec4 uPulse;                                                // head, tail length, all on, brightness
uniform vec3 uHue;
in mediump float vRun;
out vec4 colour;
void main() {
  float behind = uPulse.x - vRun;
  float lit = step(0.0, behind) * 0.42 + uPulse.z;
  float head = behind >= 0.0 ? exp(-behind / uPulse.y) : exp(behind * 9.0);
  vec3 brass = vec3(0.33, 0.25, 0.15);
  colour = vec4(brass * uPulse.w + uHue * (lit + head * 1.4), 1.0);
}`,
};

export const backdrop = {
  vertex: `#version 300 es
out highp vec2 vAt;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vAt = p;
  gl_Position = vec4(p, 0.99999, 1.0);
}`,
  fragment: `#version 300 es
precision highp float;
uniform vec3 uTop, uMid, uLow, uFloor;
uniform vec4 uGlow;                                                 // where on screen, how tall
in highp vec2 vAt;
out vec4 colour;
void main() {
  float y = (vAt.y - uGlow.y) / uGlow.w;
  vec3 c = mix(uMid, uTop, smoothstep(0.0, 1.0, y));
  float warm = exp(-y * y * 9.0) * exp(-pow((vAt.x - uGlow.x) / uGlow.z, 2.0));
  c = mix(c, uLow, warm);
  c = mix(uFloor, c, smoothstep(-0.42, 0.06, y));
  colour = vec4(c + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.008, 1.0);
}`,
};
