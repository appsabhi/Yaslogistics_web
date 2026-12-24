import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import './AboutThreeContainerCTA.css';

const IW = 1672;
const IH = 941;

const A = [298, 38, 1];
const B = [1377, 36, 1];
const C = [1377, 796, 1];
const D = [298, 796, 1];
const E = [570, 314, 2.15];
const F = [1089, 314, 2.15];
const G = [1089, 640, 2.15];
const H = [570, 640, 2.15];

const FACES = [
  [E, F, G, H],
  [A, E, H, D],
  [F, B, C, G],
  [A, B, F, E],
  [H, G, C, D],
  [D, C, [1520, 941, 0.685], [130, 941, 0.685]],
  [[298, 0, 1], [1377, 0, 1], B, A],
  [[0, 0, 1], [298, 0, 1], [298, 855, 1], [130, 941, 1], [0, 941, 1]],
  [[1377, 0, 1], [IW, 0, 1], [IW, 941, 1], [1545, 941, 1], [1377, 855, 1]],
];

export default function AboutThreeContainerCTA() {
  const { lang } = useLanguage();
  const ar = lang === 'ar';
  const trackRef = useRef(null);
  const canvasRef = useRef(null);
  const ctaRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    const cta = ctaRef.current;
    if (!canvas || !track || !cta) return undefined;

    const gl = canvas.getContext('webgl', { antialias: false });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = 0;
    let progress = 0;
    let velocity = 0;
    let frameId = 0;
    let program = null;
    let buffer = null;
    let texture = null;
    let uniforms = {};
    let vertexCount = 0;
    let ready = false;

    const read = () => {
      const rect = track.getBoundingClientRect();
      target = Math.min(
        1,
        Math.max(0, -rect.top / ((rect.height - window.innerHeight) * 0.9)),
      );
    };

    const init = (image) => {
      program = gl.createProgram();

      [
        [
          gl.VERTEX_SHADER,
          `attribute vec3 a;uniform vec2 view;uniform float cam,s;varying vec2 t;
void main(){t=a.xy/vec2(${IW}.,${IH}.);vec2 o=vec2(829.,480.),m=vec2(${IW}.,${IH}.)*.5;float w=a.z-cam;
vec2 q=((o-m)*w+(a.xy-o)*a.z)*s*2./view;gl_Position=vec4(q.x,-q.y,w-.1,w);}`,
        ],
        [
          gl.FRAGMENT_SHADER,
          `precision mediump float;uniform sampler2D img;uniform float dim;varying vec2 t;
void main(){gl_FragColor=vec4(texture2D(img,t).rgb*(1.-dim),1.);}`,
        ],
      ].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      });

      gl.linkProgram(program);
      gl.useProgram(program);

      const data = [];
      FACES.forEach((face) => {
        for (let i = 1; i < face.length - 1; i += 1) {
          data.push(...face[0], ...face[i], ...face[i + 1]);
        }
      });
      vertexCount = data.length / 3;

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);

      const position = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);

      texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      ].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);

      ['view', 'cam', 's', 'dim'].forEach((key) => {
        uniforms[key] = gl.getUniformLocation(program, key);
      });
      ready = true;
    };

    const draw = () => {
      cta.classList.toggle('is-visible', progress > 0.78);
      if (!ready || !gl) return;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (
        canvas.width !== Math.round(width * pixelRatio) ||
        canvas.height !== Math.round(height * pixelRatio)
      ) {
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      const eased = progress * progress * (3 - 2 * progress);
      const darkness = Math.max(0, Math.min(1, (progress - 0.6) / 0.3));
      gl.uniform2f(uniforms.view, width, height);
      gl.uniform1f(uniforms.s, Math.max(width / IW, height / IH));
      gl.uniform1f(uniforms.cam, eased * 1.12);
      gl.uniform1f(uniforms.dim, darkness * 0.5);
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
    };

    const tick = () => {
      if (reduced) {
        progress = target;
      } else {
        velocity += (target - progress) * 0.02;
        velocity *= 0.75;
        progress += velocity;
      }
      draw();
      frameId = window.requestAnimationFrame(tick);
    };

    if (!gl) {
      canvas.style.backgroundImage =
        "url('/images/yas-about-container-reference.jpg')";
      canvas.style.backgroundPosition = 'center';
      canvas.style.backgroundSize = 'cover';
    } else {
      const image = new Image();
      image.onload = () => init(image);
      image.src = '/images/yas-about-container-reference.jpg';
    }

    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    read();
    progress = target;
    tick();

    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
      window.cancelAnimationFrame(frameId);
      if (gl) {
        if (texture) gl.deleteTexture(texture);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <section className="about-container-cta" aria-labelledby="about-container-cta-title">
      <div ref={trackRef} className="about-container-cta__track">
        <div className="about-container-cta__pin">
          <canvas
            ref={canvasRef}
            className="about-container-cta__canvas"
            role="img"
            aria-label="Open teal shipping container in warm sunlight"
          />
          <div ref={ctaRef} className="about-container-cta__content">
            <p className="about-container-cta__eyebrow">{ar ? 'الخدمات اللوجستية الدولية' : 'INTERNATIONAL LOGISTICS'}</p>
            <h2 id="about-container-cta-title" className="about-container-cta__heading">
              <span>{ar ? 'نربط العالم.' : 'CONNECTING THE WORLD.'}</span>
              <span>{ar ? 'نقدم إمكانيات بلا حدود.' : 'DELIVERING POSSIBILITIES.'}</span>
            </h2>
            <p className="about-container-cta__description">
              {ar
                ? 'من نقطة الانطلاق إلى الوجهة، نجعل الخدمات اللوجستية الدولية أبسط وأذكى وأكثر موثوقية.'
                : 'From origin to destination, we make international logistics simpler, smarter and more reliable.'}
            </p>
            <Link to="/contact" className="about-container-cta__button">
              {ar ? 'اطلب عرض سعر ←' : 'REQUEST A QUOTE →'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
