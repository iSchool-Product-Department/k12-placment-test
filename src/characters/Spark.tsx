import { motion, useReducedMotion } from 'motion/react'

/* The Spark Family (iSchool's own characters), one cut-out picture each from the Spark Family video
  (public/characters/spark/<name>.webp), brought to life in code: a hop in, breathing, a gentle sway, blinks,
  and a prop for the persona. Positions are in each picture's own pixels (all pictures are 446 tall). */
type Box = [x: number, y: number, w: number, h: number]
type Def = { file: string; label: string; w: number; eyes: Box[]; skin: string; neck?: [x: number, y: number] }
const H = 446

// key: <persona>-<girl|boy>. Cyber Guardian has no one yet: the family has 6 girls and 6 boys for 7 personas.
export const SPARK: Record<string, Def> = {
  'builder-girl': { file: 'lulu', label: 'Lulu', w: 208, eyes: [[90, 83, 33, 30], [143, 75, 27, 28]], skin: '#F2966D', neck: [132, 150] },
  'builder-boy': { file: 'ziad', label: 'Ziad', w: 224, eyes: [[108, 71, 29, 33], [162, 80, 18, 26]], skin: '#ECB98C' },
  'puzzle-solver-girl': { file: 'maryam', label: 'Maryam', w: 195, eyes: [[88, 54, 28, 26], [134, 61, 22, 25]], skin: '#F39663' },
  'puzzle-solver-boy': { file: 'rayan', label: 'Rayan', w: 192, eyes: [[61, 87, 28, 24], [103, 72, 23, 26]], skin: '#EFAF82', neck: [106, 144] },
  'code-wizard-girl': { file: 'rahaf', label: 'Rahaf', w: 197, eyes: [[102, 60, 27, 26], [148, 71, 19, 21]], skin: '#F09C6A' },
  'code-wizard-boy': { file: 'karim', label: 'Karim', w: 243, eyes: [[123, 64, 23, 23], [163, 80, 17, 21]], skin: '#EEBA86' },
  'app-designer-girl': { file: 'layan', label: 'Layan', w: 224, eyes: [[97, 55, 30, 29], [148, 66, 19, 24]], skin: '#EF9B75' },
  'app-designer-boy': { file: 'omar', label: 'Omar', w: 194, eyes: [[97, 62, 28, 28], [142, 77, 20, 21]], skin: '#F09964' },
  'game-maker-girl': { file: 'nagham', label: 'Nagham', w: 208, eyes: [[89, 96, 28, 28], [130, 107, 24, 28]], skin: '#E4784D' },
  'game-maker-boy': { file: 'adham', label: 'Adham', w: 247, eyes: [[123, 65, 28, 21], [169, 74, 22, 18]], skin: '#EB824C' },
  'ai-trainer-girl': { file: 'talia', label: 'Talia', w: 290, eyes: [[129, 66, 30, 27], [180, 75, 23, 21]], skin: '#F19A6D' },
  'ai-trainer-boy': { file: 'yamen', label: 'Yamen', w: 214, eyes: [[91, 81, 30, 27], [142, 69, 21, 25]], skin: '#F1986B' },
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`
const ease = 'easeInOut' as const

export function Spark({ who, size = 240 }: { who: string; size?: number }) {
  const d = SPARK[who]
  const still = !!useReducedMotion()
  const height = size * 1.2
  const width = (height * d.w) / H
  const src = `/characters/spark/${d.file}.webp`
  const Prop = PROPS[who.replace(/-(girl|boy)$/, '')]
  const seam = d.neck ? (d.neck[1] / H) * 100 : 0
  const eyes = d.eyes.map(([x, y, w, h], i) => (
    <motion.span key={i} className="absolute block"
      style={{ left: pct(x, d.w), top: pct(y, H), width: pct(w, d.w), height: pct(h, H), background: d.skin,
        borderRadius: '50% 50% 45% 45%', borderBottom: '2px solid #3B1E12', transformOrigin: '50% 0%', scaleY: 0 }}
      animate={still ? undefined : { scaleY: [0, 0, 1, 0, 0, 1, 0] }}
      transition={{ delay: 1.6, duration: 7, times: [0, 0.4, 0.42, 0.44, 0.93, 0.95, 0.97], repeat: Infinity }} />
  ))
  return (
    <div style={{ width: size, height: size * 1.3 }} className="mx-auto flex items-end justify-center pb-2">
      <motion.div
        initial={still ? false : { y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        style={{ width, height, marginRight: 56 }} className="relative shrink-0"
        role="img" aria-label={d.label}
      >
        {Prop && <Prop still={still} />}
        {/* landing squash, then breathing and a gentle sway, all from the feet */}
        <motion.div className="absolute inset-0" style={{ transformOrigin: '50% 100%' }}
          animate={still ? undefined : { scaleY: [1, 0.93, 1.03, 1], scaleX: [1, 1.04, 0.98, 1] }}
          transition={{ delay: 0.25, duration: 0.5 }}>
          <motion.div className="absolute inset-0" style={{ transformOrigin: '50% 100%' }}
            animate={still ? undefined : { scaleY: [1, 1.014, 1], rotate: d.neck ? 0 : [0, 0.9, 0, -0.9, 0] }}
            transition={{ scaleY: { delay: 1, duration: 3.2, repeat: Infinity, ease }, rotate: { delay: 1, duration: 6, repeat: Infinity, ease } }}>
            {d.neck ? <>
              <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" style={{ clipPath: `inset(${seam}% 0 0 0)` }} />
              {/* the head turns on the neck: only for pictures where nothing but the neck crosses that line */}
              <motion.div className="absolute inset-0" style={{ clipPath: `inset(0 0 ${100 - seam}% 0)`, transformOrigin: `${pct(d.neck[0], d.w)} ${seam}%` }}
                animate={still ? undefined : { rotate: [0, -2.5, 0, 1.8, 0] }} transition={{ delay: 0.9, duration: 6, repeat: Infinity, ease }}>
                <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
                {eyes}
              </motion.div>
            </> : <>
              <img src={src} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none" />
              {eyes}
            </>}
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}

/* ---- persona props, drawn in brand colors. Each settles into its end state when motion is reduced. */
type P = { still: boolean }
const pop = (still: boolean, delay: number) =>
  still ? {} : { initial: { scale: 0, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { delay, type: 'spring' as const, stiffness: 400, damping: 15 } }
const loop = (still: boolean, t: object) => (still ? { duration: 0 } : { repeat: Infinity, ease, ...t })
const card = 'absolute left-[calc(100%-24px)] top-[2%]'

/* Builder: three steps stack up in order */
function Blocks({ still }: P) {
  const colors = ['bg-blue', 'bg-orange', 'bg-gold text-deep']
  return (
    <div className="absolute bottom-0 left-full ml-1 flex flex-col-reverse items-center">
      {colors.map((c, i) => (
        <motion.div key={i} className={`grid h-9 w-9 place-items-center rounded-xl font-head text-lg font-bold text-white ${c}`}
          initial={still ? false : { y: -160, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 + i * 0.35, type: 'spring', stiffness: 380, damping: 16 }}>
          {i + 1}
        </motion.div>
      ))}
    </div>
  )
}

/* Puzzle Solver: a thought bubble pops up and the idea lights */
function Idea({ still }: P) {
  return (
    <div className="absolute left-[calc(100%-44px)] top-[-4%] h-24 w-28">
      <motion.span {...pop(still, 0.8)} className="absolute bottom-0 left-0 h-2.5 w-2.5 rounded-full border border-line bg-white" />
      <motion.span {...pop(still, 1)} className="absolute bottom-4 left-3 h-4 w-4 rounded-full border border-line bg-white" />
      <motion.div {...pop(still, 1.2)} className="absolute right-0 top-0 grid h-[72px] w-[84px] place-items-center rounded-[40px] border border-line bg-white">
        <svg viewBox="0 0 24 24" className="h-11 w-11">
          <motion.circle cx="12" cy="9.5" r="9" fill="#FFD700"
            initial={still ? false : { opacity: 0 }} animate={still ? { opacity: 0.25 } : { opacity: [0, 0.35, 0.15, 0.35] }}
            transition={{ delay: 1.6, duration: 2.4, repeat: still ? 0 : Infinity, repeatType: 'reverse' }} />
          <motion.path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"
            stroke="#043FAD" strokeWidth="1.4" initial={still ? false : { fill: '#FFFFFF' }} animate={{ fill: '#FFD700' }} transition={{ delay: 1.6, duration: 0.3 }} />
          <path d="M9.6 19.2h4.8M10.4 21.2h3.2" stroke="#043FAD" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </motion.div>
    </div>
  )
}

/* Code Wizard: a code window types itself, line by line */
function Code({ still }: P) {
  const lines: [string, string][] = [['bg-gold', '70%'], ['bg-bright', '50%'], ['bg-white', '85%'], ['bg-orange', '40%']]
  return (
    <motion.div {...pop(still, 0.8)} className={`${card} w-[92px] rounded-xl bg-deep p-2`}>
      <div className="mb-1.5 flex gap-1">{[0, 1, 2].map(i => <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/50" />)}</div>
      <div className="flex flex-col gap-1.5">
        {lines.map(([c, w], i) => (
          <motion.span key={i} className={`block h-1.5 rounded-full ${c}`} style={{ width: w, transformOrigin: '0% 50%' }}
            initial={still ? false : { scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.2 + i * 0.35, duration: 0.3 }} />
        ))}
      </div>
      <motion.span className="mt-1.5 block h-2.5 w-1 rounded-sm bg-white" animate={still ? undefined : { opacity: [1, 0, 1] }} transition={loop(still, { delay: 2.6, duration: 1 })} />
    </motion.div>
  )
}

/* App Designer: app buttons pop onto a phone, then one gets tapped */
function Phone({ still }: P) {
  const apps = ['bg-blue', 'bg-orange', 'bg-gold', 'bg-bright']
  return (
    <motion.div {...pop(still, 0.8)} className={`${card} h-[104px] w-[64px] rounded-[14px] border-[3px] border-deep bg-white p-2`}>
      <div className="grid grid-cols-2 gap-1.5">
        {apps.map((c, i) => (
          <motion.span key={i} {...pop(still, 1.1 + i * 0.2)} className="relative block aspect-square">
            <motion.span className={`absolute inset-0 rounded-md ${c}`}
              animate={i === 1 && !still ? { scale: [1, 1, 0.82, 1] } : undefined} transition={{ delay: 2.2, duration: 2.6, times: [0, 0.5, 0.58, 0.66], repeat: Infinity }} />
            {i === 1 && !still &&
              <motion.span className="absolute inset-[-6px] rounded-full border-2 border-deep" initial={{ opacity: 0 }}
                animate={{ scale: [0.4, 0.4, 1.3], opacity: [0, 0.9, 0] }} transition={{ delay: 2.2, duration: 2.6, times: [0, 0.5, 0.8], repeat: Infinity }} />}
          </motion.span>
        ))}
      </div>
      <span className="mx-auto mt-2 block h-1 w-5 rounded-full bg-line" />
    </motion.div>
  )
}

/* Game Maker: a tiny game plays: the hero hops each block (hop timed to clear the 10 px block) */
function Game({ still }: P) {
  const t = { delay: 1.2, duration: 1.6, repeat: still ? 0 : Infinity, ease: 'linear' as const }
  return (
    <motion.div {...pop(still, 0.8)} className={`${card} h-[66px] w-[96px] overflow-hidden rounded-xl bg-deep`}>
      <span className="absolute bottom-2 left-0 right-0 h-1 bg-bright" />
      <motion.span className="absolute bottom-3 left-5 h-3.5 w-3.5 rounded-[4px] bg-gold"
        animate={still ? undefined : { y: [0, 0, -26, 0, 0] }} transition={{ ...t, ease, times: [0, 0.4, 0.65, 0.9, 1] }} />
      <motion.span className="absolute bottom-3 left-0 h-2.5 w-2.5 rounded-[3px] bg-orange"
        initial={{ x: still ? 60 : 100 }} animate={still ? undefined : { x: [100, -16] }} transition={t} />
    </motion.div>
  )
}

/* AI Trainer: a small robot learns: it bobs, blinks, and its light comes on */
function Robot({ still }: P) {
  return (
    <motion.svg {...pop(still, 0.8)} viewBox="0 0 48 64" className="absolute bottom-0 left-full ml-0.5 h-16 w-12">
      <motion.g animate={still ? undefined : { y: [0, -2, 0] }} transition={loop(still, { delay: 1.4, duration: 1.6 })}>
        <line x1="24" y1="4" x2="24" y2="12" stroke="#043FAD" strokeWidth="2" />
        <motion.circle cx="24" cy="4" r="3.5" initial={still ? false : { fill: '#DCEAF3' }}
          animate={still ? { fill: '#FFD700' } : { fill: ['#DCEAF3', '#FFD700', '#FFD700', '#DCEAF3'] }} transition={loop(still, { delay: 1.6, duration: 2.4 })} />
        <rect x="6" y="12" width="36" height="26" rx="9" fill="#056FEC" />
        <motion.g style={{ transformOrigin: '24px 25px' }} animate={still ? undefined : { scaleY: [1, 1, 0.1, 1] }}
          transition={{ delay: 2, duration: 3, times: [0, 0.9, 0.95, 1], repeat: Infinity }}>
          <circle cx="17" cy="25" r="4" fill="#FFFFFF" /><circle cx="31" cy="25" r="4" fill="#FFFFFF" />
        </motion.g>
      </motion.g>
      <rect x="12" y="42" width="24" height="20" rx="6" fill="#043FAD" />
      <circle cx="24" cy="52" r="3" fill="#FF7F1C" />
    </motion.svg>
  )
}

const PROPS: Record<string, (p: P) => React.JSX.Element> = {
  builder: Blocks, 'puzzle-solver': Idea, 'code-wizard': Code, 'app-designer': Phone, 'game-maker': Game, 'ai-trainer': Robot,
}
