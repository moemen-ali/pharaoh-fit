'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { Locale } from '@/types'

type ContactType = 'general' | 'b2b' | 'press' | 'other'

const schema = z.object({
  name:    z.string().min(2),
  email:   z.string().email(),
  phone:   z.string().optional(),
  type:    z.enum(['general', 'b2b', 'press', 'other']),
  company: z.string().optional(),
  message: z.string().min(10),
})

type FormValues = z.infer<typeof schema>

interface ContactFormProps {
  locale: Locale
}

const labels = {
  en: {
    name:    'Full Name',
    email:   'Email',
    phone:   'Phone (optional)',
    type:    'Type',
    company: 'Company (optional)',
    message: 'Message',
    submit:  'Send Message',
    success: 'Message sent! We\'ll be in touch soon.',
    error:   'Something went wrong. Please try again.',
    types: {
      general: 'General',
      b2b:     'B2B Partnership',
      press:   'Press',
      other:   'Other',
    },
  },
  ar: {
    name:    'الاسم الكامل',
    email:   'البريد الإلكتروني',
    phone:   'رقم الهاتف (اختياري)',
    type:    'نوع التواصل',
    company: 'الشركة (اختياري)',
    message: 'الرسالة',
    submit:  'إرسال الرسالة',
    success: 'تم الإرسال! سنتواصل معك قريباً.',
    error:   'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
    types: {
      general: 'عام',
      b2b:     'شراكة B2B',
      press:   'صحافة',
      other:   'أخرى',
    },
  },
}

export function ContactForm({ locale }: ContactFormProps) {
  const t       = labels[locale]
  const [done, setDone]     = useState(false)
  const [apiErr, setApiErr] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'general' },
  })

  const selectedType = watch('type')

  async function onSubmit(values: FormValues) {
    setApiErr('')
    const res = await fetch('/api/contact', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ ...values, locale }),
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
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label={t.name} error={errors.name?.message}>
          <input {...register('name')} className={inputCls(!!errors.name)} />
        </Field>
        <Field label={t.email} error={errors.email?.message}>
          <input {...register('email')} type="email" className={inputCls(!!errors.email)} />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label={t.phone}>
          <input {...register('phone')} type="tel" className={inputCls(false)} />
        </Field>
        <Field label={t.type}>
          <select {...register('type')} className={inputCls(false)}>
            {(['general', 'b2b', 'press', 'other'] as ContactType[]).map((v) => (
              <option key={v} value={v}>{t.types[v]}</option>
            ))}
          </select>
        </Field>
      </div>

      {(selectedType === 'b2b' || selectedType === 'press') && (
        <Field label={t.company}>
          <input {...register('company')} className={inputCls(false)} />
        </Field>
      )}

      <Field label={t.message} error={errors.message?.message}>
        <textarea {...register('message')} rows={5} className={cn(inputCls(!!errors.message), 'resize-none')} />
      </Field>

      {apiErr && <p className="text-error text-sm">{apiErr}</p>}

      <Button type="submit" size="lg" loading={isSubmitting}>{t.submit}</Button>
    </form>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] uppercase tracking-widest text-text-secondary font-body">{label}</label>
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
