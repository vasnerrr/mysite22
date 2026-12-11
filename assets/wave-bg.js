/* "Моя волна"-style living background: domain-warped noise with thin glowing smoke lines (WebGL1, works on iOS) */
(() => {
  const cv = document.querySelector(".wave-bg");
  if (!cv) return;
  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) { cv.classList.add("no-gl"); return; }
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;
uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r.y*.8;float T=t*.03;
 vec2 q=vec2(fbm(uv*1.1+vec2(0.,T)),fbm(uv*1.1+vec2(5.2,1.3)-T));
 vec2 w=vec2(fbm(uv*1.3+2.6*q+vec2(1.7,9.2)+.6*T),fbm(uv*1.3+2.6*q+vec2(8.3,2.8)-.5*T));
 float f=fbm(uv*.9+2.2*w);
 float c=abs(fract(f*3.4+T*.25)-.5);
 float line=exp(-c*c*3200.)*.8+exp(-c*c*260.)*.12;
 float vis=smoothstep(.22,.62,fbm(uv*1.6+w*1.5-T*.8));
 float cloud=smoothstep(.2,.9,f);
 vec2 s=gl_FragCoord.xy/r;
 vec3 base=mix(vec3(.09,.008,.012),vec3(.50,.04,.045),cloud);
 base+=vec3(.16,.015,.02)*smoothstep(.9,.0,distance(s,vec2(.55,.62)));
 vec3 col=base+vec3(1.,.62,.56)*line*vis*.55;
 col*=mix(.55,1.,smoothstep(0.,.45,s.y));
 gl_FragColor=vec4(col,1.);
}`;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.classList.add("no-gl"); return; }
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const ur = gl.getUniformLocation(pr, "r"), ut = gl.getUniformLocation(pr, "t");
  const size = () => { const k = Math.min(devicePixelRatio || 1, 2) * .9; const w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } };
  let on = true, last = 0; const t0 = performance.now() - 20000 * Math.random();
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(loop); }).observe(cv);
  function loop(now) {
    if (!on) return;
    if (now - last > 33) { last = now; size(); gl.uniform2f(ur, cv.width, cv.height); gl.uniform1f(ut, (now - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
