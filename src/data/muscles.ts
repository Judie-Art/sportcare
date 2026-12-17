export type MuscleId =
  | 'chest' | 'shoulders' | 'biceps' | 'triceps' | 'forearms'
  | 'abs' | 'obliques' | 'traps' | 'lats' | 'lower_back'
  | 'glutes' | 'abductors' | 'adductors' | 'quads' | 'hamstrings' | 'calves'

export const MUSCLES: { id: MuscleId; label: string }[] = [
  { id: 'quads', label: 'Quadriceps' },
  { id: 'hamstrings', label: 'Ischio-jambiers' },
  { id: 'glutes', label: 'Fessiers' },
  { id: 'adductors', label: 'Adducteurs' },
  { id: 'abductors', label: 'Abducteurs (moyen fessier)' },
  { id: 'calves', label: 'Mollets' },
  { id: 'abs', label: 'Abdominaux' },
  { id: 'obliques', label: 'Obliques' },
  { id: 'lower_back', label: 'Lombaires' },
  { id: 'chest', label: 'Pectoraux' },
  { id: 'lats', label: 'Dorsaux' },
  { id: 'traps', label: 'Trapèzes' },
  { id: 'shoulders', label: 'Épaules (deltoïdes)' },
  { id: 'biceps', label: 'Biceps' },
  { id: 'triceps', label: 'Triceps' },
  { id: 'forearms', label: 'Avant-bras' },
]

export const MUSCLE_LABEL: Record<MuscleId, string> = Object.fromEntries(
  MUSCLES.map((m) => [m.id, m.label]),
) as Record<MuscleId, string>
