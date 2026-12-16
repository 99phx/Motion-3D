// Render volumétrico em espaço local. O resultado de cada volume é uma camada RGBA.
#include <cmath>
#include <cstdio>
#include <algorithm>
#include <cstdlib>
#include <vector>
using namespace std;
const int n=64;
float noisegrid[n*n*n]; unsigned seed=631;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return seed/4294967296.f;}
float sat(float a){return max(0.f,min(a,1.f));}
float sm(float a){return a*a*(3-2*a);}
float mix(float a,float b,float t){return a+(b-a)*t;}
float noise(float x,float y,float z){
 int u=floorf(x),v=floorf(y),w=floorf(z);
 x=sm(x-u);y=sm(y-v);z=sm(z-w);
 auto g=[&](int xx,int yy,int zz){return noisegrid[(xx&63)+((yy&63)<<6)+((zz&63)<<12)];};
 auto row=[&](int Y,int Z){return mix(g(u,Y,Z),g(u+1,Y,Z),x);};
 return mix(mix(row(v,w),row(v+1,w),y),mix(row(v,w+1),row(v+1,w+1),y),z);
}
struct B{float x,y,z,r;};
vector<B> balls;
float dens(float x,float y,float z){
 float a=-2;
 for(auto b:balls){
  float X=x-b.x,Y=y-b.y,Z=z-b.z;
  float d=b.r-sqrtf(X*X+Y*Y+Z*Z);
  float k=max(.16f-fabsf(a-d),0.f);
  a=max(a,d)+k*k/.64f;
 }
 if(a<-.32f)return 0;
 float f=3.45,amp=.34;
 for(int i=0;i<6;i++,f*=2.13f,amp*=.54f)a+=amp*(noise(x*f,y*f,z*f)-.52f);
 return sat(4.6f*a);
}
int main(int argc,char** argv){
 int W=atoi(argv[1]),H=W/2;
 seed=atoi(argv[2])*47135+109;
 for(auto &v:noisegrid)v=rnd();
 for(int i=0;i<9;i++){float t=(i-4)/4.f;balls.push_back({t*1.42f,-.29f+.24f*rnd()+.14f*(1-t*t),rnd()*.3f-.2f,.26f+.24f*(1-t*t)+rnd()*.105f});}
 for(int i=0;i<8;i++)balls.push_back({(rnd()-.5f)*2.38f,-.28f+rnd()*.35f,rnd()*.6f-.05f,.15f+.29f*rnd()});
 balls.push_back({rnd()-.5f,.26f,.04f,.42f+rnd()*.14f});
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){
  float x=(i-W*.5f)*4.35f/W,y=(H*.5f-j)*4.35f/W;
  float tr=1,r=0,g=0,b=0;
  for(float z=.98f-.023f*rnd();z>-.91f&&tr>.002;z-=.027f){
   float d=dens(x,y,z);if(d<=.002)continue;
   float oc=0;
   for(float t:{.046f,.109f,.195f,.32f,.51f,.77f})oc+=dens(x+t*.76f,y+t*.85f,z-t*.25f);
   float lit=expf(-oc*.61f),a=1-expf(-d*.57f),sky=sat(.6f+y*.59f+z*.18f);
   r+=tr*a*(.39f+.34f*sky+.49f*lit);
   g+=tr*a*(.54f+.29f*sky+.31f*lit);
   b+=tr*a*(.78f+.19f*sky+.072f*lit);
   tr*=1-a;
  }
  float q=1/max(.001f,1-tr);
  for(float k:{r*q,g*q,b*q,(1-tr)*sm(sat(10*(2.17f-fabsf(x))))*sm(sat(10*(1.08f-fabsf(y))))})putchar(int(255*sat(k)+.5f));
 }
}
