import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-card bg-white shadow-card ring-1 ring-grafite-200/70', className)}
      {...props}
    />
  );
}

export function CardHeader({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6', className)}>
      {icon && (
        <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl bg-roxo-50 text-roxo-700 [&_svg]:size-5">
          {icon}
        </span>
      )}
      <div className="min-w-[12rem] flex-1">
        <h3 className="text-base font-bold sm:text-lg">{title}</h3>
        {description && <p className="mt-1 text-sm text-grafite-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-5 py-5 sm:px-6', className)} {...props} />;
}
