export type NearbyCategory='all'|'education'|'shopping'|'health'|'transport';
// Normalized image positions copied from the supplied poster's visible markers.
// These are NOT latitude/longitude coordinates or measured distances.
export const nearbyPlaces=[
 {id:'kindergarten-227',name:'227-р цэцэрлэг',english:'Kindergarten No. 227',category:'education',x:22.3,y:23.7},
 {id:'family-health',name:'Өрхийн эрүүл мэндийн төв',english:'Family health centre',category:'health',x:28.2,y:65.9},
 {id:'khoroo-7',name:'7-р хорооны байр',english:'7th khoroo administration',category:'administration',x:76.5,y:33.5},
] as const;
export const locationCategories=[
 {id:'all',mn:'Бүгд',en:'All'}, {id:'education',mn:'Боловсрол',en:'Education'},
 {id:'shopping',mn:'Худалдаа',en:'Shopping'}, {id:'health',mn:'Эрүүл мэнд',en:'Health'},
 {id:'transport',mn:'Тээвэр',en:'Transport'},
] as const;
