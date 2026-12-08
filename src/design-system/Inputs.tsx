import { Check } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { formatNumber, parseNumberBR } from '@/lib/format';
import { GuidedField, type GuidedFieldProps } from './Field';

type Base = Omit<GuidedFieldProps, 'value' | 'onChange' | 'defaultValue' | 'error'>;

/**
 * Campo numérico no padrão brasileiro ("4,50"). Guarda o texto digitado
 * enquanto a pessoa escreve e só converte em número válido; mostra o erro
 * em linguagem simples.
 */
export function NumberField({
  value,
  onChange,
  min = 0,
  required = false,
  integer = false,
  error: externalError,
  ...props
}: Base & {
  value: number | null;
  onChange: (v: number | null) => void;
  min?: number;
  required?: boolean;
  integer?: boolean;
  error?: string | null;
}) {
  const [text, setText] = useState(value == null ? '' : formatNumber(value, 4));
  const [touched, setTouched] = useState(false);

  // Atualiza o texto quando o valor muda por fora (ex.: carregar o exemplo)
  useEffect(() => {
    const parsed = parseNumberBR(text);
    if (parsed !== value) setText(value == null ? '' : formatNumber(value, 4));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const parsed = parseNumberBR(text);
  let error: string | null = null;
  if (text.trim() !== '' && parsed == null) error = 'Digite apenas números, por exemplo 4,50.';
  else if (parsed != null && parsed < min) error = min === 0 ? 'O valor não pode ser negativo.' : `O valor mínimo é ${formatNumber(min)}.`;
  else if (parsed != null && integer && !Number.isInteger(parsed)) error = 'Use um número inteiro.';
  else if (required && touched && text.trim() === '') error = 'Este campo é obrigatório.';

  return (
    <GuidedField
      {...props}
      inputMode="decimal"
      autoComplete="off"
      value={text}
      error={externalError ?? error}
      onChange={(e) => {
        const t = e.target.value;
        setText(t);
        const n = parseNumberBR(t);
        if (t.trim() === '') onChange(null);
        else if (n != null && n >= min && (!integer || Number.isInteger(n))) onChange(n);
      }}
      onBlur={() => setTouched(true)}
    />
  );
}

export function TextField({
  value,
  onChange,
  ...props
}: Base & { value: string; onChange: (v: string) => void; error?: string | null }) {
  return <GuidedField {...props} value={value} onChange={(e) => onChange(e.target.value)} />;
}

/** Opções em cartões (rádio). Melhor que um <select> para poucas opções explicadas. */
export function ChoiceCards<T extends string>({
  legend,
  value,
  onChange,
  options,
  columns = 2,
}: {
  legend: ReactNode;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; title: ReactNode; description?: ReactNode; icon?: ReactNode }[];
  columns?: 2 | 3 | 4;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-[0.95rem] font-semibold text-grafite-900">{legend}</legend>
      <div className={cn('grid gap-3', columns === 2 && 'sm:grid-cols-2', columns === 3 && 'sm:grid-cols-3', columns === 4 && 'grid-cols-2 sm:grid-cols-4')}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={cn(
                'relative flex cursor-pointer gap-3 rounded-xl bg-white p-4 ring-1 transition-shadow ring-inset has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-roxo-500',
                checked ? 'ring-2 ring-roxo-600' : 'ring-grafite-200 hover:ring-roxo-300',
              )}
            >
              <input type="radio" name={name} value={o.value} checked={checked} onChange={() => onChange(o.value)} className="sr-only" />
              {o.icon && (
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg [&_svg]:size-[18px]', checked ? 'bg-roxo-600 text-white' : 'bg-roxo-50 text-roxo-700')}>
                  {o.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-grafite-900">{o.title}</span>
                {o.description && <span className="mt-1 block text-sm leading-relaxed text-grafite-600">{o.description}</span>}
              </span>
              {checked && <Check className="absolute top-3 right-3 size-4 text-roxo-600" strokeWidth={3} />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Interruptor sim/não. */
export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; description?: ReactNode }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-roxo-600' : 'bg-grafite-300')}
      >
        <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
      </button>
      <label htmlFor={id} className="cursor-pointer text-sm">
        <span className="block font-semibold text-grafite-900">{label}</span>
        {description && <span className="mt-0.5 block text-grafite-600">{description}</span>}
      </label>
    </div>
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-12 rounded-xl bg-white px-3 text-base text-grafite-900 ring-1 ring-grafite-300 outline-none ring-inset focus:ring-2 focus:ring-roxo-500',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
