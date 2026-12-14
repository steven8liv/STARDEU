import { useLayoutEffect, useRef, useState, type InputHTMLAttributes } from 'react'
import { parseDay, shortDay, dateError } from '../domain/dates'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'min' | 'max'> & {
  value: string
  min?: string
  max?: string
  onChange: (iso: string) => void
}
// Keep incomplete input local. A nonempty invalid date must block even an optional field.
export function DateField({ value, min, max, onChange, className = '', ...props }: Props) {
  const ref = useRef<HTMLInputElement>(null)
  const [text, set] = useState<string | null>(null)
  const raw = text ?? shortDay(value)
  const error =
    props.required && !raw.trim()
      ? '请填写日期'
      : text === null && value && value < '1927-01-01'
        ? ''
        : dateError(raw, min, max)
  useLayoutEffect(() => {
    ref.current?.setCustomValidity(error)
  }, [error])
  return (
    <input
      {...props}
      type="text"
      className={'calendarInput ' + className}
      ref={ref}
      autoComplete="off"
      placeholder="年/月/日"
      maxLength={16}
      value={raw}
      aria-invalid={!!error}
      title={error || '年/月/日，如 06/5/16'}
      onChange={(e) => {
        const v = e.currentTarget.value
        set(v)
        const iso = parseDay(v)
        if (iso !== null) onChange(iso)
      }}
      onBlur={() => {
        if (!error) set(null)
      }}
    />
  )
}
