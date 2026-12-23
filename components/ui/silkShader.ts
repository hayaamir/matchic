export const vertexShader = `
attribute vec2 position;
attribute vec2 fabric; // x: across the ribbon, y: twist
uniform vec2 size;
varying vec2 weave;
void main() {
  weave = fabric;
  gl_Position = vec4(position.x / size.x * 2.0 - 1.0, 1.0 - position.y / size.y * 2.0, 0.0, 1.0);
}`;

// Satin: a broad sheen that slides across the ribbon as it twists, a narrow highlight
// on top of it, fine threads, and a soft shadow where the ribbon passes over itself.
export const fragmentShader = `
precision mediump float;
varying vec2 weave;
void main() {
  float across = weave.x;
  float twist = weave.y;
  float edge = abs(across);
  if (edge > 1.0) {
    float fade = max(0.0, 1.0 - (edge - 1.0) / 0.5);
    gl_FragColor = vec4(vec3(0.07, 0.015, 0.03) * 0.55 * fade * fade, 0.55 * fade * fade);
    return;
  }
  float turn = twist * 2.0 + across * 1.25;
  float sheen = 0.5 + 0.5 * sin(turn);
  float gloss = pow(max(0.0, sin(turn + 0.35 * across)), 14.0);
  float thread = sin(across * 95.0) * 0.006 + sin(across * 41.0 + 1.7) * 0.006;
  float round = 1.0 - 0.34 * edge * edge * edge;
  vec3 deep = vec3(0.33, 0.09, 0.15);
  vec3 rose = vec3(0.76, 0.40, 0.44);
  vec3 blush = vec3(0.97, 0.76, 0.72);
  vec3 color = mix(deep, rose, smoothstep(0.0, 0.62, sheen));
  color = mix(color, blush, smoothstep(0.55, 1.0, sheen) * 0.72);
  color = (color + gloss * vec3(0.30, 0.26, 0.24) + thread) * round;
  float alpha = 1.0 - smoothstep(0.985, 1.0, edge);
  gl_FragColor = vec4(color * alpha, alpha);
}`;
