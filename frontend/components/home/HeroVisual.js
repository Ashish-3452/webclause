'use client';

import { motion } from 'framer-motion';
import Icon from './Icon';
import { LogoMark } from '../brand/Logo';

// Illustration of the WebClause client portal: what every client gets.
const STAGES = ['Agreement', 'Design', 'Development', 'Launch'];

const float = (delay) => ({
  initial: { opacity: 0, y: 24, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none" aria-label="Preview of the WebClause client portal" role="img">
      {/* glow */}
      <div className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-[#1d7bff]/25 via-[#4b4ff0]/20 to-[#7b2ff7]/25 blur-3xl" />

      {/* Main window */}
      <motion.div {...float(0.15)} className="relative rounded-2xl border border-gray-200/80 dark:border-white/10 bg-white/90 dark:bg-[#10121a]/90 backdrop-blur-xl shadow-2xl shadow-indigo-500/10 dark:shadow-black/60 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 dark:border-white/5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-3 flex-1 truncate rounded-md bg-gray-100 dark:bg-white/5 px-3 py-1 text-[11px] text-gray-500">webclause.com/dashboard</span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <LogoMark className="w-9 h-9 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-gray-500">Your project</p>
                <p className="font-semibold text-gray-900 dark:text-white truncate">Business Website + Online Store</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold px-2.5 py-1">On track</span>
          </div>

          {/* progress */}
          <div className="mt-6">
            <div className="flex justify-between text-[11px] text-gray-500 mb-2">
              <span>Progress</span>
              <span className="font-semibold text-gray-900 dark:text-white">72%</span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 dark:bg-white/5 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7]"
                initial={{ width: '8%' }}
                animate={{ width: '72%' }}
                transition={{ duration: 1.6, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {STAGES.map((s, i) => (
                <div key={s} className="text-center">
                  <span className={`mx-auto flex w-5 h-5 items-center justify-center rounded-full text-[10px] ${i < 2 ? 'bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-white' : i === 2 ? 'border-2 border-[#4b4ff0] bg-white dark:bg-transparent' : 'border-2 border-gray-200 dark:border-white/10'}`}>
                    {i < 2 && <Icon name="check" className="w-3 h-3" strokeWidth={3} />}
                  </span>
                  <p className={`mt-1.5 text-[10.5px] ${i <= 2 ? 'text-gray-700 dark:text-gray-300 font-medium' : 'text-gray-400'}`}>{s}</p>
                </div>
              ))}
            </div>
          </div>

          {/* latest update */}
          <div className="mt-6 rounded-xl border border-gray-100 dark:border-white/5 bg-gray-50/80 dark:bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Latest update</p>
            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">Product pages are ready for your review on the preview link.</p>
          </div>
        </div>
      </motion.div>

      {/* Floating: agreement signed */}
      <motion.div {...float(0.55)} className="absolute -left-3 sm:-left-12 -bottom-8 w-[210px] rounded-xl border border-gray-200/80 dark:border-white/10 bg-white dark:bg-[#141725] p-3.5 shadow-xl shadow-indigo-500/10 dark:shadow-black/50">
        <div className="flex items-center gap-2.5">
          <span className="flex w-8 h-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300"><Icon name="doc" className="w-4.5 h-4.5" /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 dark:text-white">Agreement signed</p>
            <p className="text-[11px] text-gray-500 truncate">E-signed online · secure</p>
          </div>
        </div>
      </motion.div>

      {/* Floating: payment */}
      <motion.div {...float(0.8)} className="absolute -right-2 sm:-right-8 -top-6 w-[200px] rounded-xl border border-gray-200/80 dark:border-white/10 bg-white dark:bg-[#141725] p-3.5 shadow-xl shadow-indigo-500/10 dark:shadow-black/50">
        <div className="flex items-center gap-2.5">
          <span className="flex w-8 h-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"><Icon name="card" className="w-4.5 h-4.5" /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 dark:text-white">Milestone paid</p>
            <p className="text-[11px] text-gray-500">via UPI · receipt sent</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
