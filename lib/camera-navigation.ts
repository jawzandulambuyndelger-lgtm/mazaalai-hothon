import gsap from 'gsap';
import { Camera, Vector3 } from 'three';
import type { OrbitControls } from 'three-stdlib';
// One tween owns both camera and controls target; user input can safely cancel it.
export function navigateCamera(camera:Camera,controls:OrbitControls,target:Vector3,position:Vector3,invalidate:()=>void,reducedMotion=false) {
 const startPosition=camera.position.clone(),startTarget=controls.target.clone();
 const progress={value:0};
 return gsap.to(progress,{value:1,duration:reducedMotion?0:1.25,ease:'power2.inOut',onUpdate:()=>{
  camera.position.lerpVectors(startPosition,position,progress.value);
  controls.target.lerpVectors(startTarget,target,progress.value);
  controls.update();invalidate();
 }});
}
