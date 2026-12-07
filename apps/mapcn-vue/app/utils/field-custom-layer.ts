import { MercatorCoordinate } from 'maplibre-gl';
import type { Map } from 'maplibre-gl';
import type { FieldCustomLayer } from '~/types/custom-layer-control';

const VERTEX = `#version 300 es
in vec2 a_pos;
in vec2 a_uv;
uniform mat4 u_matrix;
out vec2 v_uv;
void main() {
  v_uv = a_uv;
  gl_Position = u_matrix * vec4(a_pos, 0.0, 1.0);
}`;

// A smooth synthetic "temperature" field: warm in the south-west, cool in
// the north-east, with a few bands, coloured on a blue → yellow → red ramp.
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform float u_opacity;
out vec4 color;
vec3 ramp(float t) {
  vec3 cold = vec3(0.23, 0.51, 0.74);
  vec3 mild = vec3(0.99, 0.88, 0.55);
  vec3 hot = vec3(0.84, 0.24, 0.31);
  return t < 0.5 ? mix(cold, mild, t * 2.0) : mix(mild, hot, (t - 0.5) * 2.0);
}
void main() {
  float t = 0.5 + 0.35 * sin(v_uv.x * 6.0 + v_uv.y * 3.0) - 0.3 * (v_uv.y - 0.5);
  color = vec4(ramp(clamp(t, 0.0, 1.0)), 1.0) * u_opacity;
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  return shader;
}

/**
 * A MapLibre custom layer (`type: 'custom'`) that draws a coloured field over
 * a lng/lat box. MapLibre has no opacity paint property for custom layers, so
 * the layer exposes `setOpacity` for the layer control's adapter.
 */
export function createFieldCustomLayer(
  id: string,
  bbox: [number, number, number, number],
  initialOpacity = 0.7,
): FieldCustomLayer {
  let opacity = initialOpacity;
  let map: Map | null = null;
  let program: WebGLProgram | null = null;
  let buffer: WebGLBuffer | null = null;

  const layer: FieldCustomLayer['layer'] = {
    id,
    type: 'custom',
    renderingMode: '2d',
    onAdd(m, gl) {
      map = m;
      const gl2 = gl as WebGL2RenderingContext;
      program = gl2.createProgram()!;
      gl2.attachShader(program, compile(gl2, gl2.VERTEX_SHADER, VERTEX));
      gl2.attachShader(program, compile(gl2, gl2.FRAGMENT_SHADER, FRAGMENT));
      gl2.linkProgram(program);
      const [w, s, e, n] = bbox;
      const sw = MercatorCoordinate.fromLngLat([w, s]);
      const ne = MercatorCoordinate.fromLngLat([e, n]);
      // x, y, u, v for two triangles
      const data = new Float32Array([
        sw.x,
        sw.y,
        0,
        0,
        ne.x,
        sw.y,
        1,
        0,
        sw.x,
        ne.y,
        0,
        1,
        sw.x,
        ne.y,
        0,
        1,
        ne.x,
        sw.y,
        1,
        0,
        ne.x,
        ne.y,
        1,
        1,
      ]);
      buffer = gl2.createBuffer();
      gl2.bindBuffer(gl2.ARRAY_BUFFER, buffer);
      gl2.bufferData(gl2.ARRAY_BUFFER, data, gl2.STATIC_DRAW);
    },
    render(gl, args) {
      if (!program || !buffer) return;
      const gl2 = gl as WebGL2RenderingContext;
      gl2.useProgram(program);
      gl2.uniformMatrix4fv(
        gl2.getUniformLocation(program, 'u_matrix'),
        false,
        args.defaultProjectionData.mainMatrix as Float32Array,
      );
      gl2.uniform1f(gl2.getUniformLocation(program, 'u_opacity'), opacity);
      gl2.bindBuffer(gl2.ARRAY_BUFFER, buffer);
      const pos = gl2.getAttribLocation(program, 'a_pos');
      const uv = gl2.getAttribLocation(program, 'a_uv');
      gl2.enableVertexAttribArray(pos);
      gl2.vertexAttribPointer(pos, 2, gl2.FLOAT, false, 16, 0);
      gl2.enableVertexAttribArray(uv);
      gl2.vertexAttribPointer(uv, 2, gl2.FLOAT, false, 16, 8);
      gl2.enable(gl2.BLEND);
      gl2.blendFunc(gl2.ONE, gl2.ONE_MINUS_SRC_ALPHA);
      gl2.drawArrays(gl2.TRIANGLES, 0, 6);
    },
    onRemove(_m, gl) {
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
      map = null;
    },
  };

  return {
    layer,
    getOpacity: () => opacity,
    setOpacity(next) {
      opacity = next;
      map?.triggerRepaint();
    },
  };
}
