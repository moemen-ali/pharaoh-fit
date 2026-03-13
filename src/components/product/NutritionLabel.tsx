import { cn } from '@/lib/utils'
import type { NutritionFacts } from '@/types'

interface NutritionLabelProps {
  nutrition: NutritionFacts
  locale?: 'en' | 'ar'
  className?: string
}

const labels = {
  en: {
    title:       'Nutrition Facts',
    serving:     'Serving Size',
    calories:    'Calories',
    dailyValue:  '% Daily Value*',
    totalFat:    'Total Fat',
    totalCarbs:  'Total Carbohydrate',
    sugar:       'Total Sugars',
    protein:     'Protein',
    fiber:       'Dietary Fiber',
    sodium:      'Sodium',
    ingredients: 'Ingredients',
    allergens:   'Allergens',
    certifications: 'Certifications',
  },
  ar: {
    title:       'القيمة الغذائية',
    serving:     'حجم الحصة',
    calories:    'السعرات الحرارية',
    dailyValue:  '% القيمة اليومية*',
    totalFat:    'إجمالي الدهون',
    totalCarbs:  'إجمالي الكربوهيدرات',
    sugar:       'السكريات الكلية',
    protein:     'البروتين',
    fiber:       'الألياف الغذائية',
    sodium:      'الصوديوم',
    ingredients: 'المكونات',
    allergens:   'مسببات الحساسية',
    certifications: 'الشهادات',
  },
}

export function NutritionLabel({ nutrition, locale = 'en', className }: NutritionLabelProps) {
  const t = labels[locale]

  return (
    <div className={cn(
      'border-2 border-text-primary p-4 font-body bg-surface-1 max-w-xs',
      className
    )}>
      <h3 className="text-[28px] font-extrabold font-display text-text-primary leading-none border-b-8 border-text-primary pb-1 mb-1">
        {t.title}
      </h3>

      {nutrition.servingSize && (
        <p className="text-[11px] text-text-secondary border-b border-border pb-1 mb-1">
          {t.serving}: {nutrition.servingSize}
        </p>
      )}

      <div className="border-b-4 border-text-primary pb-1 mb-1">
        <span className="text-[10px] text-text-secondary">{t.calories}</span>
        <span className="text-[38px] font-extrabold text-text-primary leading-none ms-2">{nutrition.calories}</span>
      </div>

      <p className="text-[9px] text-end text-text-secondary border-b border-border pb-1 mb-1">
        {t.dailyValue}
      </p>

      <NutritionRow label={t.totalFat}   value={`${nutrition.fat}g`}    />
      <NutritionRow label={t.protein}    value={`${nutrition.protein}g`} bold />
      <NutritionRow label={t.totalCarbs} value={`${nutrition.carbs}g`}  />
      {nutrition.fiber   !== undefined && <NutritionRow label={t.fiber}  value={`${nutrition.fiber}g`}  indent />}
      {nutrition.sugar   !== undefined && <NutritionRow label={t.sugar}  value={`${nutrition.sugar}g`}  indent />}
      {nutrition.sodium  !== undefined && <NutritionRow label={t.sodium} value={`${nutrition.sodium}mg`} />}

      {nutrition.allergens.length > 0 && (
        <p className="text-[10px] text-warning mt-2 border-t border-border pt-1">
          <strong>{t.allergens}:</strong> {nutrition.allergens.join(', ')}
        </p>
      )}

      {nutrition.certifications.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {nutrition.certifications.map((c) => (
            <span key={c} className="text-[9px] uppercase tracking-wide border border-gold/30 text-gold px-1.5 py-0.5 rounded-sm">
              {c}
            </span>
          ))}
        </div>
      )}

      {nutrition.ingredients && (
        <p className="text-[10px] text-text-muted mt-2 border-t border-border pt-1">
          <strong className="text-text-secondary">{t.ingredients}:</strong> {nutrition.ingredients}
        </p>
      )}
    </div>
  )
}

function NutritionRow({
  label, value, bold, indent,
}: { label: string; value: string; bold?: boolean; indent?: boolean }) {
  return (
    <div className={cn(
      'flex justify-between items-baseline py-0.5 border-b border-border/50 text-[11px]',
      indent && 'ps-4',
    )}>
      <span className={cn('text-text-secondary', bold && 'font-bold text-text-primary')}>{label}</span>
      <span className={cn('text-text-secondary font-mono', bold && 'font-bold text-text-primary')}>{value}</span>
    </div>
  )
}
