'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import type { Locale } from '@/types'

type Goal = 'muscle' | 'loss' | 'maintenance'

interface MacroCalculatorProps {
  locale: Locale
}

const PROTEIN_MULTIPLIER: Record<Goal, number> = {
  muscle:      2.2,
  loss:        2.0,
  maintenance: 1.6,
}

const labels = {
  en: {
    title:       'Macro Calculator',
    weightLabel: 'Your weight (kg)',
    goals:       { muscle: 'Muscle Gain', loss: 'Weight Loss', maintenance: 'Maintenance' },
    calculate:   'Calculate',
    result:      (g: number) => `Daily protein target: ${g}g`,
    note:        'Based on body weight and common evidence-based guidelines.',
  },
  ar: {
    title:       'حاسبة الماكروز',
    weightLabel: 'وزنك (كجم)',
    goals:       { muscle: 'بناء العضلات', loss: 'إنقاص الوزن', maintenance: 'الحفاظ على الوزن' },
    calculate:   'احسب',
    result:      (g: number) => `هدف البروتين اليومي: ${g} جم`,
    note:        'بناءً على وزن الجسم والإرشادات العلمية الشائعة.',
  },
}

export function MacroCalculator({ locale }: MacroCalculatorProps) {
  const t = labels[locale]
  const [weight, setWeight] = useState('')
  const [goal, setGoal]     = useState<Goal>('muscle')
  const [result, setResult] = useState<number | null>(null)

  function calculate() {
    const kg = parseFloat(weight)
    if (!kg || kg <= 0) return
    setResult(Math.round(kg * PROTEIN_MULTIPLIER[goal]))
  }

  return (
    <div className="border border-gold/20 bg-surface-1 rounded-sm p-6 max-w-md">
      <h2 className="font-display text-text-primary text-[22px] mb-6">{t.title}</h2>

      {/* Weight input */}
      <div className="mb-4">
        <label className="text-[11px] uppercase tracking-widest text-text-secondary mb-2 block">
          {t.weightLabel}
        </label>
        <input
          type="number"
          min="30"
          max="300"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          className="w-full bg-surface-2 border border-border rounded-sm px-4 py-3 text-text-primary font-mono text-[14px] focus:outline-none focus:border-gold/50 transition-colors"
          placeholder="70"
        />
      </div>

      {/* Goal selector */}
      <div className="mb-6">
        <label className="text-[11px] uppercase tracking-widest text-text-secondary mb-2 block">
          Goal
        </label>
        <div className="flex gap-2 flex-wrap">
          {(['muscle', 'loss', 'maintenance'] as Goal[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGoal(g)}
              className={cn(
                'px-4 py-2 text-[11px] font-body font-semibold tracking-wide uppercase rounded-full border transition-all duration-200',
                goal === g
                  ? 'bg-gold text-bg border-gold'
                  : 'bg-transparent text-text-secondary border-border hover:border-gold/40',
              )}
            >
              {t.goals[g]}
            </button>
          ))}
        </div>
      </div>

      <Button onClick={calculate} disabled={!weight} className="w-full">
        {t.calculate}
      </Button>

      {result !== null && (
        <div className="mt-6 p-4 border border-gold/30 bg-gold/5 rounded-sm text-center">
          <p className="font-display text-gold text-[22px]">{t.result(result)}</p>
          <p className="text-[10px] text-text-muted mt-2">{t.note}</p>
        </div>
      )}
    </div>
  )
}
