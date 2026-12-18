export type RoomArea={mn:string;en:string;area:number};
// Transcribed visible labels only; ambiguous or absent values are not inferred.
const hall=(area:number):RoomArea=>({mn:'Хонгил',en:'Hall',area});
const living=(area:number):RoomArea=>({mn:'Зочны өрөө, гал тогоо',en:'Living room & kitchen',area});
const bedroom=(area:number):RoomArea=>({mn:'Унтлагын өрөө',en:'Bedroom',area});
const bathroom=(area:number):RoomArea=>({mn:'Ариун цэврийн өрөө',en:'Bathroom',area});
const wardrobe=(area:number):RoomArea=>({mn:'Хувцас солих өрөө',en:'Dressing room',area});
const balcony=(area:number):RoomArea=>({mn:'Тагт',en:'Balcony',area});
export const planRoomAreas:Record<string,RoomArea[]>={
 '1room_35-47sqm':[hall(2.32),living(15.41),bedroom(12.29),bathroom(3.8),balcony(1.65)],
 '1room_35-61sqm':[hall(2.78),living(15.09),bedroom(12.29),bathroom(3.8),balcony(1.65)],
 '2room_46-67sqm':[hall(5.05),living(20.1),bedroom(11.56),bathroom(4.11),{mn:'Коридор',en:'Corridor',area:4.28},balcony(1.57)],
 '2room_46-69sqm':[hall(4.42),living(19.96),bedroom(11.56),bathroom(4.12),wardrobe(5.06),balcony(1.57)],
 '2room_46-71sqm':[hall(5.06),living(20.1),bedroom(11.56),bathroom(4.15),balcony(1.57)],
 '2room_46-83sqm':[hall(5.05),living(19.96),bedroom(11.56),bathroom(4.27),balcony(1.57)],
 '2room_48-55sqm':[hall(4.48),living(19.75),bedroom(11.36),wardrobe(3.98),bathroom(4.14),{mn:'Коридор',en:'Corridor',area:3.27},balcony(1.57)],
 '2room_49-84sqm':[hall(4.15),living(23.24),bedroom(15.39),bathroom(5.49),balcony(1.57)],
 '3room_70-36sqm':[hall(8.4),living(20.73),bedroom(11.25),bedroom(19.13),bathroom(4.12),wardrobe(5.16),balcony(1.57)],
 '3room_74-80sqm':[hall(8.26),living(20.87),bedroom(11.25),bathroom(4.1),wardrobe(4.23),balcony(1.57)],
};
