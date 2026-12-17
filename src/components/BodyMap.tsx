import { useState, type ReactElement } from 'react'
import { MUSCLE_LABEL, type MuscleId } from '../data/muscles'
import { fmtNum } from '../lib/format'

/*
 * Silhouette face et dos. Chaque zone musculaire est dessinée pour la moitié
 * gauche (x < 100) puis recopiée en miroir sur la moitié droite.
 */

type Shape =
  | { e: [number, number, number, number, number?] } // cx, cy, rx, ry, rotation
  | { d: string }

const FRONT: Partial<Record<MuscleId, Shape[]>> = {
  shoulders: [{ e: [63, 80, 12, 14, -20] }],
  chest: [{ d: 'M99 72 L76 74 Q68 84 70 100 Q80 112 99 108 Z' }],
  biceps: [{ e: [54, 118, 8, 20, 8] }],
  forearms: [{ e: [45, 165, 7, 24, 10] }],
  abs: [{ d: 'M98 112 L87 114 Q85 150 88 190 L98 194 Z' }],
  obliques: [{ d: 'M85 114 L74 108 Q70 146 77 186 L86 190 Q83 150 85 114 Z' }],
  abductors: [{ e: [70, 206, 6, 14, 10] }],
  adductors: [{ d: 'M97 212 L90 214 Q84 246 92 284 L98 282 Z' }],
  quads: [{ d: 'M88 212 L76 214 Q64 248 70 300 Q78 316 88 304 Q92 264 88 212 Z' }],
  calves: [{ e: [75, 356, 7, 28, 4] }, { e: [87, 356, 4, 22, 0] }],
}

const BACK: Partial<Record<MuscleId, Shape[]>> = {
  traps: [{ d: 'M99 54 L90 58 Q80 66 70 72 Q86 80 92 108 L99 118 Z' }],
  shoulders: [{ e: [63, 80, 12, 14, 20] }],
  lats: [{ d: 'M90 104 Q80 84 72 92 Q66 116 80 160 L92 152 Z' }],
  triceps: [{ e: [54, 118, 8, 20, 8] }],
  forearms: [{ e: [45, 165, 7, 24, 10] }],
  lower_back: [{ d: 'M98 128 L92 122 Q86 150 84 182 L98 186 Z' }],
  glutes: [{ d: 'M98 190 L80 186 Q68 198 70 222 Q84 238 98 230 Z' }],
  abductors: [{ e: [69, 196, 5, 12, 0] }],
  hamstrings: [{ d: 'M90 236 L76 230 Q66 260 72 302 Q80 312 88 302 Q94 270 90 236 Z' }],
  adductors: [{ d: 'M98 236 L92 238 Q92 262 96 284 L98 284 Z' }],
  calves: [{ d: 'M86 320 L74 322 Q64 352 74 384 L80 386 L86 372 Q92 346 86 320 Z' }],
}

const OUTLINE =
  'M100 48 L92 48 L91 58 Q74 62 60 68 Q48 74 46 92 L42 132 L36 182 L32 206 Q36 214 42 208 L50 178 L58 140 L64 112 ' +
  'L68 150 Q64 176 64 200 L64 234 Q60 276 66 312 L66 326 Q60 360 68 396 L62 412 Q70 420 82 414 L84 398 ' +
  'Q90 360 88 326 L90 312 Q96 270 97 236 L100 234 Z'

const SCALE = ['#4a3424', '#7a4524', '#b4521f', '#e0661c', '#ff8a2a', '#ffc04d']
const EMPTY = '#363c49'

function colorFor(v: number | undefined, max: number): string {
  if (!v) return EMPTY
  const r = Math.min(v / max, 1)
  const i = Math.max(1, Math.ceil(r * (SCALE.length - 1)))
  return SCALE[i]
}

function draw(shape: Shape, key: string, fill: string, extra: object) {
  if ('e' in shape) {
    const [cx, cy, rx, ry, rot = 0] = shape.e
    return <ellipse key={key} cx={cx} cy={cy} rx={rx} ry={ry} transform={`rotate(${rot} ${cx} ${cy})`} fill={fill} {...extra} />
  }
  return <path key={key} d={shape.d} fill={fill} {...extra} />
}

function View({
  shapes,
  values,
  max,
  label,
  selected,
  onSelect,
}: {
  shapes: Partial<Record<MuscleId, Shape[]>>
  values: Partial<Record<MuscleId, number>>
  max: number
  label: string
  selected: MuscleId | null
  onSelect: (m: MuscleId) => void
}) {
  const parts: ReactElement[] = []
  for (const [m, list] of Object.entries(shapes) as [MuscleId, Shape[]][]) {
    const fill = colorFor(values[m], max)
    const extra = {
      stroke: selected === m ? '#ffffff' : '#1b1f27',
      strokeWidth: selected === m ? 1.6 : 0.8,
      onClick: () => onSelect(m),
      style: { cursor: 'pointer' },
    }
    list.forEach((s, i) => {
      parts.push(draw(s, `${m}-l${i}`, fill, extra))
      parts.push(
        <g key={`${m}-r${i}`} transform="translate(200 0) scale(-1 1)">
          {draw(s, 'x', fill, extra)}
        </g>,
      )
    })
  }
  return (
    <figure className="bodyview">
      <svg viewBox="20 0 160 425" role="img" aria-label={`Silhouette ${label}`}>
        <circle cx="100" cy="28" r="19" fill="#2a2f3a" />
        <path d={OUTLINE} fill="#2a2f3a" />
        <path d={OUTLINE} fill="#2a2f3a" transform="translate(200 0) scale(-1 1)" />
        {parts}
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

export default function BodyMap({
  values,
  max,
}: {
  values: Partial<Record<MuscleId, number>>
  /** Nombre de séries correspondant à la couleur la plus intense. */
  max: number
}) {
  const [selected, setSelected] = useState<MuscleId | null>(null)
  const sorted = (Object.entries(values) as [MuscleId, number][])
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])

  return (
    <div className="bodymap">
      <div className="bodyviews">
        <View shapes={FRONT} values={values} max={max} label="Face" selected={selected} onSelect={setSelected} />
        <View shapes={BACK} values={values} max={max} label="Dos" selected={selected} onSelect={setSelected} />
      </div>
      <div className="legend">
        <span>0</span>
        {SCALE.slice(1).map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
        <span>{max}+ séries</span>
      </div>
      {selected && (
        <p className="muscle-pick">
          {MUSCLE_LABEL[selected]} : {fmtNum(values[selected] ?? 0)} série(s)
        </p>
      )}
      {sorted.length > 0 ? (
        <ul className="muscle-list">
          {sorted.map(([m, v]) => (
            <li key={m} className={selected === m ? 'sel' : ''} onClick={() => setSelected(m)}>
              <i style={{ background: colorFor(v, max) }} />
              <span>{MUSCLE_LABEL[m]}</span>
              <b>{fmtNum(v)}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Aucun muscle travaillé sur cette période.</p>
      )}
      <p className="hint">Muscle principal : 1 par série. Muscle secondaire : 0,5 par série.</p>
    </div>
  )
}
