// Animate only the illustrated hanging sign region, preserving the original art.
const art = document.querySelector('.hero');
const canvas = document.querySelector('.sign-motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
async function sway() {
  if (!art || !canvas || reduced.matches) return;
  try {
    await art.decode();
    if (reduced.matches || art.naturalWidth !== 1536 || art.naturalHeight !== 864) return;
    const gl = canvas.getContext('webgl', {alpha:false, antialias:false, preserveDrawingBuffer:false});
    if (!gl) return;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error('Sign shader unavailable');
      return shader;
    };
    const vert = compile(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){gl_Position=vec4(a,0.,1.);}');
    const frag = compile(gl.FRAGMENT_SHADER, `
      precision highp float;
      uniform sampler2D artwork;
      uniform float angle;
      void main(){
        vec2 p=vec2(gl_FragCoord.x+240.,396.-gl_FragCoord.y);
        vec2 q=p-vec2(768.,0.);
        float c=cos(angle),s=sin(angle);
        vec2 rotated=vec2(c*q.x+s*q.y,-s*q.x+c*q.y)+vec2(768.,0.);
        float edge=smoothstep(255.,325.,p.x)*(1.-smoothstep(1215.,1280.,p.x))*(1.-smoothstep(373.,395.,p.y));
        vec2 samplePoint=mix(p,rotated,edge);
        gl_FragColor=texture2D(artwork,clamp(samplePoint/vec2(1536.,864.),0.,1.));
      }`);
    const program=gl.createProgram(); gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
    gl.viewport(0,0,canvas.width,canvas.height);
    const angle=gl.getUniformLocation(program,'angle');
    const start=performance.now(), duration=4800;
    const frame=now=>{
      const t=(now-start)/duration;
      if(t>=1 || reduced.matches || document.hidden){canvas.hidden=true;return;}
      const tilt=Math.sin(t*2*Math.PI)*Math.sin(t*Math.PI)*0.012;
      gl.uniform1f(angle,tilt);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      canvas.hidden=false;requestAnimationFrame(frame);
    };
    canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;},{once:true});
    requestAnimationFrame(frame);
  } catch { if(canvas)canvas.hidden=true; }
}
sway();
