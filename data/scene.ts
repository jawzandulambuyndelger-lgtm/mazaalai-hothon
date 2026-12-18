export { FLOOR_HEIGHT } from '../lib/floor-hit';
export type SceneLocationId='parking'|'rear-parking'|'playground'|'landscape'|'relaxation';
export const sceneLocations:{id:SceneLocationId;mn:string;en:string;target:[number,number,number];offset:[number,number,number];highlight:[number,number,number];size:[number,number,number]}[]=[
 {id:'parking',mn:'Автомашины зогсоол',en:'Parking area',target:[0,1,18],offset:[40,45,65],highlight:[0,.3,18],size:[29,.15,36]},
 {id:'rear-parking',mn:'Ар талын зогсоол',en:'Rear parking',target:[0,1,-24.5],offset:[40,50,-65],highlight:[0,.35,-24.5],size:[32,.15,19]},
 {id:'playground',mn:'Хүүхдийн тоглоомын талбай',en:'Rooftop playground',target:[0,7,-7],offset:[1,44,65],highlight:[0,6.8,-7],size:[33,.2,12]},
 {id:'landscape',mn:'Ногоон байгууламж',en:'Green landscaping',target:[-26,1,25],offset:[-40,47,63],highlight:[-26,.3,25],size:[22,.15,16]},
 {id:'relaxation',mn:'Амралтын хэсэг',en:'Relaxation area',target:[-25,2,28],offset:[-22,31,53],highlight:[-25,.4,28],size:[15,.15,10]},
];
