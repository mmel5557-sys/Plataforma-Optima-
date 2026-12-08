import { Link, useRouterState, type LinkProps } from '@tanstack/react-router';
import {
  ChartColumnBig,
  ClipboardList,
  HardDrive,
  Menu,
  MessageCircleQuestion,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from '@/design-system';
import { hydrateStore } from '@/storage/store';
import { cn } from '@/lib/cn';

interface NavItem {
  to: NonNullable<LinkProps['to']>;
  label: string;
  icon: ReactNode;
}

const NAV: NavItem[] = [
  { to: '/planejar', label: 'Planejar', icon: <ClipboardList /> },
  { to: '/resultados', label: 'Resultados', icon: <ChartColumnBig /> },
  { to: '/cenarios', label: 'Simular cenários', icon: <SlidersHorizontal /> },
  { to: '/ajuda', label: 'Tire suas dúvidas', icon: <MessageCircleQuestion /> },
];

const navLink =
  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-grafite-600 transition-colors hover:bg-grafite-100 hover:text-grafite-900 [&_svg]:size-4';
const navActive = 'bg-roxo-50 text-roxo-800 hover:bg-roxo-50 hover:text-roxo-800';

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [pathname]);
  // Carrega os dados salvos neste navegador (uma vez, ao abrir a plataforma)
  useEffect(() => hydrateStore(), []);

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <div className="bg-roxo-900 px-4 py-1.5 text-center text-xs font-medium text-roxo-100">
        Versão em desenvolvimento: algumas funções ainda estão sendo construídas.
      </div>

      <header className="sticky top-0 z-30 border-b border-grafite-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="OPTIMA — página inicial" className="rounded-lg">
            <Logo />
          </Link>

          <nav aria-label="Principal" className="ml-auto hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} className={navLink} activeProps={{ className: navActive }}>
                {item.icon}
                {item.label}
              </Link>
            ))}
            <span className="mx-2 h-6 w-px bg-grafite-200" />
            <Link to="/meus-dados" className={navLink} activeProps={{ className: navActive }}>
              <HardDrive />
              Meus dados
            </Link>
          </nav>

          <button
            type="button"
            className="ml-auto grid size-10 place-items-center rounded-lg text-grafite-700 hover:bg-grafite-100 lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movel"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {open && (
          <nav id="menu-movel" aria-label="Principal" className="animate-entrar border-t border-grafite-200 bg-white px-4 py-3 lg:hidden">
            <ul className="space-y-1">
              {[...NAV, { to: '/meus-dados' as const, label: 'Meus dados', icon: <HardDrive /> }].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={cn(navLink, 'py-3 text-base')} activeProps={{ className: navActive }}>
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="conteudo" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-grafite-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 text-sm text-grafite-600 sm:px-6 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-md leading-relaxed">
              Plataforma gratuita de apoio à decisão para microempreendedores do setor alimentício, baseada em
              Pesquisa Operacional e no Método Simplex. Projeto Final de Curso de Administração.
            </p>
          </div>
          <div className="space-y-3 md:text-right">
            <p className="flex items-center gap-2 md:justify-end">
              <HardDrive className="size-4 text-roxo-600" />
              Seus dados ficam apenas neste navegador.
            </p>
            <p className="flex flex-wrap gap-x-4 gap-y-1 md:justify-end">
              <Link to="/sobre" className="font-semibold text-roxo-700 hover:underline">
                Sobre a OPTIMA
              </Link>
              <Link to="/guia-visual" className="font-semibold text-roxo-700 hover:underline">
                Guia visual
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
