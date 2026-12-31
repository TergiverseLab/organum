// POST: lo indagado en Organum, ahora en color. Material de mundo con vértices a saltos y
// textura que se tuerce (PS1), estela de fósforo entre fotogramas y trama de Bayer al final.
O.post = {
  uni: { res: { value: new THREE.Vector2(200, 200) }, nieblaColor: { value: new THREE.Color(0) }, cerca: { value: 1 }, lejos: { value: 10 }, t: { value: 0 } },
  material: function (tex) {
    return new THREE.ShaderMaterial({
      uniforms: { map: { value: tex }, res: this.uni.res, nieblaColor: this.uni.nieblaColor, cerca: this.uni.cerca, lejos: this.uni.lejos },
      vertexColors: true, side: THREE.DoubleSide,
      vertexShader: [
        'uniform vec2 res; varying vec3 vC; varying vec2 vU; varying vec3 vA; varying float vD;',
        'void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); vec4 p = projectionMatrix * mv;',
        '  vec2 g = res * .5; p.xy = floor(p.xy / p.w * g + .5) / g * p.w;',          // vértices a saltos
        '  float w = max(p.w, .2); vU = uv; vA = vec3(uv * w, w); vC = color; vD = -mv.z; gl_Position = p; }'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D map; uniform vec3 nieblaColor; uniform float cerca, lejos;',
        'varying vec3 vC; varying vec2 vU; varying vec3 vA; varying float vD;',
        'void main(){ vec2 uv = mix(vU, vA.xy / vA.z, .3);',                          // la textura se tuerce un poco
        '  vec3 c = texture2D(map, uv).rgb * vC;',
        '  gl_FragColor = vec4(mix(c, nieblaColor, smoothstep(cerca, lejos, vD)), 1.); }'
      ].join('\n')
    });
  },
  iniciar: function (R) {
    var P = this; P.R = R; P.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); P.esc = new THREE.Scene();
    P.cuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); P.esc.add(P.cuad);
    var vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    P.mFos = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null } }, vertexShader: vs,
      fragmentShader: 'uniform sampler2D a, b; varying vec2 v; void main(){ vec3 s = texture2D(a, v).rgb, p = texture2D(b, v).rgb; gl_FragColor = vec4(max(s, p * vec3(.84, .74, .72) - .012), 1.); }' });
    P.mFin = new THREE.ShaderMaterial({ uniforms: { a: { value: null }, t: P.uni.t }, vertexShader: vs,
      fragmentShader: [
        'uniform sampler2D a; uniform float t; varying vec2 v;',
        'float bayer(vec2 p){ vec2 q = floor(mod(p, 4.)); float i = q.x + q.y * 4.;',
        '  float m = 0.; if(i<.5)m=0.;else if(i<1.5)m=8.;else if(i<2.5)m=2.;else if(i<3.5)m=10.;else if(i<4.5)m=12.;else if(i<5.5)m=4.;else if(i<6.5)m=14.;else if(i<7.5)m=6.;',
        '  else if(i<8.5)m=3.;else if(i<9.5)m=11.;else if(i<10.5)m=1.;else if(i<11.5)m=9.;else if(i<12.5)m=15.;else if(i<13.5)m=7.;else if(i<14.5)m=13.;else m=5.; return (m + .5) / 16.; }',
        'float az(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + t * 7.) * 43758.5453); }',
        'void main(){ vec3 c = texture2D(a, v).rgb; c += (az(gl_FragCoord.xy) - .5) * .05;',  // grano
        '  float n = 5.; c = floor(c * n + bayer(gl_FragCoord.xy)) / n;',                    // pocos niveles por canal, tramados
        '  gl_FragColor = vec4(c, 1.); }'
      ].join('\n') });
  },
  talla: function (w, h) {
    var o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    ['rE', 'rA', 'rB'].forEach(function (k) { if (O.post[k]) O.post[k].dispose(); });
    this.rE = new THREE.WebGLRenderTarget(w, h, Object.assign({ depthBuffer: true }, o));
    this.rA = new THREE.WebGLRenderTarget(w, h, o); this.rB = new THREE.WebGLRenderTarget(w, h, o);
    this.uni.res.value.set(w, h);
  },
  pintar: function (escena, cam, t) {
    var P = this, R = P.R; P.uni.t.value = t;
    R.setRenderTarget(P.rE); R.render(escena, cam);
    P.cuad.material = P.mFos; P.mFos.uniforms.a.value = P.rE.texture; P.mFos.uniforms.b.value = P.rA.texture;
    R.setRenderTarget(P.rB); R.render(P.esc, P.cam);
    P.cuad.material = P.mFin; P.mFin.uniforms.a.value = P.rB.texture;
    R.setRenderTarget(null); R.render(P.esc, P.cam);
    var x = P.rA; P.rA = P.rB; P.rB = x;
  }
};
