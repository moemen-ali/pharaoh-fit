'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { Locale } from '@/types'

const schema = z.object({
  name:     z.string().min(2),
  phone:    z.string().min(8),
  city:     z.string().min(2),
  notes:    z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface LineItem {
  productId: string
  name:      string
  qty:       number
}

interface OrderFormProps {
  items:  LineItem[]
  locale: Locale
}

const labels = {
  en: {
    name:    'Full Name',
    phone:   'Phone (WhatsApp)',
    city:    'City',
    notes:   'Notes (optional)',
    submit:  'Place Order',
    success: 'Order submitted! We\'ll confirm via WhatsApp.',
    error:   'Something went wrong. Please try again.',
    empty:   'Please add at least one product.',
  },
  ar: {
    name:    'الاسم الكامل',
    phone:   'رقم الهاتف (واتساب)',
    city:    'المدينة',
    notes:   'ملاحظات (اختياري)',
    submit:  'تأكيد الطلب',
    success: 'تم إرسال طلبك! سنتواصل معك عبر واتساب.',
    error:   'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
    empty:   'يرجى إضافة منتج واحد على الأقل.',
  },
}

export function OrderForm({ items, locale }: OrderFormProps) {
  const t       = labels[locale]
  const [done, setDone]     = useState(false)
  const [apiErr, setApiErr] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    if (items.length === 0) { setApiErr(t.empty); return }
    setApiErr('')
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, products: items, locale }),
    })
    if (res.ok) { setDone(true) } else { setApiErr(t.error) }
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
        <div className="text-5xl">𓂀</div>
        <h2 className="font-display text-text-primary text-2xl">{t.success}</h2>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <Field label={t.name} error={errors.name?.message}>
        <input {...register('name')} className={inputCls(!!errors.name)} />
      </Field>

      <Field label={t.phone} error={errors.phone?.message}>
        <input {...register('phone')} type="tel" className={inputCls(!!errors.phone)} />
      </Field>

      <Field label={t.city} error={errors.city?.message}>
        <input {...register('city')} className={inputCls(!!errors.city)} />
      </Field>

      <Field label={t.notes}>
        <textarea {...register('notes')} rows={3} className={cn(inputCls(false), 'resize-none')} />
      </Field>

      {apiErr && <p className="text-error text-sm">{apiErr}</p>}

      <Button type="submit" size="lg" loading={isSubmitting}>{t.submit}</Button>
    </form>
  )
}

function Field({
  label, error, children,
}: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] uppercase tracking-widest text-text-secondary font-body">
        {label}
      </label>
      {children}
      {error && <span className="text-error text-[11px]">{error}</span>}
    </div>
  )
}

function inputCls(hasError: boolean) {
  return cn(
    'bg-surface-2 border rounded-sm px-4 py-3 text-text-primary text-[14px] font-body',
    'focus:outline-none focus:border-gold/50 transition-colors placeholder:text-text-muted',
    hasError ? 'border-error' : 'border-border',
  )
}
