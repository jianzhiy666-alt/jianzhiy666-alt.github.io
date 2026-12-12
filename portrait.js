// Infinite · Lee Perry-Smith, CC BY 3.0. See assets/scan-license.txt.
// Generate a repeatable surface sample; rotating the camera preserves every particle.
(() => {
  const stage = document.querySelector('.optics');
  if (!stage) return;
  const canvas = stage.querySelector('canvas'), slider = stage.querySelector('.turn');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1, Math.max(0, x));
  function sample(buffer) {
    const bytes = new DataView(buffer);
    const count = bytes.getUint32(0,true), faces = bytes.getUint32(4,true);
    const index = new Uint16Array(buffer,8+10*count,faces*3);
    const surface = new Float32Array(count*8);
    for (let i=0; i<count; ++i) {
      for(let j=0;j<3;++j) {
        surface[8*i+j] = bytes.getInt16(8+10*i+j*2,true)/6400;
        surface[8*i+j+3] = bytes.getInt8(14+10*i+j)/127;
      }
    }
    let seed = 20261213;
    const rand = () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const noise = () => (rand()+rand()+rand()-1.5);
    const dust = [], stars = [], links = [];
    for (let i=0;i<index.length;i+=3) {
      const a=index[i]*8,b=index[i+1]*8,c=index[i+2]*8;
      const x=surface[b]-surface[a], y=surface[b+1]-surface[a+1], z=surface[b+2]-surface[a+2];
      const u=surface[c]-surface[a], v=surface[c+1]-surface[a+1], w=surface[c+2]-surface[a+2];
      const n=Math.floor(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)*1680+rand());
      for(let j=0;j<n;j++){
        let l=rand(),m=rand();
        if(l+m>1){l=1-l;m=1-m;}
        const t=1-l-m;
        let px=surface[a]+x*l+u*m,py=surface[a+1]+y*l+v*m,pz=surface[a+2]+z*l+w*m;
        const fade=clamp((py+2.14)/1.55);
        if(rand()>fade) continue;
        const nx=surface[a+3]*t+surface[b+3]*l+surface[c+3]*m;
        const ny=surface[a+4]*t+surface[b+4]*l+surface[c+4]*m;
        const nz=surface[a+5]*t+surface[b+5]*l+surface[c+5]*m;
        const back=clamp((1.4-pz)*.45), d=back*back;
        const scatter=d*(.09+rand()**4*2.3)+.009+(1-fade)*.28;
        px+=scatter*noise(); py+=scatter*noise(); pz+=scatter*(noise()-.8);
        const size=rand();
        dust.push(px,py,pz,nx,ny,nz,size,scatter);
        if (py>-.65 && py<3.58 && pz<1.17 && px>-.5 && rand()<.0045 && scatter<.94) {
          const r=.08+rand()**2*.66;
          stars.push([px+nx*r,py+ny*r,pz+nz*r,nx,ny,nz,rand(),r]);
        }
      }
    }
    // A few internal connections bridge the shell of the cranium.
    for(let i=0;i<35;i++){
      const x=1.34+rand()*.56, y=rand()*2.59+.28,z=-.24-rand()*1.4;
      stars.push([x,y,z,1,0,0,rand(),.25]);
    }
    for (let i=0;i<stars.length;++i) {
      const a=stars[i];
      for(let k=0;k<i;k++){
        const b=stars[k];
        const d=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
        if(d>.71 || d<.13 || rand()>.62) continue;
        links.push(...a,...b);
      }
    }
    return {surface,index,particles:new Float32Array(dust),stars:new Float32Array(stars.flat()),links:new Float32Array(links)};
  }

  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 attributes;
    uniform float angle, tilt, scale, dark, contact;
    uniform highp int layer;
    uniform vec2 touch;
    out vec4 tint;
    out float energy;
    mat2 rot(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main(){
      vec3 p=position-vec3(0.,1.23,.15), n=normalize(normal);
      p.xz=rot(angle)*p.xz; n.xz=rot(angle)*n.xz;
      p.yz=rot(tilt)*p.yz; n.yz=rot(tilt)*n.yz;
      float roll=-.125*sin(angle);
      p.xy=rot(roll)*p.xy; n.xy=rot(roll)*n.xy;
      vec2 screen=p.xy*.299+vec2(-.033,-.034);
      gl_Position=vec4(screen,-p.z*.15,1.);
      float a=attributes.x;
      float w=contact*(1.-smoothstep(.02,.37,length(screen-touch)));
      energy=w;
      float fade=(1.-smoothstep(.695,.982,abs(screen.x)))*(1.-smoothstep(.68,.95,-screen.y))*(1.-smoothstep(.815,.99,screen.y));
      float back=1.-smoothstep(-1.5,1.55,position.z);
      vec3 blue=mix(vec3(.054,.37,.82),vec3(.42,.78,1.),dark);
      if(layer<=1){
        float light=clamp(dot(n,normalize(vec3(-.5,.93,.43)))*.93+.18,0.,1.);
        float edge=pow(1.-max(0.,n.z),2.);
        float density=mix(1.-.77*light,.08+.92*light,dark)+edge*.30;
        vec3 ink=mix(vec3(.053,.115,.201),vec3(.84,.91,1.),dark);
        float cobalt=clamp(back*.89+.24*edge+.14*a,0.,1.);
        vec3 color=mix(ink,blue,cobalt);
        color=mix(color,mix(vec3(.016,.44,1.),vec3(.87,1.,1.),dark),w);
        float alpha=(density+.2*w)*mix(.7,1.,a)*(1.-smoothstep(.23,1.03,back)*.86);
        float radius=(.82+1.22*a*a+.36*w);
        gl_PointSize=radius*scale;
        tint=vec4(color,fade*alpha);
        if(layer==0) {
          gl_Position.z+=.019;
          tint.a=fade*(.012+.35*density)*(1.-smoothstep(.04,.8,back)) * smoothstep(-1.8,-.58,position.y);
        }
      } else {
        gl_Position.z-=.004;
        vec3 color=mix(blue,mix(vec3(.025,.56,1.),vec3(.73,.96,1.),dark),w);
        gl_PointSize=3.*(1.8+4.4*a*a)*(1.+.8*w)*scale;
        float opacity=layer==2 ? (.38+.48*w) : (.76+.24*a+.22*w);
        tint=vec4(color,opacity*fade*(.52+.48*back));
      }
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec4 tint;
    in float energy;
    uniform highp int layer;
    out vec4 rgba;
    void main(){
      float alpha=tint.a;
      if(layer==1 || layer==3) {
        float r=length(gl_PointCoord-.5)*2.;
        alpha*=(layer==3 ? (1.-smoothstep(.2,.34,r)+(.23+energy*.26)*exp(-5.*r*r)) : 1.-smoothstep(.55,1.,r));
      }
      rgba=vec4(tint.rgb,alpha);
    }`;

  function create(gl,mesh) {
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const locations={};
    for(const key of ['angle','tilt','scale','dark','contact','layer','touch']) locations[key]=gl.getUniformLocation(program,key);
    const layers=[mesh.surface,mesh.particles,mesh.links,mesh.stars].map((arr,i)=>{
      const vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);
      for(let j=0;j<3;j++){
        gl.enableVertexAttribArray(j);
        gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,12*j);
      }
      if(i===0) {
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.index,gl.STATIC_DRAW);
      }
      return {vao,count:arr.length/8};
    });
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    return (yaw,pitch,hot,px,py)=>{
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(locations.angle,1.34-yaw*Math.PI/180);
      gl.uniform1f(locations.tilt,-.145*Math.sin(1.34-yaw*Math.PI/180)+pitch);
      gl.uniform1f(locations.scale,canvas.width/540);
      gl.uniform1f(locations.dark,document.documentElement.dataset.theme==='dark'?1:0);
      gl.uniform1f(locations.contact,hot);
      gl.uniform2f(locations.touch,px,py);
      layers.forEach(({vao,count},i)=>{
        gl.bindVertexArray(vao);
        gl.uniform1i(locations.layer,i);
        if(i===0) {
          // Resolve the nearest skin surface before shading (mouth and eye sockets overlap).
          gl.colorMask(false,false,false,false);
          gl.drawElements(gl.TRIANGLES,mesh.index.length,gl.UNSIGNED_SHORT,0);
          gl.colorMask(true,true,true,true);
          gl.depthMask(false);
          gl.depthFunc(gl.EQUAL);
          gl.drawElements(gl.TRIANGLES,mesh.index.length,gl.UNSIGNED_SHORT,0);
          gl.depthFunc(gl.LESS);
        } else gl.drawArrays(i===2?gl.LINES:gl.POINTS,0,count);
      });
    };
  }


  async function mount(){
    const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if (!gl) return;
    const data=await fetch(canvas.dataset.mesh);
    if(!data.ok) throw Error('Missing portrait mesh');
    const mesh=sample(await data.arrayBuffer());
    let draw=create(gl,mesh);
    let preview=0;
    let yaw=0,pitch=0,hot=0,aim=0,px=0,py=0,frame=0,last=0,returning=false;
    function update(now) {
      frame=0;
      if(gl.isContextLost()) return;
      const dt=Math.max(1,Math.min(75,now-last || 16));
      last=now;
      hot=reduce.matches?aim:aim+(hot-aim)*Math.exp(-dt/84);
      if(Math.abs(hot-aim)<.01) hot=aim;
      if(reduce.matches) preview=0;
      if(preview) {
        const part=clamp((now-preview)/520);
        yaw=offset+(47-offset)*(1-Math.cos(Math.PI*part))*.5;
        if(part===1) preview=0;
        slider.value=Math.round(yaw);
      } else if(returning) {
        const k=reduce.matches?0:Math.exp(-dt/178);
        yaw*=k; pitch*=k;
        if(Math.abs(yaw)+Math.abs(pitch)*50<.12){yaw=pitch=0;returning=false;}
        slider.value=Math.round(yaw);
      }
      draw(yaw,pitch,hot,px,py);
      if(returning || hot!==aim) refresh();
    }
    function refresh(){ if(!frame) frame=requestAnimationFrame(update); }
    function resize(){
      const res=Math.min(1500,Math.round(stage.clientWidth*Math.max(2,devicePixelRatio)));
      if(canvas.width!==res) canvas.width=canvas.height=res;
      refresh();
    }
    function ready(){
      resize();
      draw(yaw,pitch,hot,px,py);
      stage.classList.add('live');
      stage.title=slider.getAttribute('aria-label');
      slider.disabled=false;
    }
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();stage.classList.remove('live');slider.disabled=true;stage.title='';
    });
    canvas.addEventListener('webglcontextrestored',()=>{draw=create(gl,mesh);ready();});
    new ResizeObserver(resize).observe(stage);
    new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    let pointer,originX,originY,offset,initialTilt,moved;
    function illuminate(e){
      const box=stage.getBoundingClientRect();
      px=(e.clientX-box.left)/box.width*2-1;
      py=1-(e.clientY-box.top)/box.height*2;
      aim=1;refresh();
    }
    stage.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0 || slider.disabled) return;
      e.preventDefault();
      preview=0;returning=false;pointer=e.pointerId;originX=e.clientX;originY=e.clientY;
      moved=false;offset=yaw;initialTilt=pitch;
      stage.setPointerCapture(pointer);illuminate(e);
    });
    stage.addEventListener('pointermove',e=>{
      if(!e.isPrimary || slider.disabled) return;
      illuminate(e);
      if(e.pointerId!==pointer) return;
      const dx=e.clientX-originX,dy=e.clientY-originY;
      if(Math.abs(dx)+Math.abs(dy)>3) moved=true;
      yaw=Math.min(100,Math.max(-40,offset+dx*174/stage.clientWidth));
      pitch=Math.min(.32,Math.max(-.32,initialTilt+dy/stage.clientWidth));
      slider.value=Math.round(yaw);
    });
    stage.addEventListener('pointerleave',()=>{aim=0;refresh();});
    function release(e){
      if(e.pointerId!==pointer) return;
      pointer=undefined;
      if(!moved && e.type==='pointerup' && !reduce.matches) preview=performance.now();
      aim=0;returning=true;refresh();
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(event,release);
    slider.addEventListener('input',()=>{preview=0;returning=false;yaw=slider.valueAsNumber;refresh();});
    slider.addEventListener('keydown',e=>{
      if(e.key==='Escape'||e.key==='Enter'){preview=0;returning=true;refresh();}
    });
    slider.addEventListener('blur',()=>{returning=true;refresh();});
    ready();
  }
  mount().catch(error=>console.warn('Portrait preview',error));
})();

