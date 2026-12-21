import type { GrahaId } from "./constants";

/** Short, general themes for each sign (Aries..Pisces), used for Lagna and Moon sign readings. */
export const SIGN_THEMES: { element: string; quality: string; themes: string }[] = [
  { element: "Fire", quality: "Movable", themes: "direct, energetic and quick to start new things. You lead from the front and learn by doing." },
  { element: "Earth", quality: "Fixed", themes: "steady, patient and loyal. You value comfort, beauty and security, and build things that last." },
  { element: "Air", quality: "Dual", themes: "curious, talkative and adaptable. You think fast, love learning and need variety." },
  { element: "Water", quality: "Movable", themes: "caring, protective and emotionally deep. Home and family matter a great deal to you." },
  { element: "Fire", quality: "Fixed", themes: "warm, proud and generous. You like to shine, take responsibility and inspire others." },
  { element: "Earth", quality: "Dual", themes: "practical, careful and detail-minded. You like to be useful and to improve how things work." },
  { element: "Air", quality: "Movable", themes: "fair, sociable and diplomatic. You seek balance and do your best work in partnership." },
  { element: "Water", quality: "Fixed", themes: "intense, private and determined. You feel deeply and are drawn to what lies beneath the surface." },
  { element: "Fire", quality: "Dual", themes: "optimistic, principled and freedom-loving. Learning, travel and big ideas keep you going." },
  { element: "Earth", quality: "Movable", themes: "ambitious, disciplined and responsible. You plan for the long term and respect hard work." },
  { element: "Air", quality: "Fixed", themes: "independent, inventive and humane. You think in terms of groups, ideals and the future." },
  { element: "Water", quality: "Dual", themes: "sensitive, imaginative and compassionate. You are intuitive and drawn to art and spirituality." },
];

/** What each Mahadasha period tends to emphasise, in general terms. */
export const DASHA_THEMES: Record<GrahaId, string> = {
  Sun: "authority, career recognition, father figures and self-confidence",
  Moon: "emotions, home, mother, public dealings and peace of mind",
  Mars: "energy, courage, property, siblings and decisive action",
  Mercury: "learning, communication, business, trade and skill-building",
  Jupiter: "growth, wisdom, children, teachers, wealth and good fortune",
  Venus: "relationships, marriage, comforts, arts and finances",
  Saturn: "hard work, discipline, responsibility and slow but lasting results",
  Rahu: "ambition, unconventional paths, foreign links and sudden changes",
  Ketu: "detachment, spirituality, research and letting go of the past",
};
