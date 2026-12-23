export const vertexShader = `
attribute vec2 position;
attribute vec2 fabric; // x: across the ribbon, y: twist
uniform vec2 size;
varying vec2 weave;
void main() {
  weave = fabric;
  gl_Position = vec4(position.x / size.x * 2.0 - 1.0, 1.0 - position.y / size.y * 2.0, 0.0, 1.0);
}`;

// Pale satin for a light page: a broad sheen that slides across the ribbon as it twists,
// a soft highlight, and a faint shadow on the paper and where the ribbon crosses itself.
export const fragmentShader = `
precision mediump float;
varying vec2 weave;
void main() {
  float across = weave.x;
  float twist = weave.y;
  float edge = abs(across);
  if (edge > 1.0) {
    float fade = max(0.0, 1.0 - (edge - 1.0) / 0.5);
    float shade = 0.2 * fade * fade;
    gl_FragColor = vec4(vec3(0.42, 0.24, 0.32) * shade, shade);
    return;
  }
  float turn = twist * 2.0 + across * 1.25;
  float sheen = 0.5 + 0.5 * sin(turn);
  float gloss = pow(max(0.0, sin(turn + 0.35 * across)), 14.0);
  float round = 1.0 - 0.1 * edge * edge * edge;
  vec3 deep = vec3(0.78, 0.50, 0.56);
  vec3 rose = vec3(0.90, 0.67, 0.70);
  vec3 blush = vec3(0.99, 0.91, 0.91);
  vec3 color = mix(deep, rose, smoothstep(0.0, 0.62, sheen));
  color = mix(color, blush, smoothstep(0.55, 1.0, sheen) * 0.9);
  color = min(vec3(1.0), (color + gloss * 0.08) * round);
  float alpha = 1.0 - smoothstep(0.95, 1.0, edge);
  gl_FragColor = vec4(color * alpha, alpha);
}`;
