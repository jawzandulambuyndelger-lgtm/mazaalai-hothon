import type { BlockId } from '../data/project';
export const FLOOR_HEIGHT=3.2;
export type FloorHit={block:BlockId;floor:number;clientX:number;clientY:number;touch?:boolean};
// All twelve storeys can be inspected. Roofs and horizontal slabs are excluded.
export function buildingFloorAt(height:number,verticalSurface:boolean):number|null {
 if(!verticalSurface||!Number.isFinite(height)||height<.35||height>=12*FLOOR_HEIGHT-1e-6)return null;
 return Math.floor((height+1e-6)/FLOOR_HEIGHT)+1;
}
export function residentialFloorAt(height:number,verticalSurface:boolean):number|null{
 const floor=buildingFloorAt(height,verticalSurface);
 return floor!==null&&floor>=3?floor:null;
}
