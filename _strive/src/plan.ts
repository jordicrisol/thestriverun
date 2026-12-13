/**
 * Training plan up to the Montsec and the gym sessions A, B and C.
 * Source: "Ultra Pirineu 2027 – Avaluació inicial i pla fins al Montsec"
 * and the three session docs. Edit here; the next build picks it up.
 */

export interface PlanWeek {
  n: number;
  monday: string;
  phase: "Base" | "Descàrrega" | "Específica" | "Pic" | "Afinament" | "Cursa";
  km: string;
  dplus: number | null;
  time: string;
  long: string;
  focus: string;
}

export const PLAN_WEEKS: PlanWeek[] = [
  { n: 1, monday: "2026-12-14", phase: "Base", km: "45", dplus: 900, time: "4 h 30", long: "2 h, +600 m", focus: "Aprendre a anar suau: tot sota 145" },
  { n: 2, monday: "2026-12-21", phase: "Base", km: "48", dplus: 1100, time: "5 h", long: "2 h 15, +750 m", focus: "Nadal: flexibilitat de dies" },
  { n: 3, monday: "2026-12-28", phase: "Base", km: "50", dplus: 1200, time: "5 h 15", long: "2 h 30, +900 m", focus: "Primera qualitat en pujada" },
  { n: 4, monday: "2027-01-04", phase: "Descàrrega", km: "38", dplus: 800, time: "4 h", long: "1 h 45", focus: "Test de llindar (30 min)" },
  { n: 5, monday: "2027-01-11", phase: "Base", km: "52", dplus: 1300, time: "5 h 30", long: "2 h 45, +1.000 m", focus: "Primer gel cada 30-40 min" },
  { n: 6, monday: "2027-01-18", phase: "Base", km: "55", dplus: 1500, time: "5 h 45", long: "3 h, +1.100 m", focus: "Baixades controlades a la Conreria" },
  { n: 7, monday: "2027-01-25", phase: "Base", km: "58", dplus: 1600, time: "6 h", long: "3 h 15, +1.200 m", focus: "Bastons, si els vols provar" },
  { n: 8, monday: "2027-02-01", phase: "Descàrrega", km: "42", dplus: 1000, time: "4 h 15", long: "2 h", focus: "Avaluació de la fase 1" },
  { n: 9, monday: "2027-02-08", phase: "Específica", km: "58", dplus: 1800, time: "6 h 15", long: "3 h 30, +1.400 m", focus: "Muntanya fora de Badalona (1 de 3): desnivell continu" },
  { n: 10, monday: "2027-02-15", phase: "Específica", km: "60", dplus: 2000, time: "6 h 30", long: "3 h 45, +1.500 m", focus: "Dissabte + diumenge seguits (3 h + 1 h)" },
  { n: 11, monday: "2027-02-22", phase: "Específica", km: "62", dplus: 2200, time: "7 h", long: "Cursa test 25-30 km o 4 h, +1.700 m", focus: "Sortida 2 de 3: ritme i material en terreny nou" },
  { n: 12, monday: "2027-03-01", phase: "Descàrrega", km: "45", dplus: 1200, time: "4 h 30", long: "2 h 15", focus: "Revisió de dades" },
  { n: 13, monday: "2027-03-08", phase: "Específica", km: "62", dplus: 2300, time: "7 h", long: "4 h 15, +1.800 m", focus: "Sortida 3 de 3: simulació nutricional i baixades llargues" },
  { n: 14, monday: "2027-03-15", phase: "Pic", km: "65", dplus: 2500, time: "7 h 15", long: "4 h 30, +2.000 m", focus: "Material de cursa definitiu" },
  { n: 15, monday: "2027-03-22", phase: "Específica", km: "58", dplus: 2000, time: "6 h 30", long: "3 h 30, +1.500 m", focus: "Última setmana de càrrega" },
  { n: 16, monday: "2027-03-29", phase: "Afinament", km: "42", dplus: 1200, time: "4 h 30", long: "2 h", focus: "Volum −30 %, mantenir 1 estímul curt" },
  { n: 17, monday: "2027-04-05", phase: "Cursa", km: "20 + cursa", dplus: null, time: "—", long: "Marató del Montsec, 10 d'abril", focus: "Descans, menjar, dormir" },
];

export const PRIORITIES = [
  { t: "Tirada llarga de muntanya", d: "Cap de setmana. Z2, pujades caminant, nutrició assajada. No es negocia." },
  { t: "Qualitat en pujada", d: "Entre setmana. Sèries en pujada (Z4) o tempo en desnivell. Una per setmana, mai dues." },
  { t: "Rodatge fàcil", d: "45-70 min en Z1-Z2. Ideal per anar corrent a l'oficina." },
  { t: "Segon rodatge fàcil", d: "O pujades suaus, quan la setmana ho permet." },
  { t: "Força", d: "Sessions A i B (C si hi cap). A, el dia de la qualitat o l'endemà. Mai cames el dia abans de la tirada llarga." },
  { t: "Descans real", d: "Un dia cada setmana. Si es perd una sessió, no es recupera." },
];

/** Suggested day (0 = Monday) for each gym session when the week has a weekend long run. */
export const GYM_DAYS: Record<"A" | "B" | "C", number> = { A: 0, B: 2, C: 4 };

export interface Exercise {
  id: string;
  name: string;
  sets: string;
  rest: string;
  how: string;
  video: string;
}

export interface GymSession {
  key: "A" | "B" | "C";
  name: string;
  minutes: number;
  color: string;
  when: string;
  warmup: string;
  effort: string;
  optional?: boolean;
  exercises: Exercise[];
}

export const GYM: GymSession[] = [
  {
    key: "A",
    name: "Cames fortes",
    minutes: 55,
    color: "#E8FF00",
    when: "Cames i bessons forts per a les pujades i perquè no es carreguin. El dia de la qualitat o l'endemà. Mai el dia abans de la tirada llarga.",
    warmup: "5 min de bici suau, 10 esquats sense pes i 10 elevacions de bessons.",
    effort: "Acaba cada tanda pensant que encara n'hauries pogut fer 2 o 3 més. Mai fins a no poder més.",
    exercises: [
      { id: "A1", name: "Pes mort amb barra hexagonal", sets: "4 × 5", rest: "2-3 min", how: "Posa't dins de la barra, amb els peus a l'amplada dels malucs. Ajup-te tirant el cul enrere, agafa les nanses i aixeca't empenyent el terra amb els peus. L'esquena va recta tota l'estona. Les primeres setmanes, pes moderat: tens antecedent de lumbàlgia.", video: "https://gymnation.com/exercise-library/trap-bar-deadlift" },
      { id: "A2", name: "Esquat búlgar", sets: "3 × 8 per cama", rest: "90 s", how: "Recolza l'empenya del peu de darrere en un banc i fes un pas llarg endavant. Baixa el genoll de darrere cap a terra, amb el tronc dret, i torna a pujar empenyent amb la cama de davant.", video: "https://musclewiki.com/exercise/dumbbell-bulgarian-split-squat" },
      { id: "A3", name: "Bessons dempeus, a una cama", sets: "3 × 10-12 per cama", rest: "60 s", how: "Posa't amb la punta d'un peu a la vora d'un esglaó i una manuella a la mà del mateix costat. Baixa el taló per sota de l'esglaó i puja de puntetes tan amunt com puguis. Baixa a poc a poc.", video: "https://musclewiki.com/exercise/dumbbell-single-leg-calf-raise" },
      { id: "A4", name: "Bessons asseguts", sets: "3 × 15", rest: "60 s", how: "Seu amb les puntes dels peus sobre un disc i un pes sobre els genolls. Puja i baixa els talons. Treballa la part baixa del bessó, la que pateix més en una ultra.", video: "https://musclewiki.com/exercise/dumbbell-seated-calf-raise" },
      { id: "A5", name: "Pallof press", sets: "3 × 10 per costat", rest: "45 s", how: "Lliga una goma o una politja a l'altura del pit, a un costat teu. Agafa-la amb les dues mans davant del pit i estira els braços endavant sense deixar que el tronc giri. Aguanta 2 segons i torna.", video: "https://musclewiki.com/exercise/band-pallof-press" },
      { id: "A6", name: "Planxa Copenhaguen", sets: "2 × 20-30 s per costat", rest: "45 s", how: "Fes una planxa de costat amb el colze a terra i el peu de dalt recolzat en un banc. Si costa massa, recolza-hi el genoll en lloc del peu.", video: "https://library.theprehabguys.com/vimeo-video/copenhagen-plank/" },
    ],
  },
  {
    key: "B",
    name: "Equilibri i baixades",
    minutes: 50,
    color: "#7bd88f",
    when: "Pujar amb força i, sobretot, baixar sense destrossar els quàdriceps. També esquena i pit. No el dia abans de la tirada llarga.",
    warmup: "5 min de bici suau, 10 gambades sense pes i 10 pujades a un esglaó.",
    effort: "Acaba cada tanda pensant que encara n'hauries pogut fer 2 o 3 més.",
    exercises: [
      { id: "B1", name: "Pujar al calaix", sets: "3 × 8 per cama", rest: "90 s", how: "Amb una manuella a cada mà, posa un peu sencer sobre un calaix o banc alt. Puja empenyent només amb aquesta cama, sense impulsar-te amb la de terra. Baixa controlant.", video: "https://musclewiki.com/exercise/dumbbell-step-up" },
      { id: "B2", name: "Baixada lenta del calaix", sets: "3 × 8 per cama", rest: "60 s", how: "Dret sobre el calaix amb una cama, baixa l'altra cama cap a terra, per darrere del calaix, comptant fins a 4 i doblegant el genoll de dalt. Toca el terra amb la punta i torna a pujar. És l'exercici que prepara les baixades de muntanya.", video: "https://dknorr.squarespace.com/step-down-tutorial" },
      { id: "B3", name: "Pes mort a una cama", sets: "3 × 8 per cama", rest: "90 s", how: "Amb una manuella a la mà contrària a la cama de suport, inclina el cos endavant mentre l'altra cama s'estira enrere, com un balancí. Esquena recta. Torna a pujar estrenyent el cul.", video: "https://musclewiki.com/exercise/dumbbell-single-leg-single-arm-deadlift" },
      { id: "B4", name: "Hip thrust", sets: "3 × 10", rest: "90 s", how: "Recolza la part alta de l'esquena en un banc, amb una barra o una manuella sobre el maluc. Puja el maluc fins que el cos quedi pla, del genoll a l'espatlla. Estreny el cul a dalt i baixa.", video: "https://musclewiki.com/exercise/barbell-hip-thrust" },
      { id: "B5", name: "Dominades (o rem amb manuella)", sets: "3 × 6-10", rest: "90 s", how: "Penja't d'una barra amb les mans una mica més obertes que les espatlles i puja fins que la barbeta passi per sobre. Si encara no en surten, fes el rem amb manuella de la sessió C.", video: "https://musclewiki.com/exercise/pull-ups" },
      { id: "B6", name: "Dead bug", sets: "3 × 8 per costat", rest: "45 s", how: "Estirat panxa amunt, amb els braços cap al sostre i els genolls doblegats a 90°. Baixa alhora un braç enrere i la cama contrària endavant, sense que l'esquena se separi de terra. Torna i canvia de costat.", video: "https://musclewiki.com/exercise/dead-bug" },
      { id: "B7", name: "Flexions", sets: "3 × 8-12", rest: "60 s", how: "Mans una mica més obertes que les espatlles, cos recte del cap als talons. Baixa el pit fins a gairebé tocar terra i torna a pujar.", video: "https://musclewiki.com/exercise/push-up" },
    ],
  },
  {
    key: "C",
    name: "Pit i braços",
    minutes: 40,
    color: "#4a90d9",
    optional: true,
    when: "Per marcar pit, bíceps i tríceps. Opcional: només les setmanes que hi càpiga sense treure temps de la carrera ni de les sessions A i B. Setmanes 13-15 i d'afinament, salta-la si vas just.",
    warmup: "Rotacions d'espatlles, 10 flexions suaus i 1 tanda lleugera del primer exercici.",
    effort: "Acaba cada tanda pensant que encara n'hauries pogut fer 1 o 2 més. Quan arribis al màxim de repeticions a totes les tandes, puja el pes.",
    exercises: [
      { id: "C1", name: "Press de banca amb manuelles", sets: "4 × 6-10", rest: "2 min", how: "Estirat al banc, amb els peus a terra i una manuella a cada mà a l'altura del pit. Puja-les fins a estirar els braços i baixa-les a poc a poc, sentint com s'obre el pit.", video: "https://musclewiki.com/exercise/dumbbell-bench-press" },
      { id: "C2", name: "Press inclinat amb manuelles", sets: "3 × 8-12", rest: "90 s", how: "El mateix que el C1, però amb el respatller del banc inclinat uns 30°. Treballa la part alta del pit.", video: "https://musclewiki.com/exercise/dumbbell-incline-bench-press" },
      { id: "C3", name: "Fons a les paral·leles", sets: "3 × 8-12", rest: "90 s", how: "Aguanta't amb els braços estirats entre dues barres. Baixa el cos doblegant els colzes fins que els braços quedin a 90° i torna a pujar. Amb el cos recte treballes el tríceps. Si encara no en surts, fes press francès: estirat al banc, baixa una manuella cap al front i torna-la a pujar.", video: "https://musclewiki.com/exercise/parralel-bar-dips" },
      { id: "C4", name: "Curl de bíceps", sets: "3 × 8-12", rest: "60 s", how: "Dret, amb una manuella a cada mà i els colzes enganxats al cos. Puja les manuelles doblegant els colzes i baixa-les a poc a poc, sense balancejar el cos.", video: "https://musclewiki.com/exercise/dumbbell-curl" },
      { id: "C5", name: "Rem amb manuella", sets: "3 × 8-10 per braç", rest: "60 s", how: "Recolza un genoll i la mà del mateix costat en un banc, amb l'esquena plana. Amb l'altra mà, estira la manuella cap a la cintura i baixa-la. Equilibra el pit amb l'esquena.", video: "https://musclewiki.com/exercise/dumbbell-kneeling-single-arm-row" },
    ],
  },
];

export const ADJUST_RULES = [
  "HRV per sota del rang 2 dies seguits o FC en repòs +5 ppm: la qualitat passa a rodatge fàcil.",
  "Dolor que modifica la gambada o que dura més de 48 h: s'atura la càrrega i es valora amb un fisioterapeuta.",
  "Mai s'augmenten alhora km, desnivell i intensitat.",
];
