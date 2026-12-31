/* REVELADO. Todo acaba en un bit: fósforo que recuerda, líneas desplazadas por
   la onda real del altavoz, bloques de otro universo y trama de ruido. */
O.post = {
  init(r) {
    this.r = r; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.scene.add(this.quad);
    this.wave = new THREE.DataTexture(new Uint8Array(256).fill(128), 256, 1, THREE.RedFormat);
    this.wave.magFilter = this.wave.minFilter = THREE.LinearFilter; this.wave.wrapS = THREE.RepeatWrapping;
    const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'; this.vs = vs;
    const H = 'varying vec2 vUv;uniform float uT;uniform vec2 uRes;float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}';
    this.acc = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vs,
      uniforms: { uT: { value: 0 }, uRes: { value: new THREE.Vector2() }, tA: { value: null }, tB: { value: null }, tP: { value: null }, tW: { value: this.wave }, uMix: { value: 0 }, uTear: { value: 0 }, uDecay: { value: .8 }, uZoom: { value: .004 }, uGl: { value: 0 } },
      fragmentShader: H + `
      uniform sampler2D tA,tB,tP,tW;uniform float uMix,uTear,uDecay,uZoom,uGl;
      float src(vec2 u){
        vec2 b=floor(u*uRes/vec2(8.)),B=floor(u*uRes/vec2(40.,24.));
        float h=mix(h21(b+3.),h21(B+9.),.65);
        return h<uMix?texture2D(tB,u).r:texture2D(tA,u).r;}
      void main(){
        vec2 u=vUv;float row=floor(u.y*uRes.y);
        u.x+=(texture2D(tW,vec2(u.y*1.3,.5)).r-.502)*uTear;
        float T=floor(uT*14.);
        float br=h21(vec2(floor(row/9.),T));if(br<uGl*.4)u.x+=(h21(vec2(floor(row/9.)+4.,T))-.5)*.5*uGl;
        vec2 bk=floor(u*uRes/16.);float bh=h21(bk+T*.7);if(bh<uGl*.3)u=(bk*16.+mod(u*uRes*(bh<uGl*.1?.25:1.),16.)+floor((vec2(h21(bk),h21(bk+9.))-.5)*7.)*16.)/uRes;
        float l=src(u);vec2 p=1./uRes;float g=0.;
        vec3 q0=texture2D(tA,u).rgb,q1=texture2D(tA,u+vec2(p.x,0.)).rgb,q2=texture2D(tA,u+vec2(0.,p.y)).rgb;
        float ed=smoothstep(.10,.3,abs(q0.g-q1.g)+abs(q0.g-q2.g))+smoothstep(.02,.07,abs(q0.b-q1.b)+abs(q0.b-q2.b));
        l+=min(ed,1.)*step(.001,q0.b)*(.07+.26*q0.b*q0.b+q0.r*.55)*(1.-uMix);
        for(int i=0;i<${O.touch ? 4 : 8};i++){float a=float(i)*2.4;g+=texture2D(tA,u+vec2(cos(a),sin(a))*(2.+float(i)*1.3)*p).r;}
        l+=max(g/${O.touch ? '4.' : '8.'}-.12,0.)*.55*(1.-uMix);
        float pr=texture2D(tP,(vUv-.5)*(1.-uZoom)+.5).r;
        gl_FragColor=vec4(max(l,pr*uDecay-.006),0.,0.,1.);}` });
    this.fin = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vs,
      uniforms: { uT: { value: 0 }, uRes: { value: new THREE.Vector2() }, tA: { value: null }, tX: { value: null }, uWhite: { value: 0 }, uGrain: { value: .5 }, uInv: { value: 0 }, uDark: { value: 0 }, uFr: { value: 0 } },
      fragmentShader: H + `
      uniform sampler2D tA,tX;uniform float uWhite,uGrain,uInv,uFr,uDark;
      void main(){
        float x=texture2D(tA,vUv).r;vec2 c=vUv-.5;
        x=pow(clamp(x*1.45,0.,1.2),.82);x*=1.-dot(c,c)*1.15;
        x=mix(x,1.02,uWhite);x*=1.-uDark;
        vec2 fc=gl_FragCoord.xy;
        // trama 4x4 de la consola y seis grises por canal
        vec2 m2=mod(floor(fc),4.);float ig=(mod(m2.x,2.)*2.+mod(m2.x+m2.y,2.)*1.)*4.+floor(m2.x/2.)*2.+mod(floor(m2.x/2.)+floor(m2.y/2.),2.);ig=(ig+.5)/16.;
        float n=h21(fc+uFr*vec2(17.1,9.7));
        float th=mix(ig,n,uGrain)*.94+.035;
        x=clamp(x,0.,1.);x=mix(x,x*x*(3.-2.*x),.45);float b=clamp(floor(x*4.+th)/4.,0.,1.);b=x<.02?0.:b;
        if(h21(fc*1.7+uFr*3.1)>.9992)b=1.;
        vec4 t=texture2D(tX,vec2(vUv.x,vUv.y));
        
        if(t.g>.3)b=0.; if(t.r>.42&&n<.93)b=1.;
        b=mix(b,1.-b,uInv);
        gl_FragColor=vec4(mix(vec3(.018),vec3(.93,.935,.92),b),1.);}` });
  },
  size(w, h) {
    [this.A, this.B, this.p0, this.p1].forEach(t => t && t.dispose());
    const mk = d => new THREE.WebGLRenderTarget(w, h, { depthBuffer: d, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.A = mk(true); this.B = mk(false); this.p0 = mk(false); this.p1 = mk(false);
    [this.acc, this.fin].forEach(m => m.uniforms.uRes.value.set(w, h));
  },
  pass(mat, to) { this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); },
  run() {
    const S = O.s, a = this.acc.uniforms, f = this.fin.uniforms, k = O.calm ? .25 : 1;
    this.wave.image.data.set(O.audio.wave || this.wave.image.data); this.wave.needsUpdate = true;
    a.uT.value = f.uT.value = S.t % 997; a.tA.value = this.A.texture; a.tB.value = this.B.texture; a.tP.value = this.p0.texture;
    a.uTear.value = (.012 * S.loud + .06 * S.glitch + .05 * S.finale * S.loud) * k; a.uGl.value = O.clamp(S.glitch) * k;
    a.uDecay.value = S.freeze ? .975 : O.lerp(.74, .9, O.clamp(S.finale * .7 + S.glitch * .4)); a.uZoom.value = .003 + .012 * S.loud * k + S.finale * .006;
    this.pass(this.acc, this.p1);
    f.tA.value = this.p1.texture; f.tX.value = O.text.tex; f.uWhite.value = S.white; f.uDark.value = S.dark || 0; f.uInv.value = S.invert ? 1 : 0; f.uFr.value = O.calm ? 1 : Math.floor(S.t * 20) % 512;
    f.uGrain.value = O.lerp(.42, .15, S.still) * O.opt.grain + S.glitch * .4;
    this.pass(this.fin, null);
    [this.p0, this.p1] = [this.p1, this.p0];
  }
};
