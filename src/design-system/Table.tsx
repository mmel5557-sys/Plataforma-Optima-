import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

/** Tabela com rolagem horizontal no celular e números alinhados à direita. */
export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-grafite-200">
      <table className={cn('w-full border-collapse text-sm', className)} {...props} />
    </div>
  );
}

export function Th({ numeric, className, ...props }: ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <th
      className={cn(
        'border-b border-grafite-200 bg-grafite-50 px-4 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-grafite-600 uppercase',
        numeric ? 'text-right' : 'text-left',
        className,
      )}
      {...props}
    />
  );
}

export function Td({ numeric, className, ...props }: TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <td
      className={cn(
        'border-b border-grafite-100 bg-white px-4 py-3 text-grafite-800',
        numeric && 'tabular text-right whitespace-nowrap',
        className,
      )}
      {...props}
    />
  );
}
