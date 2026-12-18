export type Locale = 'mn' | 'en';
export type BlockId = 'A' | 'B' | 'C';
export type UnitSelection = { block: BlockId; floor: number; position: number | null };
export type ApartmentPlan = { id: string; rooms: number | null; area: number; image: string; preview: string; source: 'individual' | 'poster'; orientation?: 'east' | 'west'; interiorModel?: string; panorama?: string };
export const blocks: { id: BlockId; handover: string; position: [number, number, number] }[] = [
  { id: 'A', handover: 'Q4 2027', position: [-24, 0, 0] },
  { id: 'B', handover: 'Q3 2028', position: [24, 0, -13] },
  { id: 'C', handover: 'Q2 2029', position: [24, 0, 13] },
];
export const residentialFloors = Array.from({ length: 10 }, (_, i) => i + 3);
export const buildingFloors = Array.from({ length: 12 }, (_, i) => i + 1);
export const apartmentPositions = Array.from({ length: 9 }, (_, i) => i + 1);
export const apartmentPlans: ApartmentPlan[] = [
  [1, 35.47], [1, 35.61], [2, 46.67], [2, 46.69], [2, 46.71], [2, 46.83], [2, 48.55], [2, 49.84], [3, 70.36], [3, 74.80],
].map(([rooms, area]) => {
  const id = `${rooms}room_${area.toFixed(2).replace('.', '-')}sqm`;
  return { id, rooms, area, image: `/floor-plans/apartment_${id}.webp`, preview: `/floor-plans/isolated/${id}.webp`, source: 'individual' };
});
// Only the ten individual source plans are published in the catalogue.
export const allApartmentPlans=apartmentPlans;
// Set a verified plan ID here only after the project owner confirms the mapping.
// Absent entries deliberately resolve to null. Never infer assignments from position.
export const unitPlanAssignments: Partial<Record<`${BlockId}-${number}-${number}`, string>> = {};
export function getUnitPlan(block: BlockId, floor: number, position: number) {
  const id = unitPlanAssignments[`${block}-${floor}-${position}`];
  return allApartmentPlans.find(plan => plan.id === id) ?? null;
}
export function getFloorPlans(block:BlockId,floor:number){
 if(!residentialFloors.includes(floor))return {plans:[] as ApartmentPlan[],mapped:false};
 const assigned=apartmentPositions.map(p=>getUnitPlan(block,floor,p)).filter((p):p is ApartmentPlan=>!!p);
 const verified=[...new Map(assigned.map(p=>[p.id,p])).values()];
 return {plans:verified.length?verified:allApartmentPlans,mapped:verified.length>0};
}
export const pricing = { standard: 3_800_000, promotion: 1_590_000, promotionalUnits: 10, fullPaymentPercent: 100, currentOfferConfirmed: false };
export const contact = {
  phone: '99894316',
  facebook: 'https://www.facebook.com/p/%D0%9C%D0%B0%D0%B7%D0%B0%D0%B0%D0%BB%D0%B0%D0%B9-%D1%85%D0%BE%D1%82%D1%85%D0%BE%D0%BD-100076213882687/',
  facebookAlt: 'https://www.facebook.com/105272578688000/',
  map: 'https://maps.google.sc/goto?url=CAESYwHEIkXX7WIj0DIQbNOE-64YNJro1FsxpWzKqFRk4UiQyu7dnJdgWEVvK6pBfSgakjc0PPk1BTVyV3sMp_fXy2wVxYKwnna56ypQ996jYxvaP2g44IRqRfVYPn8DIyQ6yUvYEA&gsessionid=9WcFEcen07H6VVUAFQxsrFZO62gdcO9KDwPUSdgp5JqNZjpV8pEo1Q',
};
export const project = { blocks: 3, floors: 12, apartmentsPerFloor: 9, apartmentsPerBlock: 90, totalApartments: 270, greenPercent: 70, contractor: 'Өрнөх Хүч Инженеринг ХХК' };
