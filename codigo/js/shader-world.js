/* LUZ = SONIDO. No hay lámparas: cada superficie se ilumina cuando la alcanza
   el frente de onda de algo que ha sonado. El historial de volumen y altura de
   cada fuente vive en una textura; la distancia decide qué instante te llega. */
O.glsl = {
  common: `
  uniform float uT; uniform vec3 uCam; uniform sampler2D uHist; uniform vec3 uSrc[4];
  uniform float uBreath, uStill, uCorrupt, uDay, uLoud, uAura; uniform sampler2D uMem;
  float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
  float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  // ruido 3D leído de una textura (una lectura en vez de ocho cálculos)
  uniform sampler2D uNoise;
  float vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 c=(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.;vec2 r=texture2D(uNoise,c).rg;return mix(r.x,r.y,f.z);}
  // memoria: glifos de 8x8 a un bit, simétricos, leídos de un autómata vivo
  float glyph(vec2 uv,float id){vec2 c=floor(fract(uv)*8.);c.x=min(c.x,7.-c.x);
    float a=h21(c+id*17.3),b=h21(floor(c*.5)+id*5.1);return step(.5,mix(a,b,step(.45,h11(id))));}
  float mem(vec2 cell){return texture2D(uMem,(cell+.5)/64.).r;}`,

  vert: `
  attribute vec4 aA; varying vec3 vP,vN,vL; varying vec4 vA; varying float vGlow; varying vec4 vQ;
  uniform float uT,uBreath,uAmp,uCorrupt; uniform vec4 uNote[8]; uniform vec4 uGaze; uniform vec2 uSnap;
  #ifdef KID
  uniform vec4 uPose,uHead; // paso, cuánto anda, canto, respiración · giro, cabeceo, ladeo, mecerse
  void rx(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.yz=mat2(c,s,-s,c)*p.yz;p+=o;n.yz=mat2(c,s,-s,c)*n.yz;}
  void ry(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xz=mat2(c,-s,s,c)*p.xz;p+=o;n.xz=mat2(c,-s,s,c)*n.xz;}
  void rz(inout vec3 p,inout vec3 n,vec3 o,float a){float c=cos(a),s=sin(a);p-=o;p.xy=mat2(c,s,-s,c)*p.xy;p+=o;n.xy=mat2(c,s,-s,c)*n.xy;}
  // muñeco de piezas rígidas: cada hueso gira entero, sin piel que lo disimule
  void bones(inout vec3 p,inout vec3 n){
    float b=floor(aA.z+.5),w=sin(uPose.x)*uPose.y,sd=p.x<0.?-1.:1.;
    if(b==1.||b==2.){float k=b==1.?1.:-1.;rx(p,n,vec3(0.,.7,0.),k*w*.62);p.y+=max(0.,k*cos(uPose.x))*uPose.y*.07;return;}
    if(b==9.){p.y=(p.y-1.39)*(1.+uPose.z*2.6)+1.39-uPose.z*.02;p.x*=1.+uPose.z*.5;}
    if(b==6.||b==7.){rx(p,n,vec3(0.,1.56,-.02),-uHead.y*.8-.25*w+.05*sin(uPose.w*2.));rz(p,n,vec3(sd*.15,1.55,0.),sd*(.12*uPose.y+.10*uPose.z+.05*sin(uPose.w+sd)));}
    if(b>=5.&&b!=8.){rx(p,n,vec3(0.,1.33,0.),uHead.y-uPose.z*.62);ry(p,n,vec3(0.),uHead.x);rz(p,n,vec3(0.,1.33,0.),uHead.z);}
    if(b==3.||b==4.){float k=b==3.?1.:-1.;rx(p,n,vec3(0.,1.2,0.),uPose.z*1.15-k*w*.35-.03*sin(uPose.w*1.7+k));rz(p,n,vec3(sd*.22,1.2,0.),-sd*uPose.z*.22);}
    if(b!=8.)p.z+=sin(uPose.w)*.006*step(.8,p.y);
    p.y+=abs(cos(uPose.x))*uPose.y*.035+sin(uPose.w)*.008*step(.8,p.y);
    rz(p,n,vec3(0.,.1,0.),uHead.w*smoothstep(.0,.7,p.y));
  }
  #endif
  void main(){
    vec3 p=position; vA=aA; vL=position; vGlow=0.; vec3 n=normal;
    #ifdef KID
      bones(p,n); vA.z=0.;vA.w=0.;
    #endif
    if(aA.x>3.5&&aA.x<4.5){
      for(int i=0;i<8;i++){vec2 d=aA.zw-uNote[i].xy;vGlow+=uNote[i].z*exp(-dot(d,d)*4.5);}
      vec2 g=aA.zw-uGaze.xy;vGlow+=uGaze.z*exp(-dot(g,g)*3.2);
      vGlow+=uAmp;
      p.y+=min(vGlow,1.3)*.34; // el tubo que suena sube, como un pistón
      p.xz+=n.xz*vGlow*(.05+.05*sin(uT*61.+p.y*9.));
      p.z+=uBreath*(.9*cos(p.x*.22)+.25*sin(p.x*2.+uT)); p.x*=1.+uBreath*.035;
    }
    if(aA.x>4.5&&aA.x<5.5) p+=n*uAmp*.03*sin(uT*47.+p.y*20.);
    vec4 w=vec4(p,1.);
    #ifdef USE_INSTANCING
      w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
    #endif
    w=modelMatrix*w; vN=normalize(mat3(modelMatrix)*n);
    if(aA.x<1.5){ w.x*=1.-uBreath*.02*smoothstep(0.,20.,w.y); }
    vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; vQ=vec4(vP*gl_Position.w,gl_Position.w);
    if(gl_Position.w>.05){vec3 q=gl_Position.xyz/gl_Position.w;q.xy=floor(q.xy*uSnap+.5)/uSnap;gl_Position.xyz=q*gl_Position.w;}
  }`,

  frag: `
  varying vec3 vP,vN,vL; varying vec4 vA; varying float vGlow; varying vec4 vQ;
  uniform float uAmp,uFall; uniform vec4 uMode; uniform vec2 uDust; uniform vec3 uKid[8]; uniform float uGaze2;
  float cham(vec2 p,float n,float m){return cos(n*p.x)*cos(m*p.y)-cos(m*p.x)*cos(n*p.y);}
  float waves(vec3 N){
    float s=0.;
    for(int i=0;i<4;i++){
      vec3 L=uSrc[i]-vP;float d=length(L);L/=d;
      vec4 h=texture2D(uHist,vec2(fract((uT-d/26.)*60./256.),(float(i)+.5)/4.));
      float ring=.62+.38*sin(d*(4.+h.g*20.)-uT*9.);
      s+=h.r*ring*(.28+.72*max(dot(N,L),0.))/(1.+d*d*.0016);
    }
    return s;
  }
  void main(){
    vec3 V=uCam-vP;float D=length(V);V/=D;
    float k=floor(vA.x+.5);vec3 N=normalize(vN);
    if(k==9.)N=normalize(cross(dFdx(vP),dFdy(vP)));
    if(dot(N,V)<0.)N=-N;
    float al=vA.y,e=0.,rim=pow(1.-max(dot(N,V),0.),3.);
    float hi=smoothstep(1.,24.,vP.y);
    float sky=.10+.24*abs(N.x)*(.35+hi)+.10*max(N.y,0.)+.16*max(N.z,0.)*(.5+.5*hi);
    float T=floor(uT*18.);
    if(k==0.){ // hormigón encofrado
      // textura de 32 téxeles por casilla, interpolada sin perspectiva: se tuerce al andar
      vec3 tq=floor(mix(vP,vQ.xyz/vQ.w,.55)*14.)/14.;
      float n=vn(tq*vec3(.5,.35,.5))*.5+vn(tq*vec3(2.3,.9,2.3))*.3+h31(tq*7.)*.28;
      float seam=smoothstep(.04,.0,abs(fract(vP.y*.5)-.5)*2.-.0)*.0+step(.94,fract(tq.y*.62))+step(.955,fract((abs(N.x)>.5?tq.z:tq.x)*.41));
      float drip=smoothstep(.55,.9,vn(vec3(tq.x*3.,tq.y*.18,tq.z*3.)));
      al*=(.35+1.*n)*(1.-seam*.6)*(1.-drip*.65);
      // la memoria asoma por debajo del muro
      vec2 q=abs(N.x)>.5?tq.zy:abs(N.z)>.5?tq.xy:tq.xz; q*=1.4; vec2 cell=floor(q);
      float m=mem(cell); float on=step(1.-uCorrupt*.55,h21(floor(cell/3.)+floor(uT*.35)*.0+7.));
      al=mix(al,glyph(q,floor(m*24.)+h21(cell*0.+floor(cell/2.))*9.)*(.5+m),on);
      e+=on*.02*m;
    } else if(k==1.){ // acero
      vec3 R=reflect(-V,N); al*=.35+.9*pow(.5+.5*sin(R.y*7.+R.x*3.),4.)+.35*h31(floor(vL*18.)); e+=rim*.05;
    } else if(k==2.||k==7.){ // intemperie: estática
      vec2 g=k==2.?floor(vec2(atan(vP.x,vP.z)*220.,vP.y*7.)):floor(vL.xy*34.);
      float st=h21(g+T*13.);
      float band=.5+.5*sin(vP.y*.35-uT*1.7+4.*vn(vP*.08+uT*.05));
      e=mix(st*(.16+.62*band)+uLoud*.3*st,.75+.2*st,uDay)*al; al=0.;
    } else if(k==3.){ // suelo: polvo que dibuja figuras de Chladni
      vec2 p=vP.xz/9.*3.14159; float r=length(vP.xz);
      float a=abs(cham(p,uMode.x,uMode.y)),b=abs(cham(p,uMode.z,uMode.w));
      float gr=.35+.65*h21(floor(vP.xz*28.)); float fall=exp(-r*.085);
      float la=smoothstep(.17,0.,a),lb=smoothstep(.12,0.,b);
      e+=(la*uDust.x*.62+lb*uDust.y*.9)*gr*fall;
      e+=smoothstep(.09,0.,abs(r-7.6))*.16*gr;
      vec2 fq=floor(vP.xz*12.)/12.;float n=vn(vec3(fq*.7,1.))*.7+h21(fq*31.)*.35; al*=.3+n*.8; al*=1.-.55*max(step(.95,fract(fq.x*.25)),step(.95,fract(fq.y*.25)));
      float puddle=smoothstep(.56,.62,vn(vec3(vP.xz*.22,4.)));
      vec3 R=reflect(-V,vec3(0,1,0)); float wy=vP.x+R.x/max(R.y,.05)*0.;
      e+=puddle*pow(1.-max(V.y,0.),4.)*(.16+.25*h21(floor(vec2(atan(R.x,R.z)*90.,R.y*60.))+T))*(.5+.5*sin(vP.z*3.+uT));
      for(int i=0;i<8;i++){vec3 q=vP-uKid[i];e+=.05/(1.+dot(q,q)*1.6);}
    } else if(k==4.){ // tubo
      vec3 R=reflect(-V,N); float m=.5+.5*sin(R.x*5.+R.y*2.); al*=.25+1.9*m*m*m+.3*vn(vec3(vP.xz*6.,vP.y*.6)); e+=al*(.05+.09*smoothstep(2.,20.,vP.y));
      float node=pow(abs(sin(vL.y*(2.4+vA.w*.35))),2.);
      e+=vGlow*(.25+.75*node)*(.55+.45*h21(floor(vL.xy*30.)+T));
      e+=rim*(.05+.1*uBreath);
    } else if(k==5.){ // chicos: solo los alumbra su pantalla
      vec3 q=vec3(0.,1.02,.42)-vL;float d=length(q); float lp=max(dot(normalize(vN),vN),0.);
      float loc=max(dot(normalize(q),normalize(cross(dFdx(vL),dFdy(vL)))),0.);
      e+=min(al*(.1/(.06+d*d))*(.22+.78*loc)*(.6+.4*h11(T*.3))*.34,.62)*(1.-uDay); e+=rim*.1+uAmp*al*.35; al*=.42;
    } else if(k==6.){ al=.0; e=0.; }
    else if(k==8.){ // congregación
      if(h21(gl_FragCoord.xy+T)>uStill*uStill*(.36+.6*rim)*smoothstep(1.2,5.,D)*(.45+.55*vn(vec3(vP.xy*2.,uT*.6))))discard; e=.2+rim*.6; al=0.;
    } else if(k==9.){ // sábana
      float w=.5+.5*sin(vL.x*30.)*sin(vL.y*30.);
      float fold=pow(1.-abs(dot(N,V)),1.4);
      if(h21(gl_FragCoord.xy+7.*T)>.80+fold*.3)discard;
      float mole=smoothstep(.2,.0,abs(length(fract(vL.xy*3.5+.5*vn(vec3(vL.xy*2.,uT*.3)))-.5)-.28));
      float fo=.5+.5*sin(atan(vL.y,vL.x)*13.+vL.z+length(vL.xy)*3.);
      e=.03+.55*fold*fold+.13*fo*smoothstep(.5,1.6,length(vL.xy))+.10*max(N.y,0.)+mole*(.09+uAmp*.4)*smoothstep(1.5,.2,length(vL.xy)); al=.32*(.4+.6*fo); e*=1.-uFall*.75;
    }
    else if(k==10.){vec2 q=abs(N.x)>.5?vP.zy:vP.xy;q=floor(q*22.)/22.;float s=step(.5,fract(q.x*2.2));vec2 c=q*vec2(2.2,1.6);al*=.62+.16*s-.3*(1.-step(.5,abs(fract(c.x)-.5)*2.+abs(fract(c.y)-.5)*2.))*(.6+.4*h21(floor(c)));al*=1.-.35*smoothstep(.55,.8,vn(vec3(q*.7,2.)));al*=mix(.45,1.,step(.12,vP.y));}
    else if(k==11.){vec3 q=vP*3.2;vec3 g=step(.06,fract(q));float m=abs(N.y)>.5?g.x*g.z:abs(N.x)>.5?g.y*g.z:g.x*g.y;al*=.35+.65*m*(.85+.15*h31(floor(q)));}
    else if(k==12.){vec2 q=floor(vP.xz*26.);al*=.34+.34*h21(q)+.18*step(.5,fract((q.x+q.y)*.125));al*=1.-.4*smoothstep(.6,.75,vn(vec3(vP.xz*.5,7.)));}
    else if(k==13.){vec2 g=step(.03,fract(vP.xz*.83));al*=(.4+.6*g.x*g.y)*(.9+.1*h21(floor(vP.xz*18.)));}
    else if(k==14.){vec2 q=vP.xz;float r=sin(q.x*5.+uT*1.3+sin(q.y*4.+uT))*sin(q.y*6.-uT*1.1+sin(q.x*3.));al=.25;e+=.18+.5*smoothstep(.55,.95,abs(r));}
    float w=waves(N); float f=exp(-D*.015);
    float au=uAura/(1.+D*D*.13)*max(dot(N,V),.15);
    float lum=al*(sky+w*1.5+au+uDay*.55*(.4+.6*max(N.z,0.)))+e;
    if(k!=2.)lum=lum*f+(1.-f)*.075*(.7+w);
    // G y B llevan orientación y distancia: el revelado saca de ahí las aristas
    float code=k==2.||k==7.||k==8.||k==9.?0.:k==4.||k==14.?.5:.5+.5*dot(N,vec3(.52,.31,.79));
    gl_FragColor=vec4(lum,code,k==2.?0.:clamp(1.-log(1.+D)/4.4,0.,1.),1.);
  }`,

  sheetVert: `
  attribute vec4 aA; varying vec3 vP,vN,vL; varying vec4 vA; varying float vGlow; varying vec4 vQ;
  uniform float uT,uPh,uFall,uAmp,uBed; uniform vec2 uSnap;
  void main(){
    vec2 q=position.xy; float r=length(q),a=atan(q.y,q.x); vA=vec4(9.,.8,0.,0.); vL=vec3(q,0.); vGlow=0.; vN=vec3(0,1,0);
    float cap=min(r/.72,1.)*1.57, out1=max(r-.72,0.);
    float c=sin(uPh-r*1.9); float sk=smoothstep(.3,1.9,r);
    float rr=.72*sin(cap)+out1*(.16+.12*c);
    rr*=1.+sk*(.26*sin(a*6.+uPh*.35)+.13*sin(a*13.-uPh*.5+r*4.))+.2*c*smooth_(r);
    float y=.55*cos(cap)-out1*(1.15-.1*c)+.09*c;
    vec3 p=vec3(cos(a)*rr,y,sin(a)*rr);
    p.x+=sk*.22*sin(uT*.9+p.y*2.4+uPh*.2);p.z+=sk*.22*cos(uT*.7+p.y*2.1);
    p+=uAmp*.05*sin(vec3(37.,41.,29.)*uT+q.xyx*20.);
    vec3 g=vec3(q.x*1.1,.03+.10*abs(sin(q.x*5.+sin(q.y*4.)*2.))*exp(-r*.4),q.y*1.1);
    float k=uFall*uFall;
    vec4 w=modelMatrix*vec4(p,1.); vec4 gw=vec4(modelMatrix[3].x+g.x*mix(1.6,.62,step(.1,uBed)),g.y+uBed,modelMatrix[3].z+g.z*mix(1.6,1.05,step(.1,uBed)),1.);
    w=mix(w,gw,smoothstep(0.,1.,k)); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; vQ=vec4(vP*gl_Position.w,gl_Position.w);
    if(gl_Position.w>.05){vec3 q=gl_Position.xyz/gl_Position.w;q.xy=floor(q.xy*uSnap+.5)/uSnap;gl_Position.xyz=q*gl_Position.w;}
  }`.replace('smooth_(r)', 'smoothstep(.2,1.3,r)'),

  /* RETÍCULO: laberinto de bolas y varillas, trazado voxel a voxel */
  cage: `
  varying vec2 vUv; uniform vec2 uRes; uniform vec3 uPos; uniform vec2 uDir; uniform float uFov,uNext,uHit,uRot; uniform sampler2D uMap;
  vec4 cell(vec2 c){return texture2D(uMap,(floor(c)+.5)/32.);}
  void main(){
    vec2 s=(vUv*2.-1.)*vec2(uRes.x/uRes.y,1.)*uFov;
    float cr=cos(uRot),sr=sin(uRot);s=mat2(cr,sr,-sr,cr)*s;
    vec3 fw=vec3(uDir.x,0.,uDir.y),rt=vec3(-uDir.y,0.,uDir.x);
    vec3 rd=normalize(fw+rt*s.x+vec3(0,1,0)*s.y),ro=uPos;
    rd+=1e-5; float lum=0.,best=60.; const float S=2.; // dos átomos por casilla
    float tf=(rd.y<0.?-ro.y:3.-ro.y)/rd.y; vec3 fp=ro+rd*tf;
    vec3 o=ro*S,v=floor(o),st=sign(rd),inv=1./abs(rd),tm=(st*(v-o)+st*.5+.5)*inv;
    float t=0.; float T=floor(uT*10.);
    for(int i=0;i<${O.touch ? 32 : 52};i++){
      if(v.y>=0.&&v.y<6.){
        vec4 m=cell(v.xz/S); float ty=floor(m.r*8.+.5);
        if(ty>.5&&h31(mod(v,64.)+3.)<m.g){
          float nx=step(abs(ty-uNext),.1);
          vec3 c=v+.5+.09*sin(uT*(2.+ty)+v.zxy*2.4)+m.b*.35*(vec3(h31(v+T),h31(v+T+3.),h31(v+T+7.))-.5);
          float R=.17+.055*ty+nx*.07*sin(uT*5.);
          vec3 oc=o-c;float b=dot(oc,rd),q=dot(oc,oc)-R*R,dd=b*b-q;
          float th=-b-sqrt(max(dd,0.));
          if(dd>0.&&th>.05){vec3 n=(oc+rd*th)/R;float g=glyph(n.xy*.8+.5,ty+floor(mem(v.xz)*6.));
            float sh=max(dot(n,normalize(vec3(.4,.7,0.)-rd)),0.);
            lum=(.12+.9*sh*sh)*(.4+.6*g)+pow(1.-max(dot(n,-rd),0.),3.)*.5*(1.+nx*.25)+nx*(.10+.16*sin(uT*5.)); best=th;break;}
          float bt=99.;vec3 bn=vec3(0.); // enlaces, algunos colgando
          for(int a=0;a<3;a++){vec3 ax=a==0?vec3(1,0,0):a==1?vec3(0,1,0):vec3(0,0,1);
            vec3 x=oc-ax*dot(oc,ax),y=rd-ax*dot(rd,ax);float A=dot(y,y),B=dot(x,y),C=dot(x,x)-.0042,E=B*B-A*C;
            if(E>0.){float h=(-B-sqrt(E))/A;vec3 hp=oc+rd*h;if(h>.05&&abs(dot(hp,ax))<.56&&h<bt){bt=h;bn=normalize(hp-ax*dot(hp,ax));}}}
          if(bt<90.){lum=.1+.55*max(dot(bn,-rd),0.);best=bt;break;}
        }
      }
      if(tm.x<tm.y&&tm.x<tm.z){t=tm.x;v.x+=st.x;tm.x+=inv.x;}else if(tm.y<tm.z){t=tm.y;v.y+=st.y;tm.y+=inv.y;}else{t=tm.z;v.z+=st.z;tm.z+=inv.z;}
      if(t>50.)break;
    }
    best/=S;
    if(tf<best){vec2 q=fp.xz*(rd.y<0.?2.:1.);float m=mem(floor(q));float g=glyph(q,floor(m*30.));
      float near=length(fp.xz-uPos.xz);
      lum=rd.y<0.?g*(.12+.5*m)+smoothstep(.1,0.,abs(near-fract(uHit)*14.))*.8*step(.01,uHit):g*.1*step(.6,m); best=tf;}
    lum*=exp(-best*.17); lum+=(1.-exp(-best*.12))*.05*h21(gl_FragCoord.xy+T);
    gl_FragColor=vec4(lum*1.35,0.,0.,1.);
  }`
};
