import { ChevronDown, CircleHelp } from 'lucide-react';
import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Campo guiado — o coração do preenchimento da OPTIMA.
 *
 * Em vez de um rótulo técnico ("Custo variável unitário"), cada campo traz:
 *  - uma PERGUNTA simples;
 *  - uma EXPLICAÇÃO curta do que considerar;
 *  - uma ajuda expansível "Como encontrar essa informação?";
 *  - um EXEMPLO de preenchimento;
 *  - a UNIDADE sempre visível ao lado do valor;
 *  - a mensagem de VALIDAÇÃO logo abaixo.
 */
export interface GuidedFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  question: ReactNode;
  explanation?: ReactNode;
  howToFind?: ReactNode;
  example?: ReactNode;
  prefix?: ReactNode;
  unit?: ReactNode;
  error?: string | null;
  optional?: boolean;
}

export function GuidedField({
  question,
  explanation,
  howToFind,
  example,
  prefix,
  unit,
  error,
  optional,
  className,
  id,
  ...input
}: GuidedFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const describedBy = [explanation && `${fieldId}-exp`, example && `${fieldId}-ex`, error && `${fieldId}-err`]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('min-w-0 space-y-2', className)}>
      <label htmlFor={fieldId} className="block text-[0.95rem] font-semibold text-grafite-900">
        {question}
        {optional && <span className="ml-2 text-xs font-medium text-grafite-500">(opcional)</span>}
      </label>
      {explanation && (
        <p id={`${fieldId}-exp`} className="text-sm leading-relaxed text-grafite-600">
          {explanation}
        </p>
      )}

      <div
        className={cn(
          'flex h-12 items-center overflow-hidden rounded-xl bg-white ring-1 ring-inset transition-shadow',
          'focus-within:ring-2 focus-within:ring-roxo-500',
          error ? 'ring-erro-600/60' : 'ring-grafite-300',
        )}
      >
        {prefix && <span className="pl-3.5 text-sm font-medium text-grafite-500">{prefix}</span>}
        <input
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="tabular h-full w-0 min-w-0 flex-1 bg-transparent px-3.5 text-base text-grafite-900 outline-none placeholder:text-grafite-400"
          {...input}
        />
        {unit && (
          <span className="flex h-full items-center border-l border-grafite-200 bg-grafite-50 px-3.5 text-sm font-medium whitespace-nowrap text-grafite-600">
            {unit}
          </span>
        )}
      </div>

      {error && (
        <p id={`${fieldId}-err`} className="text-sm font-medium text-erro-600">
          {error}
        </p>
      )}
      {example && !error && (
        <p id={`${fieldId}-ex`} className="text-xs text-grafite-500">
          <span className="font-semibold text-grafite-600">Exemplo:</span> {example}
        </p>
      )}
      {howToFind && <HowToFind>{howToFind}</HowToFind>}
    </div>
  );
}

/** Ajuda expansível. Usa <details>, que funciona sem JavaScript e é acessível. */
export function HowToFind({ title = 'Como encontrar essa informação?', children }: { title?: string; children: ReactNode }) {
  return (
    <details className="group rounded-lg text-sm">
      <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 font-medium text-roxo-700 hover:text-roxo-800 [&::-webkit-details-marker]:hidden">
        <CircleHelp className="size-4" />
        {title}
        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="mt-2 animate-entrar rounded-lg bg-roxo-50/70 p-3 leading-relaxed text-grafite-700">{children}</div>
    </details>
  );
}
