export interface BodyMeasure {
  key: string
  label: string
  unit: string
  group: 'Composition' | 'Tronc' | 'Bras' | 'Jambes'
  hint?: string
  /** Mesure du côté opposé, pour calculer l'écart gauche/droite */
  pair?: string
}

export const BODY_MEASURES: BodyMeasure[] = [
  { key: 'weight_kg', label: 'Poids', unit: 'kg', group: 'Composition', hint: 'Le matin, à jeun, après être passée aux toilettes.' },
  { key: 'height_cm', label: 'Taille', unit: 'cm', group: 'Composition' },
  { key: 'body_fat_pct', label: 'Masse grasse', unit: '%', group: 'Composition', hint: 'Toujours avec le même appareil ou la même méthode.' },
  { key: 'muscle_mass_kg', label: 'Masse musculaire', unit: 'kg', group: 'Composition' },
  { key: 'resting_hr_bpm', label: 'Fréquence cardiaque au repos', unit: 'bpm', group: 'Composition' },
  { key: 'chest_cm', label: 'Tour de poitrine', unit: 'cm', group: 'Tronc' },
  { key: 'waist_cm', label: 'Tour de taille', unit: 'cm', group: 'Tronc', hint: 'Au niveau du nombril, en fin d\'expiration.' },
  { key: 'hips_cm', label: 'Tour de hanches', unit: 'cm', group: 'Tronc', hint: 'Au point le plus large des fessiers.' },
  { key: 'arm_left_cm', label: 'Tour de bras gauche', unit: 'cm', group: 'Bras', pair: 'arm_right_cm', hint: 'Bras relâché, à mi-distance épaule-coude.' },
  { key: 'arm_right_cm', label: 'Tour de bras droit', unit: 'cm', group: 'Bras', pair: 'arm_left_cm' },
  { key: 'thigh_left_cm', label: 'Tour de cuisse gauche', unit: 'cm', group: 'Jambes', pair: 'thigh_right_cm', hint: 'Toujours à la même hauteur, par exemple 15 cm au-dessus de la rotule.' },
  { key: 'thigh_right_cm', label: 'Tour de cuisse droite', unit: 'cm', group: 'Jambes', pair: 'thigh_left_cm' },
  { key: 'calf_left_cm', label: 'Tour de mollet gauche', unit: 'cm', group: 'Jambes', pair: 'calf_right_cm', hint: 'Au point le plus large.' },
  { key: 'calf_right_cm', label: 'Tour de mollet droit', unit: 'cm', group: 'Jambes', pair: 'calf_left_cm' },
]

export const BODY_MEASURE_BY_KEY = new Map(BODY_MEASURES.map((m) => [m.key, m]))

/** Paires gauche/droite suivies pour la symétrie */
export const SYMMETRY_PAIRS: { label: string; left: string; right: string }[] = [
  { label: 'Cuisses', left: 'thigh_left_cm', right: 'thigh_right_cm' },
  { label: 'Mollets', left: 'calf_left_cm', right: 'calf_right_cm' },
  { label: 'Bras', left: 'arm_left_cm', right: 'arm_right_cm' },
]
