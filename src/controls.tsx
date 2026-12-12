'use client'

import { useEffect, useId, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
  loading?: boolean
  loadingLabel?: string
  leading?: ReactNode
  trailing?: ReactNode
}

export function Button({
  variant = 'primary', loading, loadingLabel = '处理中', leading, trailing,
  className = '', type = 'button', children, onClick, ...props
}: ButtonProps) {
  return <button {...props} className={`at-button ${className}`} data-variant={variant}
    type={type} aria-busy={loading || undefined}
    aria-disabled={loading || props['aria-disabled']}
    onClick={event => {
      if (loading || props['aria-disabled'] === true || props['aria-disabled'] === 'true') {
        event.preventDefault()
        return
      }
      onClick?.(event)
    }}>
    <span className="at-button-label">{leading}{children}{trailing}</span>
    {loading && <span className="at-progress" role="status" aria-label={loadingLabel} />}
  </button>
}

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  label: ReactNode
  hint?: ReactNode
  error?: ReactNode
}

export function TextField({ label, hint, error, id, className = '', ...input }: TextFieldProps) {
  const generated = useId()
  const field = id ?? generated
  const note = error || hint
  const describedBy = [input['aria-describedby'], note && field + '-note'].filter(Boolean).join(' ')
  return <div className={`at-field ${className}`}>
    <label htmlFor={field}>{label}</label>
    <input {...input} id={field} aria-invalid={error ? true : input['aria-invalid']}
      aria-describedby={describedBy || undefined} />
    {note && <span id={field + '-note'} className="at-note" role={error ? 'alert' : undefined}>{note}</span>}
  </div>
}

export type SearchFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value' | 'type' | 'defaultValue'> & {
  label: string
  value: string
  onValueChange: (value: string) => void
  shortcut?: boolean
  clearLabel?: string
  leading?: ReactNode
}

export function SearchField({
  label, value, onValueChange, shortcut = false, leading, clearLabel = '清除',
  className = '', onKeyDown, ...input
}: SearchFieldProps) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!shortcut) return
    function focus(event: KeyboardEvent) {
      const target = event.target
      if (event.defaultPrevented || event.key !== '/' || event.isComposing || event.keyCode === 229 ||
          event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
          (target instanceof HTMLElement && (target.isContentEditable ||
            target.closest('input:not([type="radio"],[type="checkbox"],[type="button"]),textarea,select,[role="textbox"]')))) return
      const el = ref.current
      if (!el || el.disabled || !el.getClientRects().length ||
          (document.querySelector('dialog[open]') && !el.closest('dialog[open]'))) return
      event.preventDefault()
      el.focus()
    }
    document.addEventListener('keydown', focus)
    return () => document.removeEventListener('keydown', focus)
  }, [shortcut])
  function clear() {
    onValueChange('')
    ref.current?.focus()
  }
  const editable = !input.readOnly && !input.disabled
  return <div className={`at-search ${className}`}>
    {leading}
    <input {...input} type="search" ref={ref} value={value} aria-label={label}
      aria-keyshortcuts={shortcut ? '/' : undefined}
      onChange={event => onValueChange(event.currentTarget.value)}
      onKeyDown={event => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== 'Escape' || !value || !editable) return
        if (event.nativeEvent.isComposing || event.keyCode === 229) return
        event.preventDefault()
        event.stopPropagation()
        clear()
      }} />
    {value && editable ? <button type="button" onClick={clear}>{clearLabel}</button>
      : shortcut && !input.disabled && <kbd aria-hidden="true">/</kbd>}
  </div>
}

export interface FilterOption {
  value: string
  label: ReactNode
  count?: number
  disabled?: boolean
}
export type FilterBarProps = {
  label: string
  options: readonly FilterOption[]
} & (
  { multiple?: false; value: string; onValueChange: (value: string) => void } |
  { multiple: true; value: readonly string[]; onValueChange: (value: string[]) => void }
)

export function FilterBar(props: FilterBarProps) {
  const name = useId()
  return <div className="at-filters" role={props.multiple ? 'group' : 'radiogroup'} aria-label={props.label}>
    {props.options.map(({ value, label, count, disabled }) => {
      const checked = props.multiple ? props.value.includes(value) : props.value === value
      return <label key={value}>
        <input type={props.multiple ? 'checkbox' : 'radio'} name={name} checked={checked}
          value={value} disabled={disabled} onChange={() => {
            if (props.multiple) props.onValueChange(checked
              ? props.value.filter(v => v !== value) : [...props.value, value])
            else props.onValueChange(value)
          }} />
        <span>{label}{count != null && <small>{count}</small>}</span>
      </label>
    })}
  </div>
}

export type CopyButtonProps = Omit<ButtonProps, 'onClick'> & {
  value: string
  successLabel?: string
  errorLabel?: string
}

export function CopyButton({
  value, children = '复制', successLabel = '已复制', errorLabel = '复制失败，请手动选择', ...props
}: CopyButtonProps) {
  const [result, setResult] = useState('')
  const version = useRef(0)
  useEffect(() => {
    setResult('')
    return () => { version.current += 1 }
  }, [value])
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(''), 2400)
    return () => clearTimeout(timer)
  }, [result])
  return <Button variant="quiet" {...props} onClick={async () => {
    const attempt = ++version.current
    try {
      await navigator.clipboard.writeText(value)
      if (attempt === version.current) setResult(successLabel)
    } catch {
      if (attempt === version.current) setResult(errorLabel)
    }
  }}><span aria-live="polite">{result || children}</span></Button>
}
