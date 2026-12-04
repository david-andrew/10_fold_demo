var Bt=Object.defineProperty;var Ot=(e,t,n)=>t in e?Bt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var nt=(e,t,n)=>Ot(e,typeof t!="symbol"?t+"":t,n);import{al as Ut,a7 as ot,am as We,an as ce,ao as Tt,z as Ge,ap as vt,V as B,k as Rt,aq as Se,ar as xt,a as Ft,as as Me,K as jt,at as me,au as Nt,r as te,M as $e,av as Vt,ak as Wt}from"./index-CSqX_5gj.js";const st=new Ge,ve=new B;class bt extends Ut{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";const t=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],n=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],o=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(o),this.setAttribute("position",new ot(t,3)),this.setAttribute("uv",new ot(n,2))}applyMatrix4(t){const n=this.attributes.instanceStart,o=this.attributes.instanceEnd;return n!==void 0&&(n.applyMatrix4(t),o.applyMatrix4(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(t){let n;t instanceof Float32Array?n=t:Array.isArray(t)&&(n=new Float32Array(t));const o=new We(n,6,1);return this.setAttribute("instanceStart",new ce(o,3,0)),this.setAttribute("instanceEnd",new ce(o,3,3)),this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(t){let n;t instanceof Float32Array?n=t:Array.isArray(t)&&(n=new Float32Array(t));const o=new We(n,6,1);return this.setAttribute("instanceColorStart",new ce(o,3,0)),this.setAttribute("instanceColorEnd",new ce(o,3,3)),this}fromWireframeGeometry(t){return this.setPositions(t.attributes.position.array),this}fromEdgesGeometry(t){return this.setPositions(t.attributes.position.array),this}fromMesh(t){return this.fromWireframeGeometry(new Tt(t.geometry)),this}fromLineSegments(t){const n=t.geometry;return this.setPositions(n.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ge);const t=this.attributes.instanceStart,n=this.attributes.instanceEnd;t!==void 0&&n!==void 0&&(this.boundingBox.setFromBufferAttribute(t),st.setFromBufferAttribute(n),this.boundingBox.union(st))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new vt),this.boundingBox===null&&this.computeBoundingBox();const t=this.attributes.instanceStart,n=this.attributes.instanceEnd;if(t!==void 0&&n!==void 0){const o=this.boundingSphere.center;this.boundingBox.getCenter(o);let s=0;for(let i=0,r=t.count;i<r;i++)ve.fromBufferAttribute(t,i),s=Math.max(s,o.distanceToSquared(ve)),ve.fromBufferAttribute(n,i),s=Math.max(s,o.distanceToSquared(ve));this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}applyMatrix(t){return console.warn("THREE.LineSegmentsGeometry: applyMatrix() has been renamed to applyMatrix4()."),this.applyMatrix4(t)}}Me.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Ft(1,1)},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};Se.line={uniforms:xt.merge([Me.common,Me.fog,Me.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		void trimSegment( const in vec4 start, inout vec4 end ) {

			// trim end segment so it terminates between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column
			float nearEstimate = - 0.5 * b / a;

			float alpha = ( nearEstimate - start.z ) / ( end.z - start.z );

			end.xyz = mix( start.xyz, end.xyz, alpha );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? dashScale * instanceDistanceStart : dashScale * instanceDistanceEnd;
				vUv = uv;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					trimSegment( start, end );

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					trimSegment( end, start );

				}

			}

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = normalize( mix( start.xyz, end.xyz, 0.5 ) );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;
				clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			float alpha = opacity;

			#ifdef WORLD_UNITS

				// Find the closest points on the view ray and the line segment
				vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
				vec3 lineDir = worldEnd - worldStart;
				vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

				vec3 p1 = worldStart + lineDir * params.x;
				vec3 p2 = rayEnd * params.y;
				vec3 delta = p1 - p2;
				float len = length( delta );
				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};class wt extends Rt{constructor(t){super({type:"LineMaterial",uniforms:xt.clone(Se.line.uniforms),vertexShader:Se.line.vertexShader,fragmentShader:Se.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(t)}get color(){return this.uniforms.diffuse.value}set color(t){this.uniforms.diffuse.value=t}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(t){t===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(t){this.uniforms.linewidth&&(this.uniforms.linewidth.value=t)}get dashed(){return"USE_DASH"in this.defines}set dashed(t){t===!0!==this.dashed&&(this.needsUpdate=!0),t===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(t){this.uniforms.dashScale.value=t}get dashSize(){return this.uniforms.dashSize.value}set dashSize(t){this.uniforms.dashSize.value=t}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(t){this.uniforms.dashOffset.value=t}get gapSize(){return this.uniforms.gapSize.value}set gapSize(t){this.uniforms.gapSize.value=t}get opacity(){return this.uniforms.opacity.value}set opacity(t){this.uniforms&&(this.uniforms.opacity.value=t)}get resolution(){return this.uniforms.resolution.value}set resolution(t){this.uniforms.resolution.value.copy(t)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(t){this.defines&&(t===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),t===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}}const Re=new me,rt=new B,it=new B,G=new me,$=new me,X=new me,Fe=new B,je=new te,k=new Nt,at=new B,xe=new Ge,be=new vt,Y=new me;let Z,ae;function ct(e,t,n){return Y.set(0,0,-t,1).applyMatrix4(e.projectionMatrix),Y.multiplyScalar(1/Y.w),Y.x=ae/n.width,Y.y=ae/n.height,Y.applyMatrix4(e.projectionMatrixInverse),Y.multiplyScalar(1/Y.w),Math.abs(Math.max(Y.x,Y.y))}function Ht(e,t){const n=e.matrixWorld,o=e.geometry,s=o.attributes.instanceStart,i=o.attributes.instanceEnd,r=Math.min(o.instanceCount,s.count);for(let a=0,c=r;a<c;a++){k.start.fromBufferAttribute(s,a),k.end.fromBufferAttribute(i,a),k.applyMatrix4(n);const l=new B,u=new B;Z.distanceSqToSegment(k.start,k.end,u,l),u.distanceTo(l)<ae*.5&&t.push({point:u,pointOnLine:l,distance:Z.origin.distanceTo(u),object:e,face:null,faceIndex:a,uv:null,uv1:null})}}function qt(e,t,n){const o=t.projectionMatrix,i=e.material.resolution,r=e.matrixWorld,a=e.geometry,c=a.attributes.instanceStart,l=a.attributes.instanceEnd,u=Math.min(a.instanceCount,c.count),d=-t.near;Z.at(1,X),X.w=1,X.applyMatrix4(t.matrixWorldInverse),X.applyMatrix4(o),X.multiplyScalar(1/X.w),X.x*=i.x/2,X.y*=i.y/2,X.z=0,Fe.copy(X),je.multiplyMatrices(t.matrixWorldInverse,r);for(let m=0,g=u;m<g;m++){if(G.fromBufferAttribute(c,m),$.fromBufferAttribute(l,m),G.w=1,$.w=1,G.applyMatrix4(je),$.applyMatrix4(je),G.z>d&&$.z>d)continue;if(G.z>d){const S=G.z-$.z,v=(G.z-d)/S;G.lerp($,v)}else if($.z>d){const S=$.z-G.z,v=($.z-d)/S;$.lerp(G,v)}G.applyMatrix4(o),$.applyMatrix4(o),G.multiplyScalar(1/G.w),$.multiplyScalar(1/$.w),G.x*=i.x/2,G.y*=i.y/2,$.x*=i.x/2,$.y*=i.y/2,k.start.copy(G),k.start.z=0,k.end.copy($),k.end.z=0;const h=k.closestPointToPointParameter(Fe,!0);k.at(h,at);const w=$e.lerp(G.z,$.z,h),M=w>=-1&&w<=1,z=Fe.distanceTo(at)<ae*.5;if(M&&z){k.start.fromBufferAttribute(c,m),k.end.fromBufferAttribute(l,m),k.start.applyMatrix4(r),k.end.applyMatrix4(r);const S=new B,v=new B;Z.distanceSqToSegment(k.start,k.end,v,S),n.push({point:v,pointOnLine:S,distance:Z.origin.distanceTo(v),object:e,face:null,faceIndex:m,uv:null,uv1:null})}}}class Gt extends jt{constructor(t=new bt,n=new wt({color:Math.random()*16777215})){super(t,n),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){const t=this.geometry,n=t.attributes.instanceStart,o=t.attributes.instanceEnd,s=new Float32Array(2*n.count);for(let r=0,a=0,c=n.count;r<c;r++,a+=2)rt.fromBufferAttribute(n,r),it.fromBufferAttribute(o,r),s[a]=a===0?0:s[a-1],s[a+1]=s[a]+rt.distanceTo(it);const i=new We(s,2,1);return t.setAttribute("instanceDistanceStart",new ce(i,1,0)),t.setAttribute("instanceDistanceEnd",new ce(i,1,1)),this}raycast(t,n){const o=this.material.worldUnits,s=t.camera;s===null&&!o&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.');const i=t.params.Line2!==void 0&&t.params.Line2.threshold||0;Z=t.ray;const r=this.matrixWorld,a=this.geometry,c=this.material;ae=c.linewidth+i,a.boundingSphere===null&&a.computeBoundingSphere(),be.copy(a.boundingSphere).applyMatrix4(r);let l;if(o)l=ae*.5;else{const d=Math.max(s.near,be.distanceToPoint(Z.origin));l=ct(s,d,c.resolution)}if(be.radius+=l,Z.intersectsSphere(be)===!1)return;a.boundingBox===null&&a.computeBoundingBox(),xe.copy(a.boundingBox).applyMatrix4(r);let u;if(o)u=ae*.5;else{const d=Math.max(s.near,xe.distanceToPoint(Z.origin));u=ct(s,d,c.resolution)}xe.expandByScalar(u),Z.intersectsBox(xe)!==!1&&(o?Ht(this,n):qt(this,s,n))}onBeforeRender(t){const n=this.material.uniforms;n&&n.resolution&&(t.getViewport(Re),this.material.uniforms.resolution.value.set(Re.z,Re.w))}}class $t extends bt{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(t){const n=t.length-3,o=new Float32Array(2*n);for(let s=0;s<n;s+=3)o[2*s]=t[s],o[2*s+1]=t[s+1],o[2*s+2]=t[s+2],o[2*s+3]=t[s+3],o[2*s+4]=t[s+4],o[2*s+5]=t[s+5];return super.setPositions(o),this}setColors(t){const n=t.length-3,o=new Float32Array(2*n);for(let s=0;s<n;s+=3)o[2*s]=t[s],o[2*s+1]=t[s+1],o[2*s+2]=t[s+2],o[2*s+3]=t[s+3],o[2*s+4]=t[s+4],o[2*s+5]=t[s+5];return super.setColors(o),this}fromLine(t){const n=t.geometry;return this.setPositions(n.attributes.position.array),this}}class Rn extends Gt{constructor(t=new $t,n=new wt({color:Math.random()*16777215})){super(t,n),this.isLine2=!0,this.type="Line2"}}const O=1e-6,kt=1e-9,lt=(e,t)=>[e[0]+t[0],e[1]+t[1]],j=(e,t)=>[e[0]-t[0],e[1]-t[1]],Ae=(e,t)=>[e[0]*t,e[1]*t],le=(e,t)=>e[0]*t[0]+e[1]*t[1],ee=(e,t)=>e[0]*t[1]-e[1]*t[0],fe=e=>Math.hypot(e[0],e[1]),U=(e,t)=>fe(j(e,t)),Pe=e=>Ae(e,1/fe(e)),se=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n],Ee=e=>[-e[1],e[0]],ke=(e,t)=>se(e,t,.5),St=(e,t)=>({p:e,d:Pe(j(t,e))}),Ke=(e,t)=>{const n=ke(e,t),o=Pe(Ee(j(t,e)));return{p:n,d:o}},K=(e,t)=>ee(e.d,j(t,e.p)),ft=(e,t,n)=>{const o=K(n,e),s=K(n,t);if(Math.abs(o-s)<1e-12)return null;const i=o/(o-s);return i<-O||i>1+O?null:se(e,t,i)},Kt={a:1,b:0,c:0,d:1,tx:0,ty:0},W=(e,t)=>[e.a*t[0]+e.b*t[1]+e.tx,e.c*t[0]+e.d*t[1]+e.ty],Jt=(e,t)=>[e.a*t[0]+e.b*t[1],e.c*t[0]+e.d*t[1]],ne=(e,t)=>({a:e.a*t.a+e.b*t.c,b:e.a*t.b+e.b*t.d,c:e.c*t.a+e.d*t.c,d:e.c*t.b+e.d*t.d,tx:e.a*t.tx+e.b*t.ty+e.tx,ty:e.c*t.tx+e.d*t.ty+e.ty}),ye=e=>{const t=e.a*e.d-e.b*e.c,n=e.d/t,o=-e.b/t,s=-e.c/t,i=e.a/t;return{a:n,b:o,c:s,d:i,tx:-(n*e.tx+o*e.ty),ty:-(s*e.tx+i*e.ty)}},Qt=e=>e.a*e.d-e.b*e.c,Je=e=>Qt(e)<0,de=e=>{const t=Ee(e.d),[n,o]=t,s=2*le(e.p,t);return{a:1-2*n*n,b:-2*n*o,c:-2*n*o,d:1-2*o*o,tx:s*n,ty:s*o}},De=(e,t)=>({p:W(e,t.p),d:Pe(Jt(e,t.d))}),re=e=>{let t=0;for(let n=0;n<e.length;n++)t+=ee(e[n],e[(n+1)%e.length]);return t/2},Xt=e=>{let t=0,n=0,o=0;for(let s=0;s<e.length;s++){const i=e[s],r=e[(s+1)%e.length],a=ee(i,r);o+=a,t+=(i[0]+r[0])*a,n+=(i[1]+r[1])*a}return o/=2,[t/(6*o),n/(6*o)]},pe=e=>re(e)<0?[...e].reverse():e,_e=1e-4,Yt=e=>{const t=[];for(const o of e)t.length>0&&U(t[t.length-1],o)<_e||t.push(o);for(;t.length>1&&U(t[0],t[t.length-1])<_e;)t.pop();const n=[];for(let o=0;o<t.length;o++){const s=t[(o-1+t.length)%t.length],i=t[o],r=t[(o+1)%t.length];Math.abs(ee(j(i,s),j(r,i)))<kt&&le(j(i,s),j(r,i))>0||n.push(i)}return n},he=(e,t,n)=>{const o=[],s=e.length;for(let i=0;i<s;i++){const r=e[i],a=e[(i+1)%s],c=n*K(t,r),l=n*K(t,a);if(c>=-O){if(o.push(r),l<-O&&c>O){const u=ft(r,a,t);u&&o.push(u)}}else if(l>O){const u=ft(r,a,t);u&&o.push(u)}}return Yt(o)},Ce=(e,t)=>{const n=he(e,t,1),o=he(e,t,-1),s=(a,c)=>{if(a.length<3)return!1;const l=Math.abs(re(a));return l>.001?!0:l<=1e-7?!1:a.reduce((d,m)=>Math.max(d,c*K(t,m)),0)>.01},i=s(n,1),r=s(o,-1);return i&&!r?{pos:e,neg:null}:!i&&r?{pos:null,neg:e}:!i&&!r?{pos:null,neg:null}:{pos:n,neg:o}},Zt=(e,t,n,o)=>{const s=pe(n),i=j(t,e);let r=0,a=1;const c=s.length;for(let l=0;l<c;l++){const u=j(s[(l+1)%c],s[l]),d=fe(u);if(d<_e)continue;const m=ee(u,j(e,s[l]))-o*d,g=ee(u,i);if(Math.abs(g)<1e-12){if(m<0)return 0;continue}const p=-m/g;if(g>0?p>r&&(r=p):p<a&&(a=p),r>=a)return 0}return(a-r)*fe(i)},en=(e,t)=>{let n=pe(e);const o=pe(t),s=o.length;for(let i=0;i<s;i++){if(n.length<3)return 0;const r=St(o[i],o[(i+1)%s]);n=he(n,r,1)}return n.length<3?0:Math.abs(re(n))},He=(e,t)=>en(e,t)>1e-4,Mt=(e,t,n=O)=>{const o=pe(e),s=o.length;for(let i=0;i<s;i++){const r=o[i],a=o[(i+1)%s],c=fe(j(a,r));if(!(c<_e)&&ee(j(a,r),j(t,r))<-n*c)return!1}return!0},Fn=(e,t)=>{let n=e[0],o=1/0,s=0;const i=e.length;for(let r=0;r<i;r++){const a=e[r],c=e[(r+1)%i],l=j(c,a),u=le(l,l),d=u<1e-12?0:Math.max(0,Math.min(1,le(j(t,a),l)/u)),m=se(a,c,d),g=U(m,t);g<o&&(o=g,n=m,s=r)}return{point:n,edge:s,distance:o}},At=(e,t,n,o)=>{const s=j(t,e),i=fe(s);if(i<O)return null;const r=Ae(s,1/i);if(Math.abs(ee(r,j(n,e)))>.005||Math.abs(ee(r,j(o,e)))>.005)return null;const a=0,c=i;let l=le(j(n,e),r),u=le(j(o,e),r);l>u&&([l,u]=[u,l]);const d=Math.max(a,l),m=Math.min(c,u);return m-d<.001?null:[lt(e,Ae(r,d)),lt(e,Ae(r,m))]},Qe=(e,t)=>{const n=[];for(let o=0;o<e.length;o++){const s=e[o],i=e[(o+1)%e.length];for(let r=0;r<t.length;r++){const a=t[r],c=t[(r+1)%t.length],l=At(s,i,a,c);l&&n.push(l)}}return n},tn=e=>({facets:[{poly:pe(e),iso:{...Kt},layer:0}],overrides:[]}),oe=e=>e.poly.map(t=>W(e.iso,t)),ut=new WeakMap,nn=.02,Q=e=>{const t=ut.get(e.facets);if(t)return t;const n=[],o=e.facets.length,s=e.facets.map(r=>{let a=1/0,c=1/0,l=-1/0,u=-1/0;for(const d of r.poly)d[0]<a&&(a=d[0]),d[0]>l&&(l=d[0]),d[1]<c&&(c=d[1]),d[1]>u&&(u=d[1]);return{x0:a,y0:c,x1:l,y1:u}}),i=.01;for(let r=0;r<o;r++){const a=s[r];for(let c=r+1;c<o;c++){const l=s[c];if(a.x1<l.x0-i||l.x1<a.x0-i||a.y1<l.y0-i||l.y1<a.y0-i)continue;const u=Qe(e.facets[r].poly,e.facets[c].poly);for(const d of u)U(d[0],d[1])<nn||n.push({a:r,b:c,seg:d})}}return ut.set(e.facets,n),n},Xe=(e,t)=>{for(const n of e.overrides)if(Ie(n.point,t.seg))return n;return null},Ie=(e,t)=>{const n=U(t[0],t[1]);return n<O?!1:Math.abs(U(e,t[0])+U(e,t[1])-n)<O*100},on=e=>ke(e.seg[0],e.seg[1]),Be=(e,t)=>{const n=t.map(p=>{var h;return((h=Xe(e,p))==null?void 0:h.angle)??null});if(e.overrides.length===0)return n;const o=t.length,s=t.map(p=>[W(e.facets[p.a].iso,p.seg[0]),W(e.facets[p.a].iso,p.seg[1])]),i=Array.from({length:o},(p,h)=>h),r=p=>{for(;i[p]!==p;)i[p]=i[i[p]],p=i[p];return p};for(let p=0;p<o;p++)for(let h=p+1;h<o;h++)r(p)!==r(h)&&At(s[p][0],s[p][1],s[h][0],s[h][1])&&(i[r(p)]=r(h));const a=e.facets.length,c=Array.from({length:a},(p,h)=>h),l=p=>{for(;c[p]!==p;)c[p]=c[c[p]],p=c[p];return p},u=new Set;for(let p=0;p<o;p++)n[p]!==null&&n[p]<180&&u.add(r(p));t.forEach((p,h)=>{u.has(r(h))&&!(n[h]!==null&&n[h]>=180)||(c[l(p.a)]=l(p.b))});const d=p=>{const h=l(t[p].a),w=l(t[p].b);return`${r(p)}:${Math.min(h,w)},${Math.max(h,w)}`},m=new Map;for(let p=0;p<o;p++)n[p]!==null&&n[p]<180&&m.set(d(p),n[p]);const g=n.slice();for(let p=0;p<o;p++)g[p]===null&&(g[p]=m.get(d(p))??null);return g},dt=new WeakMap,Oe=(e,t=Q(e))=>{const n=dt.get(e);if(n)return n;const o=e.facets.length,s=Array.from({length:o},(h,w)=>w),i=h=>{for(;s[h]!==h;)s[h]=s[s[h]],h=s[h];return h},r=e.overrides.length===0?t.map(()=>null):Be(e,t);t.forEach((h,w)=>{(r[w]===null||r[w]>=180)&&(s[i(h.a)]=i(h.b))});const a=new Map,c=e.facets.map((h,w)=>{const M=i(w);return a.has(M)||a.set(M,a.size),a.get(M)}),l=a.size,u=new Array(l).fill(0);e.facets.forEach((h,w)=>u[c[w]]+=Math.abs(re(h.poly)));const d=Array.from({length:l},()=>new Set);t.forEach(h=>{const w=c[h.a],M=c[h.b];w!==M&&(d[w].add(M),d[M].add(w))});const m=u.reduce((h,w)=>h+w,0);let g=u.indexOf(Math.max(...u));for(let h=0;h<l;h++){const w=(z,S)=>{let v=0;const A=new Set([z,S]),D=[S];for(;D.length>0;){const F=D.pop();v+=u[F];for(const N of d[F])A.has(N)||(A.add(N),D.push(N))}return v},M=[...d[g]].find(z=>w(g,z)>m/2);if(M===void 0)break;g=M}const p={compOf:c,base:g,count:l};return dt.set(e,p),p},pt=new WeakMap,sn=(e,t=Q(e))=>{if(e.overrides.length===0)return[];const n=pt.get(e);if(n)return n;const o=Be(e,t),s=[];return t.forEach((i,r)=>{if(o[r]===null||o[r]>=180)return;const a=e.facets[i.a].iso;s.push({seg:[W(a,i.seg[0]),W(a,i.seg[1])],a:i.a,b:i.b,angle:o[r]})}),pt.set(e,s),s},rn=(e,t=Q(e))=>{if(e.overrides.length===0)return new Set;const{compOf:n,base:o}=Oe(e,t),s=new Set;return n.forEach((i,r)=>{i!==o&&s.add(r)}),s},ze=(e,t,n,o=.005,s)=>{let i=-1,r=n===1?-1/0:1/0;return e.facets.forEach((a,c)=>{s!=null&&s.has(c)||Mt(oe(a),t,o)&&(n===1?a.layer>r:a.layer<r)&&(r=a.layer,i=c)}),i},Lt=e=>{const n=[];for(const o of e){const s=o.poly.map(i=>{for(const r of n)if(U(r,i)<.002)return r;return n.push(i),i});o.poly=s.filter((i,r)=>i!==s[(r+1)%s.length])}},Et=e=>{const t=[...new Set(e.map(o=>o.layer))].sort((o,s)=>o-s),n=new Map(t.map((o,s)=>[o,s]));e.forEach(o=>o.layer=n.get(o.layer))},an=e=>{for(const n of Q(e)){const o=e.facets[n.a],s=e.facets[n.b];for(const i of n.seg){const r=W(o.iso,i),a=W(s.iso,i);if(U(r,a)>.01)return`torn crease between facets ${n.a} and ${n.b}`}}const t=e.facets.map(oe);for(let n=0;n<e.facets.length;n++)for(let o=n+1;o<e.facets.length;o++)if(e.facets[n].layer===e.facets[o].layer&&He(t[n],t[o]))return`facets ${n} and ${o} overlap on layer ${e.facets[n].layer}`;return null},ht=(e,t)=>{const n=new te;return n.set(e.a,e.b,0,e.tx,e.c,e.d,0,e.ty,0,0,1,t,0,0,0,1),n};class cn{constructor(t){nt(this,"parent");this.parent=Array.from({length:t},(n,o)=>o)}find(t){for(;this.parent[t]!==t;)this.parent[t]=this.parent[this.parent[t]],t=this.parent[t];return t}union(t,n){const o=this.find(t),s=this.find(n);return o===s?!1:(this.parent[o]=s,!0)}}const _t=(e,t)=>{const n=e.facets.length,o=e.facets.map(x=>ht(x.iso,0)),s=Q(e);if(e.overrides.length===0)return{matrices:e.facets.map(x=>ht(x.iso,x.layer*t)),layerDirs:e.facets.map(()=>new B(0,0,1)),creases:s};const i=Be(e,s),r=s.map((x,L)=>({crease:x,angle:i[L]}));r.sort((x,L)=>+(x.angle===null)-+(L.angle===null));const a=new cn(n),c=Array.from({length:n},()=>[]);for(const x of r)a.union(x.crease.a,x.crease.b)&&(c[x.crease.a].push({to:x.crease.b,edge:x}),c[x.crease.b].push({to:x.crease.a,edge:x}));const{compOf:l,base:u}=Oe(e,s);let d=0,m=-1/0;e.facets.forEach((x,L)=>{if(l[L]!==u)return;const P=Math.abs(re(x.poly));P>m&&(m=P,d=L)});const g=new Array(n),p=new Array(n),h=new Array(n),w=new Array(n).fill(null),M=new Array(n).fill(-1),z=new Array(n).fill(!1),S=x=>{z[x]=!0;for(const{to:L,edge:P}of c[x]){if(z[L])continue;const V=o[x].clone().invert().multiply(o[L]);let H=V,E=V;if(P.angle!==null&&P.angle<180){const _=P.crease,b=W(e.facets[x].iso,_.seg[0]),f=W(e.facets[x].iso,_.seg[1]),y=Pe(j(f,b)),C=St(b,f),T=Xt(oe(e.facets[L])),I=Math.sign(K(C,T))||1,R=Math.sign(e.facets[L].layer-e.facets[x].layer)||1,q=[Ee(y)[0]*I,Ee(y)[1]*I],ue=ee(y,q)*R>0?1:-1,ge=new B(y[0]*ue,y[1]*ue,0),Te=(180-P.angle)*Math.PI/180,zt=Math.min(Te,Math.PI),J=new B(b[0],b[1],0),Pt=new te().makeTranslation(J.x,J.y,J.z).multiply(new te().makeRotationAxis(ge,Te)).multiply(new te().makeTranslation(-J.x,-J.y,-J.z)),Dt=new te().makeTranslation(J.x,J.y,J.z).multiply(new te().makeRotationAxis(ge,zt)).multiply(new te().makeTranslation(-J.x,-J.y,-J.z));H=o[x].clone().invert().multiply(Pt).multiply(o[L]),E=o[x].clone().invert().multiply(Dt).multiply(o[L]);const Ct=new te().makeRotationAxis(ge,Te/2);w[L]=new B(0,0,1).transformDirection(p[x].clone().multiply(o[x].clone().invert()).multiply(Ct)),M[L]=x}g[L]=g[x].clone().multiply(H),p[L]=p[x].clone().multiply(E),h[L]=new B(0,0,1).transformDirection(p[L]),S(L)}};g[d]=o[d].clone(),p[d]=o[d].clone(),h[d]=new B(0,0,1),S(d);for(let x=0;x<n;x++)z[x]||(g[x]=o[x],h[x]=new B(0,0,1));const v=l.reduce((x,L)=>Math.max(x,L),0)+1,A=new Array(v);for(let x=0;x<n;x++)A[l[x]]=h[x];const D=new Array(v).fill(null);D[u]=new B;const F=[u];for(;F.length;){const x=F.shift(),L=new Map;s.forEach((P,V)=>{const H=i[V];if(!(H===null||H>=180))for(const[E,_]of[[P.a,P.b],[P.b,P.a]]){if(l[E]!==x||l[_]===x||D[l[_]]!==null)continue;const b=L.get(l[_])??{lu:0,lv:0,count:0};b.lu+=e.facets[E].layer,b.lv+=e.facets[_].layer,b.count++,L.set(l[_],b)}});for(const[P,{lu:V,lv:H,count:E}]of L){const _=V/E*t,b=H/E*t;let f=null;for(let y=0;y<n&&!f;y++)l[y]===P&&w[y]&&l[M[y]]===x&&(f=w[y]);D[P]=D[x].clone().addScaledVector(A[x],_).addScaledVector(f??A[P],b-_).addScaledVector(A[P],-b),F.push(P)}}return{matrices:g.map((x,L)=>{if(t===0)return x;const P=(D[l[L]]??new B).clone().addScaledVector(h[L],e.facets[L].layer*t),V=x.clone();return V.elements[12]+=P.x,V.elements[13]+=P.y,V.elements[14]+=P.z,V}),layerDirs:h,creases:s}},ln=.05,Ye=e=>{if(e.overrides.length===0)return!0;const{matrices:t,creases:n}=_t(e,0),o=new B,s=new B;for(const i of n)for(const r of i.seg)if(o.set(r[0],r[1],0).applyMatrix4(t[i.a]),s.set(r[0],r[1],0).applyMatrix4(t[i.b]),o.distanceTo(s)>ln)return!1;return!0},jn=(e,t)=>{var r;const n=((r=Xe(e,t))==null?void 0:r.angle)??180,s=(n<0?-1:1)*(Math.abs(Math.abs(n)-90)<1?45:90),i=e.overrides.filter(a=>!Ie(a.point,t.seg));return i.push({point:on(t),angle:s}),Ye({facets:e.facets,overrides:i})},fn=.05,mt=.01,yt=.02,un=(e,t,n)=>{const o=K(n,e),s=K(n,t),i=U(e,t);if(o<=O&&s<=O)return 0;if(o>=-O&&s>=-O)return i;const r=o/(o-s),a=se(e,t,r);return o>0?U(e,a):U(a,t)},Le=(e,t)=>{const{from:n,to:o,sign:s}=t;if(U(n,o)<fn)return null;const i=Ke(n,o),r=e.facets,a=r.length,c=Q(e),{compOf:l}=Oe(e,c);let u;if(t.fromPaper?u=r.findIndex(f=>Mt(f.poly,t.fromPaper)):(u=ze(e,n,s,void 0,rn(e,c)),u===-1&&(u=ze(e,n,s))),u===-1)return null;const d=l[u],m=r.map(oe),g=r.map(f=>De(ye(f.iso),i)),p=r.map(f=>Je(f.iso)?-1:1),h=r.map((f,y)=>he(f.poly,g[y],p[y])),w=(f,y,C)=>f.reduce((T,I)=>Math.max(T,C*K(y,I)),0),M=f=>h[f].length>=3&&Math.abs(re(h[f]))>1e-7&&w(h[f],g[f],p[f])>yt,z=r.map((f,y)=>h[y].map(C=>W(f.iso,C)));if(!M(u)||Math.abs(re(h[u]))<=1e-4)return null;const S=new Set,v=[u];for(;v.length>0;){const f=v.pop();if(!S.has(f)&&M(f)){S.add(f);for(const y of c){if(y.a!==f&&y.b!==f)continue;const C=y.a===f?y.b:y.a;if(S.has(C))continue;const T=W(r[f].iso,y.seg[0]),I=W(r[f].iso,y.seg[1]);if(un(T,I,i)>mt){if(l[C]!==d)return null;v.push(C)}}for(let y=0;y<a;y++)S.has(y)||l[y]!==d||s*(r[y].layer-r[f].layer)<=0||He(m[y],z[f])&&v.push(y)}}const A=de(i),D=[],F=[],N=[];if(r.forEach((f,y)=>{if(!S.has(y)){F.push({...f,poly:f.poly}),N.push(l[y]);return}const{pos:C,neg:T}=Ce(f.poly,g[y]);let I=p[y]===1?C:T,R=p[y]===1?T:C;R&&w(R,g[y],-p[y])<yt&&(I=f.poly,R=null),I&&D.push({facet:{poly:I,iso:ne(A,f.iso),layer:f.layer},origLayer:f.layer}),R&&(F.push({poly:R,iso:f.iso,layer:f.layer}),N.push(l[y]))}),D.length===0||!N.includes(d))return null;const x=D.map(f=>oe(f.facet));for(const f of sn(e,c)){if(l[f.a]===d==(l[f.b]===d))continue;const y=l[f.a]===d?f.a:f.b,C=l[f.a]===d?f.b:f.a,T=r[y].layer,I=r[C].layer>=T?1:-1,R=f.angle>0?I:f.angle<0?-I:0;for(let q=0;q<D.length;q++){const ue=D[q].origLayer;if(!(R!==0?s!==R&&R*(ue-T)<=0:s*(ue-T)>0)&&Zt(f.seg[0],f.seg[1],x[q],.005)>mt)return null}}let L=null;F.forEach((f,y)=>{if(N[y]!==d)return;const C=oe(f);x.some(I=>He(C,I))&&(L===null||s*f.layer>s*L)&&(L=f.layer)});const P=L===null?0:L+s,V=D.map(f=>f.origLayer),H=s===1?Math.max(...V):Math.min(...V);D.forEach(f=>{f.facet.layer=s===1?P+(H-f.origLayer):P-(f.origLayer-H)});const E=[...F,...D.map(f=>f.facet)];Lt(E),Et(E);const _={facets:E,overrides:e.overrides};if(!Ye(_))return null;const b=D.map((f,y)=>F.length+y);return{state:_,foldLine:i,movedFacets:b,params:t}},Ne=.02,Nn=(e,t,n)=>{const o=Le(e,t);if(o)return o;if(n===null)return null;const s=n.params.to,i=U(s,t.to);if(i<=Ne)return n;let r=n,a=0,c=1,l=Ne*2/i;for(;a+l<1;){const u=Le(e,{...t,to:se(s,t.to,a+l)});if(u)r=u,a=a+l,l*=2;else{c=a+l;break}}for(;(c-a)*i>Ne;){const u=(a+c)/2,d=Le(e,{...t,to:se(s,t.to,u)});d?(r=d,a=u):c=u}return r},Ze=.05,et=(e,t,n)=>{if(e.overrides.length===0)return!1;for(const o of t)if((n.has(o.a)||n.has(o.b))&&Xe(e,o))return!0;return!1},ie=(e,t)=>[W(e.facets[t.a].iso,t.seg[0]),W(e.facets[t.a].iso,t.seg[1])],dn=(e,t,n)=>{const o=K(n,e),s=K(n,t),i=U(e,t);if(o<=O&&s<=O)return 0;if(o>=-O&&s>=-O)return i;const r=o/(o-s),a=se(e,t,r);return o>0?U(e,a):U(a,t)},pn=(e,t)=>{const n=e.length,o=.02,s=(c,l)=>Qe(c.poly,l.poly).filter(u=>U(u[0],u[1])>o),i=Array.from({length:n},()=>[]);for(let c=0;c<n;c++)for(let l=c+1;l<n;l++)s(e[c],e[l]).length>0&&(i[c].push(l),i[l].push(c));const r=e.map(c=>c.reassigned?c.iso:null),a=[];for(e.forEach((c,l)=>{c.reassigned&&a.push(l)});a.length>0;){const c=a.shift();for(const l of i[c]){if(r[l]!==null||s(e[c],e[l]).every(h=>h.every(w=>U(W(r[c],w),W(e[l].iso,w))<.001)))continue;const m=t[e[c].sourceIdx],g=t[e[l].sourceIdx],p=ne(ne(r[c],ye(m)),g);r[l]=p,e[l].iso=p,e[l].reassigned=!0,e[l].layer=e[c].layer+(e[l].oldLayer-e[c].oldLayer),a.push(l)}}return e.map(c=>({poly:c.poly,iso:c.iso,layer:c.layer}))},tt=(e,t,n,o)=>{const s=pn(e,t);if(s===null)return null;Lt(s),Et(s);const i={facets:s,overrides:n};return an(i)!==null||!Ye(i)?null:{state:i,foldLine:o}},hn=(e,t)=>{const{grab:n,to:o,sign:s}=t;if(U(n,o)<Ze)return null;const i=Ke(n,o),r=ze(e,n,s);if(r===-1)return null;const a=e.facets,c=Q(e),l=a.map(v=>De(ye(v.iso),i)),u=a.map(v=>Je(v.iso)?-1:1),d=v=>{const A=he(a[v].poly,l[v],u[v]);return A.length>=3?Math.abs(re(A)):0};if(d(r)<1e-4)return null;const m=new Set,g=[r];for(;g.length>0;){const v=g.pop();if(!(m.has(v)||d(v)<1e-4)){m.add(v);for(const A of c){if(A.a!==v&&A.b!==v)continue;const D=A.a===v?A.b:A.a;if(m.has(D))continue;const[F,N]=ie(e,A);dn(F,N,i)>O*100&&g.push(D)}}}if(et(e,c,m))return null;const p=de(i),h=[],w=[];if(a.forEach((v,A)=>{if(!m.has(A)){h.push({poly:v.poly,iso:v.iso,layer:v.layer,oldLayer:v.layer,sourceIdx:A,reassigned:!1});return}const{pos:D,neg:F}=Ce(v.poly,l[A]),N=u[A]===1?D:F,x=u[A]===1?F:D;x&&h.push({poly:x,iso:v.iso,layer:v.layer,oldLayer:v.layer,sourceIdx:A,reassigned:!1}),N&&(h.push({poly:N,iso:ne(p,v.iso),layer:v.layer,oldLayer:v.layer,sourceIdx:A,reassigned:!0}),w.push(v.layer))}),w.length===0)return null;const M=Math.min(...w),z=Math.max(...w);if(M===z)return null;const S=z-M;return h.forEach(v=>{if(v.reassigned){const A=M+z-v.layer;v.layer=M+(A-M+1)*S/(S+2)}}),tt(h,e.facets.map(v=>v.iso),e.overrides,i)},mn=(e,t)=>{const{grab:n,to:o,sign:s}=t,i=t.flip??!1;if(U(n,o)<Ze)return null;const r=ze(e,n,s);if(r===-1)return null;const a=e.facets,c=Q(e);let l=null,u=1/0;for(const E of c){if(E.a!==r&&E.b!==r)continue;const[_,b]=ie(e,E),f=Ue(n,_,b);f<u&&(u=f,l=E)}if(!l)return null;const d=l.a===r?l.b:l.a,[m,g]=ie(e,l),[p,h]=U(m,n)<U(g,n)?[g,m]:[m,g],w=Ve(qe(h,p)),M=Ve(qe(o,p)),z=Ve([w[0]+M[0],w[1]+M[1]]);if(!isFinite(z[0])||Math.hypot(z[0],z[1])<O)return null;const S={p,d:z},v={p,d:M},A=de(S),D=de(v),F=i?ne(D,A):A,N=i?D:null;if(et(e,c,new Set([r,d])))return null;const x=Math.max(...a.map(E=>E.layer)),L=Math.min(...a.map(E=>E.layer)),P=E=>s===1?x+E:L-E,V=(E,_,b)=>i?P(E?_?3:4:_?2:1):E?_?P(1):b:P(_?2:3),H=[];for(let E=0;E<a.length;E++){const _=a[E];if(E!==r&&E!==d){H.push({poly:_.poly,iso:_.iso,layer:_.layer,oldLayer:_.layer,sourceIdx:E,reassigned:!1});continue}const b=De(ye(_.iso),S),{pos:f,neg:y}=Ce(_.poly,b);if(!f||!y)return null;const C=ke(l.seg[0],l.seg[1]),T=It(f,C),I=T?f:y,R=T?y:f,q=E===r;H.push({poly:I,iso:ne(F,_.iso),layer:V(q,!0,_.layer),oldLayer:_.layer,sourceIdx:E,reassigned:!0}),H.push({poly:R,iso:N?ne(N,_.iso):_.iso,layer:V(q,!1,_.layer),oldLayer:_.layer,sourceIdx:E,reassigned:N!==null})}return tt(H,e.facets.map(E=>E.iso),e.overrides,S)},yn=(e,t)=>{const{grab:n,to:o,sign:s}=t;if(U(n,o)<Ze)return null;const i=e.facets.map((r,a)=>({i:a,f:r})).filter(({f:r})=>{const a=oe(r);return a.length>=3&&xn(a,n)}).sort((r,a)=>s===1?a.f.layer-r.f.layer:r.f.layer-a.f.layer);for(const{i:r}of i){const a=vn(e,r,n,o,s);if(a)return a}return null},gn=(e,t,n)=>{const o=(r,a)=>Math.abs(r.a-a.a)<1e-6&&Math.abs(r.b-a.b)<1e-6&&Math.abs(r.c-a.c)<1e-6&&Math.abs(r.d-a.d)<1e-6&&Math.abs(r.tx-a.tx)<.001&&Math.abs(r.ty-a.ty)<.001,s=new Set([n]),i=[n];for(;i.length>0;){const r=i.pop();for(const a of t){if(a.a!==r&&a.b!==r)continue;const c=a.a===r?a.b:a.a;s.has(c)||o(e.facets[r].iso,e.facets[c].iso)&&(s.add(c),i.push(c))}}return s},vn=(e,t,n,o,s)=>{const i=e.facets,r=Q(e),a=Ke(n,o),c=de(a),l=gn(e,r,t),u=[],d=b=>{u.some(f=>U(b,f)<O*1e3)||u.push(b)},m=(b,f)=>{for(const y of r){if(!l.has(y.a)||!l.has(y.b)||y.a!==f&&y.b!==f)continue;const C=ie(e,y);if(Ue(b,C[0],C[1])<O*1e3)return!0}return!1};for(const b of l){const f=oe(i[b]);for(let y=0;y<f.length;y++){const C=f[y],T=f[(y+1)%f.length],I=K(a,C),R=K(a,T);let q=null;Math.abs(I)<O*100?q=C:(I>O&&R<-O||I<-O&&R>O)&&(q=se(C,T,I/(I-R))),q&&!m(q,b)&&d(q)}}if(u.length!==2)return null;const[g,p]=u,h=b=>{let f=null;for(const y of r){const C=l.has(y.a),T=l.has(y.b);if(C===T)continue;const I=ie(e,y);if(bn(b,I)){if(I.some(R=>K(a,R)>.01))return y;f=f??y}}return f},w=h(g),M=h(p);if(!w||!M||w===M)return null;const z=l.has(w.a)?w.b:w.a,S=l.has(M.a)?M.b:M.a;if(z===S)return null;const v=ie(e,w),A=ie(e,M);let D=null;for(const b of v)for(const f of A)U(b,f)<O*1e4&&(D=b);if(!D||K(a,D)<O)return null;const F=new Set([...l,z,S]);if(et(e,r,F))return null;const N=b=>oe(i[b]).every(f=>K(a,f)>-.01);if(!N(z)||!N(S))return null;const x=i.map(b=>b.iso),L=[],P=[];for(const b of l){const f=i[b],y=De(ye(f.iso),a),{pos:C,neg:T}=Ce(f.poly,y);if(!C||!T)return null;const I=Je(f.iso)?-1:1,R=I===1?C:T,q=I===1?T:C;L.push({poly:q,iso:f.iso,layer:f.layer,oldLayer:f.layer,sourceIdx:b,reassigned:!1}),P.push({poly:R,iso:ne(c,f.iso),oldLayer:f.layer,sourceIdx:b})}for(const b of[z,S]){const f=i[b];P.push({poly:f.poly,iso:ne(c,f.iso),oldLayer:f.layer,sourceIdx:b})}for(const b of[z,S])for(let f=0;f<i.length;f++){if(F.has(f))continue;const y=Qe(i[b].poly,i[f].poly).filter(I=>U(I[0],I[1])>.02);if(y.length===0)continue;if(!y.map(I=>I.map(R=>W(i[f].iso,R))).every(I=>I.every(R=>Math.abs(K(a,R))<.01)))return null;F.add(f),L.push({poly:i[f].poly,iso:i[f].iso,layer:i[f].layer,oldLayer:i[f].layer,sourceIdx:f,reassigned:!1})}const V=Math.max(...i.map(b=>b.layer)),H=Math.min(...i.map(b=>b.layer)),E=s===1?V+1:H-1,_=s===1?Math.max(...P.map(b=>b.oldLayer)):Math.min(...P.map(b=>b.oldLayer));for(const b of P)L.push({poly:b.poly,iso:b.iso,layer:E+s*Math.abs(_-b.oldLayer),oldLayer:b.oldLayer,sourceIdx:b.sourceIdx,reassigned:!0});return i.forEach((b,f)=>{F.has(f)||L.push({poly:b.poly,iso:b.iso,layer:b.layer,oldLayer:b.layer,sourceIdx:f,reassigned:!1})}),tt(L,x,e.overrides,a)},xn=(e,t)=>{let n=!1;for(let o=0,s=e.length-1;o<e.length;s=o++){const[i,r]=e[o],[a,c]=e[s];r>t[1]!=c>t[1]&&t[0]<(a-i)*(t[1]-r)/(c-r)+i&&(n=!n)}return n?!0:It(e,t)},bn=(e,t)=>Ue(e,t[0],t[1])<O*1e4,qe=(e,t)=>[e[0]-t[0],e[1]-t[1]],Ve=e=>{const t=Math.hypot(e[0],e[1]);return[e[0]/t,e[1]/t]},Ue=(e,t,n)=>{const o=qe(n,t),s=Math.max(0,Math.min(1,((e[0]-t[0])*o[0]+(e[1]-t[1])*o[1])/(o[0]*o[0]+o[1]*o[1]))),i=[t[0]+o[0]*s,t[1]+o[1]*s];return U(e,i)},It=(e,t)=>{for(let n=0;n<e.length;n++)if(Ue(t,e[n],e[(n+1)%e.length])<.005)return!0;return!1},wn=(e,t)=>{switch(t.type){case"simple":{const n=Le(e,{from:t.from,to:t.to,sign:t.sign,fromPaper:t.fromPaper});return n?n.state:null}case"reverse":{const n=hn(e,{grab:t.grab,to:t.to,sign:t.sign});return n?n.state:null}case"squash":{const n=mn(e,{grab:t.grab,to:t.to,sign:t.sign,flip:t.flip});return n?n.state:null}case"petal":{const n=yn(e,{grab:t.grab,to:t.to,sign:t.sign});return n?n.state:null}case"angle":return Sn(e,t.point,t.angle)}},Sn=(e,t,n)=>{const o=Q(e).find(i=>Ie(t,i.seg));if(!o)return null;n=Math.max(-180,Math.min(180,n));const s=e.overrides.filter(i=>!Ie(i.point,o.seg));return n<180&&s.push({point:t,angle:n}),{facets:e.facets,overrides:s}},Vn=(e,t)=>{let n=tn(e);for(const o of t){const s=wn(n,o);if(s===null)return null;n=s}return n},Mn=Vt,An=(e,t,n)=>t.clone().sub(e).cross(n.clone().sub(e)).length()*.5,Ln=(e,t,n,o)=>{const s=o.clone().sub(t),i=n.clone().sub(t),r=e.clone().sub(t),a=s.dot(s),c=s.dot(i),l=s.dot(r),u=i.dot(i),d=i.dot(r),m=1/(a*u-c*c),g=(u*l-c*d)*m,p=(a*d-c*l)*m;return g>=-1e-6&&p>=-1e-6&&g+p<=1+1e-6},En=(e,t,n,o)=>{const s=[];return e.facets.forEach((i,r)=>{const a=t[r],c=new B(0,0,1).transformDirection(a),l=i.poly.map(([u,d])=>new B(u,d,0).applyMatrix4(a).multiplyScalar(o));for(let u=1;u+1<l.length;u++){const d=l[0],m=l[u],g=l[u+1],p=An(d,m,g);p!==0&&s.push({facet:r,component:n[r],a:d,b:m,c:g,centroid:d.clone().add(m).add(g).multiplyScalar(1/3),normal:c.clone(),area:p})}}),s},_n=(e,t)=>{const n=[[.3333333333333333,.3333333333333333,.3333333333333333],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.45,.1,.45],[.1,.45,.45]];let o=0,s=0;for(const[i,r,a]of n){const c=e.a.clone().multiplyScalar(i).addScaledVector(e.b,r).addScaledVector(e.c,a);let l=!0,u=!0;for(const d of t){if(d.facet===e.facet||d.component!==e.component||Math.abs(d.normal.dot(e.normal))<.999)continue;const m=d.a.clone().sub(c).dot(e.normal);if(Math.abs(m)<1e-7)continue;const g=c.clone().addScaledVector(e.normal,m);Ln(g,d.a,d.b,d.c)&&(m>0?l=!1:u=!1)}l&&o++,u&&s++}return{positive:o/n.length,negative:s/n.length}},we=(e,t,n,o)=>{e[0]+=t.x*n.x*o,e[1]+=t.x*n.y*o,e[2]+=t.x*n.z*o,e[3]+=t.y*n.x*o,e[4]+=t.y*n.y*o,e[5]+=t.y*n.z*o,e[6]+=t.z*n.x*o,e[7]+=t.z*n.y*o,e[8]+=t.z*n.z*o},In=(e,t,n)=>{const o=new Array(9).fill(0);for(const i of e){const r=i.area*n,a=i.a.clone().sub(t),c=i.b.clone().sub(t),l=i.c.clone().sub(t),u=a.clone().add(c).add(l);we(o,a,a,r/12),we(o,c,c,r/12),we(o,l,l,r/12),we(o,u,u,r/12)}const s=o[0]+o[4]+o[8];return new Wt().set(s-o[0],-o[1],-o[2],-o[3],s-o[4],-o[5],-o[6],-o[7],s-o[8])},zn=(e,t,n,o,s)=>Array.from({length:o},(i,r)=>{const a=t.filter(d=>d.component===r),c=a.reduce((d,m)=>d+m.area*s.paperAreaDensity,0),l=a.reduce((d,m)=>d.addScaledVector(m.centroid,m.area*s.paperAreaDensity),new B).multiplyScalar(1/c),u=a.flatMap(d=>[d.a.clone().sub(l),d.b.clone().sub(l),d.c.clone().sub(l)]);return{facetIndices:e.facets.flatMap((d,m)=>n[m]===r?[m]:[]),mass:c,center:l,inertia:In(a,l,s.paperAreaDensity),localVertices:u}}),Pn=(e,t,n,o,s)=>e.a!==t||e.b!==n||Math.abs(e.axis.dot(s))<.9999?!1:o.clone().sub(e.points[0]).cross(e.axis).length()<.003,gt=(e,t)=>{const n=e.clone().addScaledVector(t,-e.dot(t));return n.lengthSq()>1e-10?n.normalize():new B(0,1,0).addScaledVector(t,-t.y).normalize()},Dn=(e,t,n)=>Math.atan2(e.dot(t.clone().cross(n)),t.dot(n)),Cn=e=>{const t=new B(0,1,0).addScaledVector(e.normal,-e.normal.y);return t.lengthSq()>1e-10?t.normalize():[e.b.clone().sub(e.a),e.c.clone().sub(e.b),e.a.clone().sub(e.c)].sort((o,s)=>s.lengthSq()-o.lengthSq())[0].normalize()},Bn=(e,t,n,o,s)=>{const i=Q(e),r=Be(e,i),a=[];return i.forEach((c,l)=>{if(r[l]===null||r[l]>=180)return;const u=o[c.a],d=o[c.b];if(u===d)return;const m=Math.min(u,d),g=Math.max(u,d),p=new B(c.seg[0][0],c.seg[0][1],0).applyMatrix4(t[c.a]).multiplyScalar(s),h=new B(c.seg[1][0],c.seg[1][1],0).applyMatrix4(t[c.a]).multiplyScalar(s),w=h.clone().sub(p).normalize();(w.x<-1e-8||Math.abs(w.x)<1e-8&&w.y<-1e-8)&&w.negate();let M=a.find(z=>Pn(z,m,g,p,w));M||(M={a:m,b:g,axis:w,points:[]},a.push(M)),M.points.push(p,h)}),a.map(c=>{const l=c.points[0],u=c.points.map(S=>S.clone().sub(l).dot(c.axis)),d=l.clone().addScaledVector(c.axis,Math.min(...u)),m=l.clone().addScaledVector(c.axis,Math.max(...u)),g=n[c.a].facetIndices[0],p=n[c.b].facetIndices[0],h=new B(0,0,1).transformDirection(t[g]),w=new B(0,0,1).transformDirection(t[p]),M=gt(h,c.axis),z=gt(w,c.axis);return{a:c.a,b:c.b,localA0:d.clone().sub(n[c.a].center),localA1:m.clone().sub(n[c.a].center),localB0:d.clone().sub(n[c.b].center),localB1:m.clone().sub(n[c.b].center),localAxisA:c.axis.clone(),referenceA:M,referenceB:z,restAngle:Dn(c.axis,M,z)}})},On=(e,t,n,o,s)=>{const i=e.map(r=>{const a=_n(r,e),c=Cn(r),l=r.normal.clone().cross(c).normalize(),u=t[r.component].center,d=r.centroid.clone().sub(u);return{component:r.component,position:d,vertices:[r.a.clone().sub(u),r.b.clone().sub(u),r.c.clone().sub(u)],forcePosition:d.clone(),normal:r.normal.clone(),chordDirection:c,spanDirection:l,area:r.area,chord:0,aspectRatio:1,exposurePositive:a.positive,exposureNegative:a.negative}});return t.forEach((r,a)=>{const c=i.filter(S=>S.component===a);if(c.length===0)return;const l=c[0].chordDirection,u=c[0].spanDirection;let d=1/0,m=-1/0,g=1/0,p=-1/0,h=0;for(const S of c){const v=S.position.clone().add(t[a].center),A=Math.sqrt(S.area/Math.PI);d=Math.min(d,v.dot(l)-A),m=Math.max(m,v.dot(l)+A),g=Math.min(g,v.dot(u)-A),p=Math.max(p,v.dot(u)+A),h+=S.area*(S.exposurePositive+S.exposureNegative)*.5}const w=Math.max(m-d,1e-4),M=Math.max(p-g,1e-4),z=$e.clamp(M*M/Math.max(h,1e-8),o,s);c.forEach(S=>{S.chord=w,S.aspectRatio=z,S.forcePosition.copy(S.position).addScaledVector(S.chordDirection,w*n)})}),i.filter(r=>r.exposurePositive>0||r.exposureNegative>0)},Wn=(e,t,n)=>{const o=t.clone().normalize(),s=n.clone().projectOnPlane(o).normalize(),i=o.clone().cross(s).normalize();for(const r of e.samples){r.normal.dot(s)<-.05&&(r.normal.negate(),[r.exposurePositive,r.exposureNegative]=[r.exposureNegative,r.exposurePositive]);const a=o.clone().projectOnPlane(r.normal);a.lengthSq()>1e-10&&r.chordDirection.copy(a.normalize()),r.spanDirection.copy(r.normal).cross(r.chordDirection).normalize()}e.components.forEach((r,a)=>{const c=e.samples.filter(S=>S.component===a);if(c.length===0)return;const l=c[0].chordDirection,u=c[0].spanDirection;let d=1/0,m=-1/0,g=1/0,p=-1/0,h=0;for(const S of c){const v=S.position.clone().add(r.center),A=Math.sqrt(S.area/Math.PI);d=Math.min(d,v.dot(l)-A),m=Math.max(m,v.dot(l)+A),g=Math.min(g,v.dot(u)-A),p=Math.max(p,v.dot(u)+A),h+=S.area*(S.exposurePositive+S.exposureNegative)*.5}const w=Math.max(m-d,1e-4),M=Math.max(p-g,1e-4),z=$e.clamp(M*M/Math.max(h,1e-8),e.minAspectRatio,e.maxAspectRatio);for(const S of c)S.chord=w,S.aspectRatio=z,S.forcePosition.copy(S.position).addScaledVector(S.chordDirection,w*e.aerodynamicCenter)}),e.aeroForward.copy(o),e.aeroUp.copy(s),e.aeroRight.copy(i),e.rollBiasCoefficient=0,e.yawBiasCoefficient=0,e.referenceArea=e.samples.reduce((r,a)=>r+a.area*(a.exposurePositive+a.exposureNegative)*.5,0),e.referenceChord=e.samples.reduce((r,a)=>{const c=(a.exposurePositive+a.exposureNegative)*.5;return r+a.area*c*a.chord},0)/Math.max(e.referenceArea,1e-8)},Hn=(e,t,n=Mn)=>{const{matrices:o}=_t(e,t),s=Q(e),i=Oe(e,s),r=i.compOf,a=En(e,o,r,n.paperScale),c=zn(e,a,r,i.count,n),l=Bn(e,o,c,r,n.paperScale),u=On(a,c,n.aerodynamicCenter,n.minAspectRatio,n.maxAspectRatio),d={state:e,components:c,hinges:l,samples:u,facetToComponent:r,facetMatrices:o,baseComponent:i.base,paperScale:n.paperScale,aerodynamicCenter:n.aerodynamicCenter,minAspectRatio:n.minAspectRatio,maxAspectRatio:n.maxAspectRatio,aeroForward:new B(0,1,0),aeroUp:new B(0,0,1),aeroRight:new B(1,0,0),referenceArea:u.reduce((m,g)=>m+g.area*(g.exposurePositive+g.exposureNegative)*.5,0),referenceChord:0,rollBiasCoefficient:0,yawBiasCoefficient:0};return d.referenceChord=u.reduce((m,g)=>{const p=(g.exposurePositive+g.exposureNegative)*.5;return m+g.area*p*g.chord},0)/Math.max(d.referenceArea,1e-8),d};export{Mn as D,wt as L,bt as a,Hn as b,_t as c,Gt as d,U as e,oe as f,Rn as g,$t as h,Je as i,W as j,Fn as k,ye as l,tn as m,se as n,Nn as o,Xt as p,wn as q,Vn as r,Wn as s,Q as t,jn as u,Xe as v,on as w};
