import { lazy, Suspense } from 'react'
import { motion } from 'framer-motion'
import Stage from './Stage'
import { COLLECTION } from '../data/content'

const HeroScene = lazy(() => import('./HeroScene'))

export default function Hero({ play, onReady }) {
  const coffeeHref = COLLECTION.products?.length ? '#collection' : '#origins'
  const rise = (d) => ({ initial: { opacity: 0, y: 34 }, animate: play ? { opacity: 1, y: 0 } : {}, transition: { duration: 1.1, delay: d, ease: [0.2, 0.7, 0.2, 1] } })
  return (
    <section id="home" className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={play ? { opacity: 1 } : {}} transition={{ duration: 1.4 }}
        style={{ background: 'radial-gradient(90% 80% at 72% 48%, #4a2512 0%, #23130b 45%, #100906 100%)' }} />
      <Stage eager onReady={onReady} className="absolute inset-0" camera={{ position: [0, 0.35, 9], fov: 35 }} label="A ceramic cup of coffee with a rosetta, wrapped in a splash of coffee and floating beans.">
        <Suspense fallback={null}><HeroScene play={play} /></Suspense>
      </Stage>
      <div className="wrap pointer-events-none relative flex h-full flex-col justify-start pt-[88px] lg:justify-center lg:pt-10">
        <div className="max-w-[44rem]">
          <motion.h1 {...rise(2.5)} className="max-w-[13ch] text-[clamp(2.7rem,6.8vw,6.6rem)] leading-[0.92]">A slow ritual, poured with intent.</motion.h1>
          <motion.p {...rise(2.75)} className="lede mt-4 max-w-[27rem] max-lg:!text-sm max-lg:!leading-relaxed lg:mt-7">Follow one cup from green seed to latte art. We roast in small batches, grind to order and pour every drink by hand.</motion.p>
          <motion.div {...rise(3)} className="pointer-events-auto mt-5 flex flex-wrap gap-2 max-sm:[&_.btn]:min-h-11 max-sm:[&_.btn]:px-4 max-sm:[&_.btn]:text-[0.66rem] lg:mt-9 lg:gap-3">
            <a href="#process" className="btn btn-solid">Explore the process</a>
            <a href={coffeeHref} className="btn btn-line">Discover our coffee</a>
          </motion.div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-espresso to-transparent" />
    </section>
  )
}
