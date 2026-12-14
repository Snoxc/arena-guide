/* Vanilla adapter of the read-only Occium Media Velaris reference. */
(() => {
  const host = document.querySelector('.media-background');
  const canvas = host?.querySelector('canvas');
  const source = window.ArenaMediaShaders;
  if (!canvas || !source) return;
  let stop = () => {};
  function start() {
    stop();
    const gl = canvas.getContext('webgl', {antialias:false, premultipliedAlpha:false});
    if (!gl) return;
    const shaders = [];
    function compile(type, text) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text); gl.compileShader(shader); shaders.push(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error('Shader unavailable');
      return shader;
    }
    let program, buffer;
    try {
      program = gl.createProgram();
      gl.attachShader(program, compile(gl.VERTEX_SHADER, source.vertexShaderGLSL));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, source.fragmentShaderGLSL));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('WebGL unavailable');
      gl.useProgram(program);
      buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
      const pos = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    } catch {
      shaders.forEach(s => gl.deleteShader(s));
      if (program) gl.deleteProgram(program);
      return;
    }
    const uniform = name => gl.getUniformLocation(program, name);
    const u = {res:uniform('u_resolution'),time:uniform('u_time'),grain:uniform('u_grain'),strength:uniform('u_strength'),colors:uniform('u_colors'),bg:uniform('u_bg')};
    const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255);
    const palette = new Float32Array(['#2a5c92','#5cc2f2','#8aa2cc','#2f8ad0'].flatMap(rgb));
    let bg, dirty = true, frame = 0, last = -Infinity, disposed = false;
    const theme = () => { bg = rgb(document.body.classList.contains('dark') ? '#0f1013' : '#f6f8fb'); };
    theme();
    const observer = new MutationObserver(theme);
    observer.observe(document.body,{attributes:true,attributeFilter:['class']});
    const resize = new ResizeObserver(() => {dirty = true;}); resize.observe(host);
    const offset = (Date.now()/1000)%40000;
    function draw(t) {
      if (disposed || document.hidden) {frame = 0; return;}
      if (t-last > 30) {
        if (dirty) {
          const dpr = Math.min(devicePixelRatio || 1, 1.5);
          canvas.width = Math.max(1,Math.round(host.clientWidth*dpr));
          canvas.height = Math.max(1,Math.round(host.clientHeight*dpr));
          gl.viewport(0,0,canvas.width,canvas.height); dirty = false;
        }
        gl.uniform2f(u.res,canvas.width,canvas.height); gl.uniform1f(u.time,(offset+t*.001)*1.3);
        gl.uniform1f(u.grain,.06); gl.uniform1f(u.strength,.62);
        gl.uniform3f(u.bg,...bg); gl.uniform3fv(u.colors,palette);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4); host.dataset.ready = 'true'; last = t;
      }
      frame = requestAnimationFrame(draw);
    }
    function visibility() {if (document.hidden) {cancelAnimationFrame(frame);frame=0;} else if (!frame) frame=requestAnimationFrame(draw);}
    document.addEventListener('visibilitychange',visibility);
    frame = requestAnimationFrame(draw);
    stop = () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect();
      document.removeEventListener('visibilitychange',visibility);
      host.removeAttribute('data-ready'); shaders.forEach(s=>gl.deleteShader(s));
      gl.deleteBuffer(buffer); gl.deleteProgram(program);
    };
  }
  canvas.addEventListener('webglcontextlost', e=>{e.preventDefault();stop();});
  canvas.addEventListener('webglcontextrestored',start);
  start();
})();
