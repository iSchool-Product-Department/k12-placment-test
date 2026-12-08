import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { PERSONA_STRANDS } from '../engine/engine'
import { T } from '../i18n'

/*
  Persona characters are short videos made with free AI tools (Hugging Face: Z-Image Turbo for the still,
  Wan 2.2 for the motion), with the background cleaned to pure white so they sit on a light screen.
  Files live in public/characters/<name>.mp4 and .jpg (the still for reduced motion and while loading).
  It plays once when it appears, then rests on its last frame with a gentle float. A tap plays it again.
  No blend mode on the video: with several playing at once (Content > Play all) the browser drew some blank or
  at the wrong size. Videos always sit on a white card, and their background is already pure white.
  Characters without a video yet (made on this Mac when the free video quota ran out) are the still,
  moved in code instead: a hop in with a landing squash, then breathing and a gentle sway from the feet.
*/
export function Character({ name, label, size = 300 }: { name: string; label: string; size?: number }) {
  const still = !!useReducedMotion()
  const video = useRef<HTMLVideoElement>(null)
  const src = `/characters/${name}`
  const [hop, setHop] = useState(0)
  if (!VIDEO.has(name)) return (
    <motion.div key={hop} initial={still ? false : { opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      style={{ width: size }} className="mx-auto cursor-pointer" onClick={() => setHop(h => h + 1)}>
      <motion.div style={{ transformOrigin: '50% 92%' }} animate={still ? undefined : { scaleY: [1, 0.93, 1.03, 1], scaleX: [1, 1.04, 0.98, 1] }} transition={{ delay: 0.25, duration: 0.5 }}>
        <motion.img src={`${src}.jpg`} alt={label} width={size} draggable={false} className="block w-full select-none mix-blend-multiply"
          style={{ transformOrigin: '50% 92%' }}
          animate={still ? undefined : { scaleY: [1, 1.015, 1], rotate: [0, 1, 0, -1, 0] }}
          transition={{ scaleY: { delay: 1, duration: 3.2, repeat: Infinity, ease: 'easeInOut' }, rotate: { delay: 1, duration: 6, repeat: Infinity, ease: 'easeInOut' } }} />
      </motion.div>
    </motion.div>
  )
  return (
    <motion.div initial={still ? false : { opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      style={{ width: size }} className="mx-auto">
      <motion.div animate={still ? undefined : { y: [0, -5, 0] }} transition={{ delay: 4, duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
        {still
          ? <img src={`${src}.jpg`} alt={label} width={size} className="block w-full mix-blend-multiply" />
          : <video ref={video} src={`${src}.mp4`} poster={`${src}.jpg`} autoPlay muted playsInline aria-label={label}
              onClick={() => { const v = video.current; if (v) { v.currentTime = 0; v.play() } }}
              className="block w-full cursor-pointer" />}
      </motion.div>
    </motion.div>
  )
}

/** The seven personas (PRD 10), with the English copy the student sees. Files are public/characters/<key>-girl and <key>-boy. */
export const PERSONAS = Object.keys(PERSONA_STRANDS).map(key => ({ key, label: T.en.persona[key][0][0], line: T.en.persona[key][1][0] }))
// shortcut: hand-kept lists, remove once all 14 exist as videos. MADE has a picture, VIDEO also has a video.
export const VIDEO = new Set(['game-maker-girl', 'game-maker-boy', 'builder-girl', 'builder-boy', 'puzzle-solver-girl', 'puzzle-solver-boy', 'app-designer-girl', 'app-designer-boy', 'code-wizard-girl', 'code-wizard-boy', 'ai-trainer-girl', 'ai-trainer-boy'])
// Teen look (Grades 7 to 12) is <key>-<girl|boy>-teen.
export const MADE = new Set([
  ...VIDEO,
  ...['puzzle-solver', 'app-designer', 'code-wizard', 'ai-trainer', 'cyber-guardian'].flatMap(k => [`${k}-girl`, `${k}-boy`]),
  ...PERSONAS.flatMap(p => [`${p.key}-girl-teen`, `${p.key}-boy-teen`]),
])
