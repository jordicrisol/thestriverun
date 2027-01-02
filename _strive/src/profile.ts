/**
 * Athlete profile and Challenge 01. Edit here: the next build picks it up.
 * Race data marked `confirmed: false` is pending confirmation by the organiser.
 */
export const PROFILE = {
  slug: "jordicrisol",
  name: "Jordi Crisol",
  birthDate: "1986-06-06",
  heightCm: 169,
  sex: "M" as "M" | "F",
  refWeightKg: 60,
  hrMax: 182,
  easyCeiling: 145,
  timezone: "Europe/Madrid",
};

export const CHALLENGE = {
  slug: "ultrapirineu2027",
  label: "Challenge 01",
  name: "Salomon Ultra Pirineu 100K",
  date: "2027-10-02",
  confirmed: true, // data confirmada amb la inscripció
  registered: "2026-12-15" as string | null, // inscripció feta
  distanceKm: 100,
  elevationGainM: 6600,
  location: "Bagà · Parc Natural del Cadí-Moixeró",
  goal: "Completar els 100 km en bones condicions, amb una preparació adequada i una estratègia de cursa treballada.",
  planUrl: "https://claude.ai/artifact/NqD3UJU1BsuSKWy7zYozeK",
  phases: [
    { name: "Base aeròbica i estructural", start: "2026-12-14", end: "2027-01-31", goals: ["Base aeròbica", "Força i estabilitat", "Línies de base"] },
    { name: "Preparació Montsec", start: "2027-02-01", end: "2027-04-10", goals: ["Muntanya", "Tirades llargues", "Nutrició en esforç", "Baixades"] },
    { name: "Recuperació i avaluació", start: "2027-04-11", end: "2027-04-30", goals: ["Recuperar", "Analitzar la cursa", "Revisar el pla"] },
    { name: "Resistència de llarga durada", start: "2027-05-01", end: "2027-07-31", goals: ["Més hores", "Dies consecutius", "Ultra 50-65 km"] },
    { name: "Específica Ultra Pirineu", start: "2027-08-01", end: "2027-09-12", goals: ["Alta muntanya", "Recorregut", "Nit i material"] },
    { name: "Afinament i competició", start: "2027-09-13", end: "2027-10-02", goals: ["Menys volum", "Arribar descansat", "Estratègia"] },
  ],
  milestones: [
    { name: "Marató del Montsec", date: "2027-04-10", confirmed: false, distanceKm: 45, elevationGainM: 2850, note: "Data provisional: el 2026 va ser l'11 d'abril." },
    { name: "Crematorrons de Breda", date: "2027-01-10", confirmed: true, distanceKm: 24, elevationGainM: 800, note: "Inscripció feta (regal). Cursa d'entrenament en setmana de descàrrega: ritme controlat." },
  ],
  /** Measured readiness criteria (no global score, no probability). */
  readiness: [
    { dim: "Endurance", key: "longestOnFootH", label: "Sortida més llarga a peu", target: 9, unit: "h" },
    { dim: "Endurance", key: "longestRunKm", label: "Tirada més llarga", target: 50, unit: "km" },
    { dim: "Uphill", key: "maxWeekDplus", label: "Setmana amb més D+", target: 4500, unit: "m" },
    { dim: "Volum", key: "maxWeekHours", label: "Setmana amb més hores", target: 12, unit: "h" },
  ],
};
