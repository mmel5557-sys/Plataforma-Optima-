import { createLink } from '@tanstack/react-router';
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primario' | 'destaque' | 'secundario' | 'fantasma';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap ' +
  'transition-[background-color,box-shadow,color,transform] duration-150 active:translate-y-px ' +
  'disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[1.1em] [&_svg]:shrink-0';

const variants: Record<ButtonVariant, string> = {
  // Roxo: a ação principal da tela
  primario: 'bg-roxo-700 text-white shadow-sm hover:bg-roxo-800',
  // Vinho: ação de resultado/conclusão (ex.: "Calcular")
  destaque: 'bg-vinho-600 text-white shadow-sm hover:bg-vinho-700',
  secundario:
    'bg-white text-roxo-800 ring-1 ring-inset ring-grafite-200 hover:bg-roxo-50 hover:ring-roxo-200',
  fantasma: 'text-grafite-700 hover:bg-grafite-100 hover:text-grafite-900',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-13 px-6 text-base',
};

export function buttonClasses(variant: ButtonVariant = 'primario', size: ButtonSize = 'md') {
  return cn(base, variants[variant], sizes[size]);
}

type StyleProps = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & StyleProps) {
  return <button type={type} className={cn(buttonClasses(variant, size), className)} {...props} />;
}

const StyledAnchor = forwardRef<HTMLAnchorElement, AnchorHTMLAttributes<HTMLAnchorElement> & StyleProps>(
  ({ variant, size, className, ...props }, ref) => (
    <a ref={ref} className={cn(buttonClasses(variant, size), className)} {...props} />
  ),
);
StyledAnchor.displayName = 'StyledAnchor';

/** Link de navegação com aparência de botão (tipado pelas rotas). */
export const ButtonLink = createLink(StyledAnchor);
