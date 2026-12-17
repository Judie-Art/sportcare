import type { MuscleId } from './muscles'

export type Measure = 'load' | 'bodyweight' | 'hold' | 'distance'
export type Category =
  | 'force' | 'puissance' | 'vitesse' | 'endurance' | 'gainage' | 'reeducation' | 'mobilite'
export type Equipment =
  | 'machine' | 'barre' | 'halteres' | 'kettlebell' | 'elastique' | 'poids_corps' | 'disque' | 'cardio' | 'box'

export interface Exercise {
  id: string
  name: string
  category: Category
  equipment: Equipment
  measure: Measure
  primary: MuscleId[]
  secondary: MuscleId[]
  custom?: boolean
}

export const CATEGORY_LABEL: Record<Category, string> = {
  force: 'Force',
  puissance: 'Puissance et pliométrie',
  vitesse: 'Vitesse',
  endurance: 'Endurance',
  gainage: 'Gainage',
  reeducation: 'Rééducation',
  mobilite: 'Mobilité',
}

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  machine: 'Machine',
  barre: 'Barre',
  halteres: 'Haltères',
  kettlebell: 'Kettlebell',
  elastique: 'Élastique',
  poids_corps: 'Poids de corps',
  disque: 'Disque',
  cardio: 'Cardio',
  box: 'Box',
}

export const MEASURE_LABEL: Record<Measure, string> = {
  load: 'Répétitions et charge',
  bodyweight: 'Répétitions (lest facultatif)',
  hold: 'Durée (charge facultative)',
  distance: 'Distance et temps',
}

type Row = [string, string, Category, Equipment, Measure, MuscleId[], MuscleId[]]

const rows: Row[] = [
  // Membres inférieurs, force
  ['back-squat', 'Squat barre', 'force', 'barre', 'load', ['quads', 'glutes'], ['adductors', 'lower_back', 'hamstrings']],
  ['front-squat', 'Front squat', 'force', 'barre', 'load', ['quads'], ['glutes', 'abs', 'lower_back']],
  ['goblet-squat', 'Goblet squat', 'force', 'kettlebell', 'load', ['quads', 'glutes'], ['adductors', 'abs']],
  ['box-squat', 'Squat sur box', 'force', 'barre', 'load', ['quads', 'glutes'], ['hamstrings', 'adductors']],
  ['leg-press', 'Presse à cuisses', 'force', 'machine', 'load', ['quads', 'glutes'], ['adductors']],
  ['leg-press-1', 'Presse à cuisses unilatérale', 'force', 'machine', 'load', ['quads', 'glutes'], ['adductors']],
  ['leg-extension', 'Leg extension', 'force', 'machine', 'load', ['quads'], []],
  ['leg-extension-1', 'Leg extension unilatéral', 'force', 'machine', 'load', ['quads'], []],
  ['leg-curl-lying', 'Leg curl allongé', 'force', 'machine', 'load', ['hamstrings'], ['calves']],
  ['leg-curl-seated', 'Leg curl assis', 'force', 'machine', 'load', ['hamstrings'], []],
  ['hack-squat', 'Hack squat', 'force', 'machine', 'load', ['quads'], ['glutes']],
  ['bulgarian-split', 'Fente bulgare', 'force', 'halteres', 'load', ['quads', 'glutes'], ['adductors', 'hamstrings']],
  ['lunge-walk', 'Fentes marchées', 'force', 'halteres', 'load', ['quads', 'glutes'], ['adductors', 'hamstrings']],
  ['reverse-lunge', 'Fente arrière', 'force', 'halteres', 'load', ['quads', 'glutes'], ['hamstrings']],
  ['step-up', 'Step-up sur box', 'force', 'halteres', 'load', ['quads', 'glutes'], ['calves']],
  ['deadlift', 'Soulevé de terre', 'force', 'barre', 'load', ['glutes', 'hamstrings', 'lower_back'], ['quads', 'traps', 'forearms']],
  ['rdl', 'Soulevé de terre jambes tendues (RDL)', 'force', 'barre', 'load', ['hamstrings', 'glutes'], ['lower_back']],
  ['rdl-1', 'RDL unilatéral haltère', 'force', 'halteres', 'load', ['hamstrings', 'glutes'], ['abductors', 'lower_back']],
  ['hip-thrust', 'Hip thrust', 'force', 'barre', 'load', ['glutes'], ['hamstrings']],
  ['glute-bridge', 'Pont fessier', 'force', 'poids_corps', 'bodyweight', ['glutes'], ['hamstrings']],
  ['glute-bridge-1', 'Pont fessier unilatéral', 'force', 'poids_corps', 'bodyweight', ['glutes'], ['hamstrings']],
  ['nordic-curl', 'Nordic hamstring curl', 'force', 'poids_corps', 'bodyweight', ['hamstrings'], []],
  ['hip-abduction', 'Abduction hanche machine', 'force', 'machine', 'load', ['abductors'], ['glutes']],
  ['hip-adduction', 'Adduction hanche machine', 'force', 'machine', 'load', ['adductors'], []],
  ['copenhagen', 'Copenhagen plank', 'gainage', 'poids_corps', 'hold', ['adductors'], ['obliques']],
  ['calf-raise-standing', 'Mollets debout', 'force', 'machine', 'load', ['calves'], []],
  ['calf-raise-seated', 'Mollets assis', 'force', 'machine', 'load', ['calves'], []],
  ['calf-raise-1', 'Mollets unilatéral sur marche', 'force', 'poids_corps', 'bodyweight', ['calves'], []],
  ['kb-swing', 'Kettlebell swing', 'puissance', 'kettlebell', 'load', ['glutes', 'hamstrings'], ['lower_back', 'shoulders', 'abs']],

  // Rééducation genou et hanche
  ['quad-set', 'Contraction isométrique quadriceps', 'reeducation', 'poids_corps', 'hold', ['quads'], []],
  ['slr', 'Élévation jambe tendue', 'reeducation', 'poids_corps', 'bodyweight', ['quads'], ['abs']],
  ['wall-sit', 'Chaise contre le mur', 'reeducation', 'poids_corps', 'hold', ['quads'], ['glutes']],
  ['spanish-squat', 'Spanish squat (élastique)', 'reeducation', 'elastique', 'hold', ['quads'], ['glutes']],
  ['tke', 'Extension terminale du genou (élastique)', 'reeducation', 'elastique', 'bodyweight', ['quads'], []],
  ['monster-walk', 'Monster walk (élastique)', 'reeducation', 'elastique', 'bodyweight', ['abductors', 'glutes'], []],
  ['clamshell', 'Clamshell (élastique)', 'reeducation', 'elastique', 'bodyweight', ['abductors'], ['glutes']],
  ['side-lying-abd', 'Abduction couchée sur le côté', 'reeducation', 'poids_corps', 'bodyweight', ['abductors'], []],
  ['single-leg-balance', 'Équilibre unipodal', 'reeducation', 'poids_corps', 'hold', ['calves', 'abductors'], ['quads']],
  ['step-down', 'Step-down contrôlé', 'reeducation', 'box', 'bodyweight', ['quads'], ['glutes', 'abductors']],
  ['split-squat-iso', 'Fente isométrique', 'reeducation', 'poids_corps', 'hold', ['quads', 'glutes'], []],
  ['hamstring-bridge-iso', 'Pont ischios isométrique', 'reeducation', 'poids_corps', 'hold', ['hamstrings'], ['glutes']],
  ['heel-slide', 'Glissement de talon (flexion genou)', 'mobilite', 'poids_corps', 'bodyweight', ['hamstrings'], []],

  // Puissance et pliométrie
  ['box-jump', 'Box jump', 'puissance', 'box', 'bodyweight', ['quads', 'glutes'], ['calves']],
  ['cmj', 'Saut vertical (CMJ)', 'puissance', 'poids_corps', 'bodyweight', ['quads', 'glutes'], ['calves']],
  ['squat-jump', 'Squat jump', 'puissance', 'poids_corps', 'bodyweight', ['quads', 'glutes'], ['calves']],
  ['broad-jump', 'Saut en longueur sans élan', 'puissance', 'poids_corps', 'bodyweight', ['glutes', 'quads'], ['hamstrings', 'calves']],
  ['drop-jump', 'Drop jump', 'puissance', 'box', 'bodyweight', ['calves', 'quads'], ['glutes']],
  ['pogo', 'Pogo jumps', 'puissance', 'poids_corps', 'bodyweight', ['calves'], ['quads']],
  ['single-leg-hop', 'Sauts unipodaux', 'puissance', 'poids_corps', 'bodyweight', ['quads', 'calves'], ['glutes']],
  ['lateral-bound', 'Bonds latéraux', 'puissance', 'poids_corps', 'bodyweight', ['glutes', 'abductors'], ['quads', 'calves']],
  ['jump-lunge', 'Fentes sautées', 'puissance', 'poids_corps', 'bodyweight', ['quads', 'glutes'], ['calves']],
  ['power-clean', 'Épaulé (power clean)', 'puissance', 'barre', 'load', ['glutes', 'hamstrings', 'traps'], ['quads', 'shoulders', 'lower_back']],
  ['med-ball-throw', 'Lancer de médecine-ball', 'puissance', 'disque', 'load', ['shoulders', 'chest'], ['abs', 'triceps']],

  // Vitesse et endurance
  ['sprint', 'Sprint', 'vitesse', 'poids_corps', 'distance', ['hamstrings', 'glutes'], ['quads', 'calves']],
  ['sled-push', 'Poussée de traîneau', 'vitesse', 'machine', 'distance', ['quads', 'glutes'], ['calves', 'shoulders']],
  ['run', 'Course à pied', 'endurance', 'cardio', 'distance', ['quads', 'calves'], ['hamstrings', 'glutes']],
  ['bike', 'Vélo / vélo d\'appartement', 'endurance', 'cardio', 'distance', ['quads'], ['glutes', 'calves']],
  ['rower', 'Rameur', 'endurance', 'cardio', 'distance', ['lats', 'quads'], ['biceps', 'glutes', 'lower_back']],
  ['ski-erg', 'SkiErg', 'endurance', 'cardio', 'distance', ['lats', 'triceps'], ['abs', 'shoulders']],
  ['elliptical', 'Elliptique', 'endurance', 'cardio', 'distance', ['quads', 'glutes'], ['calves']],
  ['swim', 'Natation', 'endurance', 'cardio', 'distance', ['lats', 'shoulders'], ['triceps', 'abs']],

  // Haut du corps
  ['bench-press', 'Développé couché barre', 'force', 'barre', 'load', ['chest'], ['triceps', 'shoulders']],
  ['db-bench', 'Développé couché haltères', 'force', 'halteres', 'load', ['chest'], ['triceps', 'shoulders']],
  ['incline-db-bench', 'Développé incliné haltères', 'force', 'halteres', 'load', ['chest', 'shoulders'], ['triceps']],
  ['push-up', 'Pompes', 'force', 'poids_corps', 'bodyweight', ['chest'], ['triceps', 'shoulders', 'abs']],
  ['dips', 'Dips', 'force', 'poids_corps', 'bodyweight', ['triceps', 'chest'], ['shoulders']],
  ['ohp', 'Développé militaire', 'force', 'barre', 'load', ['shoulders'], ['triceps', 'traps']],
  ['db-shoulder-press', 'Développé épaules haltères', 'force', 'halteres', 'load', ['shoulders'], ['triceps']],
  ['lateral-raise', 'Élévations latérales', 'force', 'halteres', 'load', ['shoulders'], ['traps']],
  ['face-pull', 'Face pull', 'force', 'machine', 'load', ['shoulders', 'traps'], []],
  ['pull-up', 'Tractions', 'force', 'poids_corps', 'bodyweight', ['lats'], ['biceps', 'forearms']],
  ['lat-pulldown', 'Tirage vertical', 'force', 'machine', 'load', ['lats'], ['biceps']],
  ['seated-row', 'Tirage horizontal assis', 'force', 'machine', 'load', ['lats', 'traps'], ['biceps']],
  ['db-row', 'Rowing haltère unilatéral', 'force', 'halteres', 'load', ['lats'], ['biceps', 'traps']],
  ['barbell-row', 'Rowing barre', 'force', 'barre', 'load', ['lats', 'traps'], ['biceps', 'lower_back']],
  ['shrug', 'Haussements d\'épaules', 'force', 'halteres', 'load', ['traps'], ['forearms']],
  ['biceps-curl', 'Curl biceps', 'force', 'halteres', 'load', ['biceps'], ['forearms']],
  ['hammer-curl', 'Curl marteau', 'force', 'halteres', 'load', ['biceps', 'forearms'], []],
  ['triceps-pushdown', 'Extension triceps poulie', 'force', 'machine', 'load', ['triceps'], []],
  ['farmer-carry', 'Marche du fermier', 'force', 'kettlebell', 'distance', ['forearms', 'traps'], ['abs', 'obliques']],

  // Gainage et tronc
  ['plank', 'Gainage ventral (planche)', 'gainage', 'poids_corps', 'hold', ['abs'], ['shoulders']],
  ['side-plank', 'Gainage latéral', 'gainage', 'poids_corps', 'hold', ['obliques'], ['abductors']],
  ['dead-bug', 'Dead bug', 'gainage', 'poids_corps', 'bodyweight', ['abs'], []],
  ['bird-dog', 'Bird dog', 'gainage', 'poids_corps', 'bodyweight', ['lower_back', 'glutes'], ['abs']],
  ['pallof', 'Pallof press', 'gainage', 'elastique', 'bodyweight', ['obliques'], ['abs']],
  ['hanging-leg-raise', 'Relevé de jambes suspendu', 'gainage', 'poids_corps', 'bodyweight', ['abs'], ['forearms']],
  ['back-extension', 'Extension lombaire (banc à 45°)', 'force', 'machine', 'bodyweight', ['lower_back', 'glutes'], ['hamstrings']],
  ['russian-twist', 'Russian twist', 'gainage', 'disque', 'bodyweight', ['obliques'], ['abs']],

  // Mobilité
  ['hip-flexor-stretch', 'Étirement fléchisseurs de hanche', 'mobilite', 'poids_corps', 'hold', ['quads'], []],
  ['ankle-mobility', 'Mobilité de cheville genou au mur', 'mobilite', 'poids_corps', 'bodyweight', ['calves'], []],
]

export const BUILTIN_EXERCISES: Exercise[] = rows.map(
  ([id, name, category, equipment, measure, primary, secondary]) => ({
    id: 'b:' + id,
    name,
    category,
    equipment,
    measure,
    primary,
    secondary,
  }),
)
