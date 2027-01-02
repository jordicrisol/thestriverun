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
// Des de la S5: mai córrer i gimnàs el mateix dia (feina i família). Dl B, Dt qualitat, Dc A, Dj rodatge, Dv C opcional, Ds tirada.
export const GYM_DAYS: Record<"A" | "B" | "C", number> = { A: 2, B: 0, C: 4 };

/**
 * Gym sessions scheduled for a specific day (from the weekly plan).
 * A week with entries here uses only these; other weeks use GYM_DAYS.
 */
export const GYM_SCHEDULE: { day: string; key: "A" | "B" | "C"; note?: string }[] = [
  // S3 (28/12 – 3/1), Llívia i Osor, sense gimnàs
  { day: "2026-12-28", key: "C", note: "Només els braços · Casa (~15 min)" },
  { day: "2026-12-29", key: "A", note: "Casa · a la tarda, després de la qualitat (~55 min)" },
  { day: "2026-12-30", key: "B", note: "Només goma (~35 min), suau: l'endemà de la A. Sense la sortida opcional" },
  { day: "2027-01-02", key: "C", note: "Només el core · Casa (~20 min). Res de cames: demà tirada llarga" },
];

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

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

export const GYM: GymSession[] = [
  {
    key: "A",
    name: "Cames fortes i pit",
    minutes: 75,
    color: "#E8FF00",
    when: "Cames i bessons forts per a les pujades i perquè no es carreguin, i pit per marcar-lo. El dia de la qualitat o l'endemà. Mai el dia abans de la tirada llarga.",
    warmup: "5 min de bici suau, 10 esquats sense pes i 10 elevacions de bessons.",
    effort: "Acaba cada tanda pensant que encara n'hauries pogut fer 2 o 3 més. Mai fins a no poder més.",
    exercises: [
      { id: "A1", name: "Pes mort amb barra hexagonal", sets: "4 × 5", rest: "2-3 min", how: "Posa't dins de la barra, amb els peus a l'amplada dels malucs. Ajup-te tirant el cul enrere, agafa les nanses i aixeca't empenyent el terra amb els peus. L'esquena va recta tota l'estona. Les primeres setmanes, pes moderat: tens antecedent de lumbàlgia.", video: "https://gymnation.com/exercise-library/trap-bar-deadlift" },
      { id: "A2", name: "Esquat búlgar", sets: "3 × 8 per cama", rest: "90 s", how: "Recolza l'empenya del peu de darrere en un banc i fes un pas llarg endavant. Baixa el genoll de darrere cap a terra, amb el tronc dret, i torna a pujar empenyent amb la cama de davant.", video: "https://musclewiki.com/exercise/dumbbell-bulgarian-split-squat" },
      { id: "A3", name: "Bessons dempeus, a una cama", sets: "3 × 10-12 per cama", rest: "60 s", how: "Posa't amb la punta d'un peu a la vora d'un esglaó i una manuella a la mà del mateix costat. Baixa el taló per sota de l'esglaó i puja de puntetes tan amunt com puguis. Baixa a poc a poc.", video: "https://musclewiki.com/exercise/dumbbell-single-leg-calf-raise" },
      { id: "A4", name: "Bessons asseguts", sets: "3 × 15", rest: "60 s", how: "Seu amb les puntes dels peus sobre un disc i un pes sobre els genolls. Puja i baixa els talons. Treballa la part baixa del bessó, la que pateix més en una ultra.", video: "https://musclewiki.com/exercise/dumbbell-seated-calf-raise" },
      { id: "A5", name: "Press de banca amb manuelles", sets: "3 × 6-10", rest: "2 min", how: "Estirat al banc, amb els peus a terra i una manuella a cada mà a l'altura del pit. Puja-les fins a estirar els braços i baixa-les a poc a poc, sentint com s'obre el pit.", video: "https://musclewiki.com/exercise/dumbbell-bench-press" },
      { id: "A6", name: "Fons a les paral·leles", sets: "3 × 8-12", rest: "90 s", how: "Aguanta't amb els braços estirats entre dues barres. Baixa el cos doblegant els colzes fins que els braços quedin a 90° i torna a pujar. Amb el cos recte treballes el tríceps. Si encara no en surts, fes press francès: estirat al banc, baixa una manuella cap al front i torna-la a pujar.", video: "https://musclewiki.com/exercise/parralel-bar-dips" },
      { id: "A7", name: "Pallof press", sets: "3 × 10 per costat", rest: "45 s", how: "Lliga una goma o una politja a l'altura del pit, a un costat teu. Agafa-la amb les dues mans davant del pit i estira els braços endavant sense deixar que el tronc giri. Aguanta 2 segons i torna.", video: "https://musclewiki.com/exercise/band-pallof-press" },
      { id: "A8", name: "Planxa Copenhaguen", sets: "2 × 20-30 s per costat", rest: "45 s", how: "Fes una planxa de costat amb el colze a terra i el peu de dalt recolzat en un banc. Si costa massa, recolza-hi el genoll en lloc del peu.", video: "https://library.theprehabguys.com/vimeo-video/copenhagen-plank/" },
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
    name: "Core i braços",
    minutes: 45,
    color: "#ff9f43",
    optional: true,
    when: "Un tronc fort aguanta la postura amb la motxilla, a les baixades i quan arriba la fatiga; els braços, per marcar bíceps i tríceps i per als bastons. Qualsevol dia, també el dia abans de la tirada llarga, perquè no cansa les cames.",
    warmup: "Gat-vaca a quatre grapes (10 vegades), 10 rotacions de tronc de peu i 20 s de planxa fàcil.",
    effort: "Core: qualitat abans que quantitat, l'esquena no s'ha d'enfonsar mai. Braços: acaba cada sèrie amb 1-2 repeticions de marge.",
    exercises: [
      { id: "C1", name: "Dead bug", sets: "3 × 10 per costat", rest: "45 s", how: "D'esquena, braços cap al sostre i genolls a 90°. Baixa alhora un braç enrere i la cama contrària endavant, sense que la part baixa de l'esquena se separi de terra.", video: "https://musclewiki.com/exercise/dead-bug" },
      { id: "C2", name: "Bird dog", sets: "3 × 8 per costat", rest: "45 s", how: "A quatre grapes. Estira el braç d'un costat i la cama de l'altre, aguanta 3 segons i torna. El maluc no ha de girar ni caure.", video: "https://www.onepeloton.com/blog/bird-dog-exercise" },
      { id: "C3", name: "Pallof press", sets: "3 × 10 per costat", rest: "45 s", how: "Politja o goma a l'altura del pit, de costat. Estira els braços endavant i aguanta 2 segons sense deixar que el cos giri.", video: "https://barbend.com/pallof-press" },
      { id: "C4", name: "Planxa lateral", sets: "3 × 30 s per costat", rest: "45 s", how: "Recolzat sobre un avantbraç, cos recte de cap a peus. Els malucs no han de caure.", video: "https://www.youtube.com/results?search_query=side%20plank" },
      { id: "C5", name: "Passejada amb pes a una mà", sets: "3 × 40 s per costat", rest: "45 s", how: "Agafa una manuella o kettlebell pesada amb una mà i camina ben dret, sense inclinar-te cap a la pedra. És el que fa el tronc quan portes la motxilla carregada d'un costat.", video: "https://www.youtube.com/results?search_query=suitcase%20carry" },
      { id: "C6", name: "Planxa amb tocs d'espatlla", sets: "3 × 10 per costat", rest: "45 s", how: "Planxa amb els braços estirats i els peus una mica separats. Toca't l'espatlla contrària amb una mà i després amb l'altra, sense que el maluc es mogui.", video: "https://www.youtube.com/results?search_query=plank%20shoulder%20taps" },
      { id: "C7", name: "Roda abdominal de genolls", sets: "3 × 6-8", rest: "60 s", how: "De genolls sobre una tovallola. Avança només fins on l'esquena no s'enfonsi i torna. Si notes la lumbar, salta-la.", video: "https://www.puregym.com/exercises/abs/ab-wheel-rollouts/" },
      { id: "C8", name: "Curl de bíceps", sets: "3 × 8-12", rest: "60 s", how: "Dret, amb una manuella a cada mà i els colzes enganxats al cos. Puja les manuelles doblegant els colzes i baixa-les a poc a poc, sense balancejar el cos.", video: "https://musclewiki.com/exercise/dumbbell-curl" },
      { id: "C9", name: "Rem amb manuella", sets: "3 × 8-10 per braç", rest: "60 s", how: "Recolza un genoll i la mà del mateix costat en un banc, amb l'esquena plana. Amb l'altra mà, estira la manuella cap a la cintura i baixa-la. Equilibra el pit amb l'esquena.", video: "https://musclewiki.com/exercise/dumbbell-kneeling-single-arm-row" },
      { id: "C10", name: "Extensió de tríceps a la politja", sets: "3 × 10-12", rest: "60 s", how: "Dret davant de la politja alta, amb una corda o barra. Colzes enganxats al cos: estira els braços cap avall i torna a poc a poc.", video: yt("tricep rope pushdown") },
    ],
  },
];

export const ADJUST_RULES = [
  "HRV per sota del rang 2 dies seguits o FC en repòs +5 ppm: la qualitat passa a rodatge fàcil.",
  "Dolor que modifica la gambada o que dura més de 48 h: s'atura la càrrega i es valora amb un fisioterapeuta.",
  "Mai s'augmenten alhora km, desnivell i intensitat.",
];

/** An alternative way of doing a gym session, for days without a gym. */
export interface GymVersion {
  key: string;
  label: string;
  minutes: number;
  material: string;
  warmup: string;
  exercises: Exercise[];
}

const WARM_LEGS = "20 esquats sense pes, 10 gambades per cama i 20 puntetes.";

/** Home versions of each session. Extra load: a 10 kg stone and a backpack with books or water bottles. */
export const HOME: Record<"A" | "B" | "C", GymVersion[]> = {
  A: [
    {
      key: "casa",
      label: "Casa",
      minutes: 55,
      material: "Pedra de 10 kg, motxilla amb pes (8-15 kg), esglaó, sofà, goma i roda abdominal i una cadira contra la paret",
      warmup: WARM_LEGS,
      exercises: [
        { id: "A1", name: "Esquat búlgar amb motxilla i pedra", sets: "3 × 8-10 per cama", rest: "90 s", how: "Motxilla a l'esquena i pedra davant del pit. Peu del darrere sobre el sofà. Baixa doblegant la cama del davant i torna a pujar empenyent amb aquesta cama.", video: yt("bulgarian split squat") },
        { id: "A2", name: "Pes mort amb motxilla i pedra", sets: "4 × 8", rest: "90 s", how: "Motxilla posada i la pedra sobre un llibre gruixut, entre els peus. Cul enrere amb l'esquena recta, agafa la pedra i aixeca't empenyent el terra. Si és fàcil, fes-lo a una cama.", video: yt("backpack deadlift at home") },
        { id: "A3", name: "Bessons a una cama, genoll estirat", sets: "3 × 12 per cama", rest: "60 s", how: "Punta del peu a la vora d'un esglaó, mà a la paret. Baixa el taló en 3 segons i puja ben amunt. La baixada lenta és la que protegeix els bessons.", video: yt("single leg calf raise on step") },
        { id: "A4", name: "Soli a una cama, genoll flexionat", sets: "3 × 15-20 per cama", rest: "60 s", how: "Igual que l'anterior, però amb el genoll una mica doblegat tota l'estona i la pedra a la mà del mateix costat. Treballa la part baixa del bessó.", video: yt("bent knee calf raise soleus") },
        { id: "A5", name: "Flexions", sets: "3 × 10-15", rest: "60-90 s", how: "Mans a l'amplada de les espatlles i cos recte. Baixa el pit fins a prop de terra. Si en fas més de 15 fàcilment, posa't la motxilla.", video: "https://musclewiki.com/exercise/push-up" },
        { id: "A6", name: "Fons de tríceps en una cadira", sets: "3 × 10-12", rest: "60 s", how: "Cadira contra la paret, mans a la vora darrere teu. Baixa doblegant els colzes, sense baixar gaire (carrega l'espatlla), i puja.", video: yt("chair tricep dips") },
        { id: "A7", name: "Pallof amb goma", sets: "3 × 10 per costat", rest: "45 s", how: "Goma lligada al pom d'una porta, a l'altura del pit, de costat. Estira els braços endavant i aguanta 2 segons sense deixar que el cos giri.", video: "https://barbend.com/pallof-press" },
        { id: "A8", name: "Planxa Copenhaguen", sets: "3 × 20 s per costat", rest: "45 s", how: "Planxa de costat amb la cama de dalt recolzada al sofà, pel turmell (o pel genoll, més fàcil). Cos recte.", video: yt("copenhagen plank") },
        { id: "A9", name: "Roda abdominal de genolls", sets: "3 × 6-8", rest: "60 s", how: "De genolls sobre una tovallola. Avança només fins on l'esquena no s'enfonsi i torna. Si notes la lumbar, canvia-la per dead bug.", video: "https://www.puregym.com/exercises/abs/ab-wheel-rollouts/" },
      ],
    },
  ],
  B: [
    {
      key: "casa",
      label: "Casa",
      minutes: 35,
      material: "Pedra de 10 kg, motxilla amb pes, esglaó o graó, sofà i goma",
      warmup: WARM_LEGS,
      exercises: [
        { id: "B1", name: "Pujar a un graó alt amb pes", sets: "3 × 8 per cama", rest: "90 s", how: "Motxilla posada i pedra al pit. Puja a un graó o esglaó estable empenyent només amb la cama de dalt. Si fas servir una cadira, que estigui contra la paret.", video: yt("weighted step up") },
        { id: "B2", name: "Baixada lenta d'un esglaó", sets: "3 × 8 per cama", rest: "60 s", how: "Dret sobre l'esglaó amb una cama. Baixa l'altre peu a terra en 4 segons doblegant el genoll de dalt, i torna a pujar. Prepara les baixades.", video: yt("eccentric step down") },
        { id: "B3", name: "Pes mort a una cama amb la pedra", sets: "3 × 8 per cama", rest: "60 s", how: "Pedra a la mà contrària a la cama de terra. Inclina't endavant amb l'esquena recta mentre l'altra cama puja enrere, com un balancí.", video: yt("single leg romanian deadlift") },
        { id: "B4", name: "Pont de glutis amb la pedra", sets: "3 × 12", rest: "60 s", how: "Espatlles al sofà i pedra sobre els malucs. Puja el cul fins que el cos quedi pla i estreny a dalt. Quan sigui fàcil, a una cama.", video: yt("hip thrust on couch") },
        { id: "B5", name: "Rem amb goma a la porta", sets: "3 × 12", rest: "60 s", how: "Goma al pom d'una porta tancada (que obri cap a l'altre costat). Estira cap a la panxa ajuntant les espatlles.", video: yt("resistance band row door anchor") },
        { id: "B6", name: "Dead bug", sets: "3 × 10", rest: "45 s", how: "D'esquena, braços amunt i genolls a 90°. Baixa el braç i la cama contraris sense que l'esquena se separi de terra.", video: "https://musclewiki.com/exercise/dead-bug" },
        { id: "B7", name: "Planxa", sets: "3 × 40 s", rest: "45 s", how: "Sobre els avantbraços i les puntes dels peus, cos recte i abdomen estret.", video: yt("forearm plank") },
      ],
    },
    {
      key: "goma",
      label: "Només goma",
      minutes: 35,
      material: "Goma i un esglaó. Sense pes: baixa molt a poc a poc",
      warmup: WARM_LEGS,
      exercises: [
        { id: "B1", name: "Esquat búlgar sense pes", sets: "3 × 12 per cama", rest: "90 s", how: "Peu del darrere sobre una cadira o el sofà. Baixa comptant 3 segons i puja normal. Si tens la motxilla, posa-hi 2-3 ampolles d'aigua.", video: yt("bulgarian split squat bodyweight") },
        { id: "B2", name: "Baixada lenta d'un esglaó", sets: "3 × 8 per cama", rest: "60 s", how: "Dret sobre l'esglaó amb una cama. Baixa l'altre peu a terra en 4 segons i torna a pujar.", video: yt("eccentric step down") },
        { id: "B3", name: "Pes mort a una cama amb goma", sets: "3 × 10 per cama", rest: "60 s", how: "Trepitja la goma amb el peu de terra i agafa-la amb la mà contrària. Inclina't endavant amb l'esquena recta i torna a pujar.", video: yt("single leg romanian deadlift resistance band") },
        { id: "B4", name: "Pont de glutis a una cama", sets: "3 × 12 per cama", rest: "60 s", how: "Estirat a terra, un peu recolzat i l'altra cama estirada. Puja el cul i estreny a dalt.", video: yt("single leg glute bridge") },
        { id: "B5", name: "Bessons a una cama en un esglaó", sets: "3 × 15 per cama", rest: "60 s", how: "Punta del peu a la vora de l'esglaó. Baixa el taló en 3 segons i puja ben amunt.", video: yt("single leg calf raise on step") },
        { id: "B6", name: "Rem amb goma a la porta", sets: "3 × 12", rest: "60 s", how: "Goma al pom d'una porta tancada. Estira cap a la panxa ajuntant les espatlles.", video: yt("resistance band row door anchor") },
        { id: "B7", name: "Pallof amb goma", sets: "3 × 10 per costat", rest: "45 s", how: "Goma a l'altura del pit, de costat. Estira els braços endavant i aguanta 2 segons sense girar.", video: "https://barbend.com/pallof-press" },
        { id: "B8", name: "Dead bug", sets: "3 × 10", rest: "45 s", how: "D'esquena, braços amunt i genolls a 90°. Baixa el braç i la cama contraris sense aixecar l'esquena.", video: "https://musclewiki.com/exercise/dead-bug" },
        { id: "B9", name: "Planxa", sets: "3 × 40 s", rest: "45 s", how: "Sobre els avantbraços i les puntes dels peus, cos recte.", video: yt("forearm plank") },
      ],
    },
  ],
  C: [
    {
      key: "casa",
      label: "Casa",
      minutes: 40,
      material: "Goma, roda abdominal, pedra de 10 kg, motxilla i una tovallola",
      warmup: "Gat-vaca a quatre grapes (10 vegades), 10 rotacions de tronc de peu i 20 s de planxa fàcil.",
      exercises: [
        { id: "C1", name: "Dead bug", sets: "3 × 10 per costat", rest: "45 s", how: "D'esquena, braços cap al sostre i genolls a 90°. Baixa alhora un braç enrere i la cama contrària endavant, sense que la part baixa de l'esquena se separi de terra.", video: "https://musclewiki.com/exercise/dead-bug" },
        { id: "C2", name: "Bird dog", sets: "3 × 8 per costat", rest: "45 s", how: "A quatre grapes. Estira el braç d'un costat i la cama de l'altre, aguanta 3 segons i torna. El maluc no ha de girar ni caure.", video: "https://www.onepeloton.com/blog/bird-dog-exercise" },
        { id: "C3", name: "Pallof amb goma", sets: "3 × 10 per costat", rest: "45 s", how: "Goma al pom d'una porta, a l'altura del pit, de costat. Estira els braços endavant i aguanta 2 segons sense deixar que el cos giri.", video: "https://barbend.com/pallof-press" },
        { id: "C4", name: "Planxa lateral", sets: "3 × 30 s per costat", rest: "45 s", how: "Recolzat sobre un avantbraç, cos recte de cap a peus. Els malucs no han de caure.", video: "https://www.youtube.com/results?search_query=side%20plank" },
        { id: "C5", name: "Passejada amb la pedra a una mà", sets: "3 × 40 s per costat", rest: "45 s", how: "Agafa la pedra amb una mà (amb una tovallola) i camina pel passadís ben dret, sense inclinar-te cap a la pedra. És el que fa el tronc quan portes la motxilla carregada d'un costat.", video: "https://www.youtube.com/results?search_query=suitcase%20carry" },
        { id: "C6", name: "Planxa amb tocs d'espatlla", sets: "3 × 10 per costat", rest: "45 s", how: "Planxa amb els braços estirats i els peus una mica separats. Toca't l'espatlla contrària amb una mà i després amb l'altra, sense que el maluc es mogui.", video: "https://www.youtube.com/results?search_query=plank%20shoulder%20taps" },
        { id: "C7", name: "Roda abdominal de genolls", sets: "3 × 6-8", rest: "60 s", how: "De genolls sobre una tovallola. Avança només fins on l'esquena no s'enfonsi i torna. Si notes la lumbar, salta-la.", video: "https://www.puregym.com/exercises/abs/ab-wheel-rollouts/" },
        { id: "C8", name: "Curl de bíceps amb goma", sets: "3 × 12-15", rest: "60 s", how: "Trepitja la goma i porta les mans a les espatlles amb els colzes enganxats al cos.", video: "https://musclewiki.com/exercise/band-curl" },
        { id: "C9", name: "Rem a una mà amb la pedra", sets: "3 × 10 per braç", rest: "60 s", how: "Una mà i un genoll al sofà, esquena plana. Amb l'altra mà, estira la pedra cap al maluc.", video: yt("one arm dumbbell row") },
        { id: "C10", name: "Extensió de tríceps amb goma", sets: "3 × 12", rest: "60 s", how: "Trepitja la goma, passa-la per darrere del cap i estira els braços cap amunt.", video: "https://musclewiki.com/exercise/band-overhead-tricep-extension" },
      ],
    },
  ],
};

/** Gym version first, then the home ones. */
export function versionsOf(s: GymSession): GymVersion[] {
  return [{ key: "gimnas", label: "Gimnàs", minutes: s.minutes, material: "Gimnàs", warmup: s.warmup, exercises: s.exercises }, ...HOME[s.key]];
}

/**
 * Starting load and how to progress, per version and exercise ("gimnas:A1").
 * Starting loads are estimates for ~60 kg: the first week, adjust them so each
 * set ends with 2-3 reps in reserve (RPE 7), and write down the real weight.
 */
export const LOADS: Record<string, { load: string; progress: string }> = {
  // Gimnàs
  "gimnas:A1": { load: "40-50 kg en total, barra inclosa", progress: "Si fas les 4 × 5 amb marge i l'esquena bé, +5 kg la sessió següent. Objectiu al març: uns 80-90 kg. Si molesta la lumbar, no pugis." },
  "gimnas:A2": { load: "2 manuelles de 6-8 kg", progress: "Comença a 8 repeticions. Quan facis 3 × 10 per cama, +2 kg a cada mà i torna a 8." },
  "gimnas:A3": { load: "1 manuella de 10 kg", progress: "Quan facis 3 × 12 per cama, +2 kg." },
  "gimnas:A4": { load: "20-30 kg sobre els genolls", progress: "Quan facis 3 × 20, +5 kg i torna a 15." },
  "gimnas:A5": { load: "2 manuelles de 14-16 kg", progress: "Comença a 6-8 repeticions. Quan facis 3 × 10, +2 kg a cada mà." },
  "gimnas:A6": { load: "Pes corporal", progress: "Quan facis 3 × 12, afegeix 2,5-5 kg amb un cinturó. Si no en surten 8, amb assistència." },
  "gimnas:A7": { load: "Goma mitjana o politja a 5-10 kg", progress: "Primer allarga la pausa (2 → 5 s). Després, separa't més o puja el pes." },
  "gimnas:A8": { load: "Pes corporal, amb el genoll recolzat", progress: "+5 s per setmana. Quan facis 30 s, passa a recolzar-hi el peu i torna a 20 s." },
  "gimnas:B1": { load: "2 manuelles de 6-8 kg", progress: "Quan facis 3 × 10 per cama, +2 kg a cada mà i torna a 8." },
  "gimnas:B2": { load: "Pes corporal", progress: "Primer, calaix més alt. Després, una manuella de 4-6 kg. Mantén sempre els 4 segons de baixada." },
  "gimnas:B3": { load: "1 manuella de 10-12 kg", progress: "Quan facis 3 × 10 per cama, +2 kg i torna a 8." },
  "gimnas:B4": { load: "30-40 kg en total, barra inclosa", progress: "Quan facis 3 × 12, +5 kg i torna a 10." },
  "gimnas:B5": { load: "Pes corporal (o rem amb 14-16 kg)", progress: "Quan facis 3 × 10, afegeix 2,5 kg amb un cinturó. Si no en surten 6, fes-les amb goma d'assistència." },
  "gimnas:B6": { load: "Pes corporal", progress: "De 8 a 12 per costat. Després, aguanta 3 s a baix." },
  "gimnas:B7": { load: "Pes corporal", progress: "Quan facis 3 × 15, peus elevats o una motxilla." },
  "gimnas:C1": { load: "Pes corporal", progress: "De 10 a 12 per costat. Després, aguanta 3 s a baix o agafa la pedra amb les mans." },
  "gimnas:C2": { load: "Pes corporal", progress: "Allarga la pausa de 3 a 5 s. Després, fes-lo amb els genolls aixecats 2 cm de terra." },
  "gimnas:C3": { load: "Goma mitjana o politja a 5-10 kg", progress: "Allarga la pausa (2 → 5 s). Després, separa't més o puja el pes." },
  "gimnas:C4": { load: "Pes corporal", progress: "+5 s per setmana fins a 45 s. Després, aixeca la cama de dalt." },
  "gimnas:C5": { load: "Manuella o kettlebell de 16-20 kg", progress: "+10 s per setmana fins a 60 s. Després, +4 kg i torna a 40 s." },
  "gimnas:C6": { load: "Pes corporal", progress: "Peus més junts (costa més). Després, 12 per costat." },
  "gimnas:C7": { load: "Pes corporal, mig recorregut", progress: "De 6 a 10 repeticions. Després, avança una mica més sense que l'esquena s'enfonsi." },
  "gimnas:C8": { load: "2 manuelles de 8-10 kg", progress: "Quan facis 3 × 12, +2 kg i torna a 8." },
  "gimnas:C9": { load: "1 manuella de 16-18 kg", progress: "Quan facis 3 × 10 per braç, +2 kg." },
  "gimnas:C10": { load: "Politja a 10-15 kg", progress: "Quan facis 3 × 12, +2,5 kg i torna a 10." },
  // Casa (pedra de 10 kg + motxilla)
  "casa:A1": { load: "Pedra 10 kg + motxilla de 6-8 kg", progress: "Quan facis 3 × 10 per cama, +2 kg a la motxilla (fins a 15). Al màxim, baixa en 3 segons." },
  "casa:A2": { load: "Pedra 10 kg + motxilla de 8-10 kg", progress: "Quan facis 4 × 10, +2 kg a la motxilla. Quan ja no en puguis posar més, passa'l a una cama." },
  "casa:A3": { load: "Pes corporal", progress: "Quan facis 3 × 15, agafa la pedra amb la mà del mateix costat." },
  "casa:A4": { load: "Pedra de 10 kg a la mà", progress: "Quan facis 3 × 20, posa't també la motxilla." },
  "casa:A5": { load: "Pes corporal", progress: "Quan facis 4 × 15, posa't la motxilla (6-8 kg) i torna a 10." },
  "casa:A6": { load: "Pes corporal, cames doblegades", progress: "Quan facis 3 × 12, estira les cames." },
  "casa:A7": { load: "Goma", progress: "Allarga la pausa (2 → 5 s) i després separa't més de la porta." },
  "casa:A8": { load: "Pes corporal, amb el genoll", progress: "+5 s per setmana. A 30 s, passa al turmell i torna a 20 s." },
  "casa:A9": { load: "Pes corporal, mig recorregut", progress: "Primer, de 6 a 10 repeticions. Després, avança una mica més, sempre sense que l'esquena s'enfonsi." },
  "casa:B1": { load: "Pedra 10 kg + motxilla de 6-8 kg", progress: "Quan facis 3 × 10 per cama, +2 kg a la motxilla." },
  "casa:B2": { load: "Pes corporal", progress: "Esglaó més alt. Després, la pedra a les mans." },
  "casa:B3": { load: "Pedra de 10 kg", progress: "Quan facis 3 × 12 per cama, posa't també la motxilla." },
  "casa:B4": { load: "Pedra de 10 kg", progress: "Quan facis 3 × 15, passa a una cama amb la pedra." },
  "casa:B5": { load: "Goma", progress: "Quan facis 3 × 15, una goma més dura o separa't més." },
  "casa:B6": { load: "Pes corporal", progress: "De 10 a 12 per costat. Després, aguanta 3 s a baix." },
  "casa:B7": { load: "Pes corporal", progress: "+10 s per setmana fins a 60 s. Després, aixeca un peu." },
  "casa:C1": { load: "Pes corporal", progress: "De 10 a 12 per costat. Després, aguanta 3 s a baix o agafa la pedra amb les mans." },
  "casa:C2": { load: "Pes corporal", progress: "Allarga la pausa de 3 a 5 s. Després, fes-lo amb els genolls aixecats 2 cm de terra." },
  "casa:C3": { load: "Goma", progress: "Allarga la pausa (2 → 5 s). Després, separa't més de la porta." },
  "casa:C4": { load: "Pes corporal", progress: "+5 s per setmana fins a 45 s. Després, aixeca la cama de dalt." },
  "casa:C5": { load: "Pedra de 10 kg", progress: "+10 s per setmana fins a 60 s. Després, pedra dins la motxilla amb més pes, agafada per una nansa." },
  "casa:C6": { load: "Pes corporal", progress: "Peus més junts (costa més). Després, 12 per costat." },
  "casa:C7": { load: "Pes corporal, mig recorregut", progress: "De 6 a 10 repeticions. Després, avança una mica més sense que l'esquena s'enfonsi." },
  "casa:C8": { load: "Goma", progress: "Quan facis 3 × 15, una goma més dura o agafa-la més curta." },
  "casa:C9": { load: "Pedra de 10 kg", progress: "Quan facis 3 × 15 per braç, posa la pedra dins la motxilla amb més pes." },
  "casa:C10": { load: "Goma", progress: "Quan facis 3 × 15, una goma més dura." },
  // Només goma
  "goma:B1": { load: "Pes corporal (o motxilla amb aigua)", progress: "Quan facis 3 × 15 per cama, baixa en 4 segons." },
  "goma:B2": { load: "Pes corporal", progress: "Esglaó més alt." },
  "goma:B3": { load: "Goma", progress: "Agafa la goma més curta." },
  "goma:B4": { load: "Pes corporal", progress: "Aguanta 2 s a dalt." },
  "goma:B5": { load: "Pes corporal", progress: "Baixa en 4 segons." },
  "goma:B6": { load: "Goma", progress: "Separa't més de la porta." },
  "goma:B7": { load: "Goma", progress: "Allarga la pausa fins a 5 s." },
  "goma:B8": { load: "Pes corporal", progress: "Aguanta 3 s a baix." },
  "goma:B9": { load: "Pes corporal", progress: "+10 s fins a 60 s." },
};

/** General progression rule, shown on every session. */
export const PROGRESSION =
  "Doble progressió: comença al mínim de repeticions. Quan facis totes les sèries al màxim de repeticions amb 2-3 de marge, puja el pes i torna al mínim. Una pujada cada vegada, mai dues alhora. Les setmanes de descàrrega, mateix pes i una sèrie menys.";
