export const NICHES = ["Dentist", "Salon", "Clinic", "Spa", "Gym", "Restaurant", "Cafe", "Lawyer", "Doctor", "Coaching"] as const;

export function isKnownNiche(value: string) {
  return (NICHES as readonly string[]).includes(value);
}
