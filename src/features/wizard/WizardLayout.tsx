import { ArrowLeft, ArrowRight, ListChecks } from 'lucide-react';
import type { ReactNode } from 'react';
import { Page } from '@/app/Page';
import { ButtonLink, Callout, HowToFind, StepProgress } from '@/design-system';
import { WIZARD_STEPS } from '@/content/wizard';
import { HydrationGate } from '@/storage/HydrationGate';
import { useOptima } from '@/storage/store';
import { Badge } from '@/design-system';

/**
 * Estrutura comum a todos os passos: progresso → título e explicação →
 * conteúdo do passo → navegação "Voltar / Continuar".
 * Tudo é salvo automaticamente enquanto a pessoa preenche.
 */
export function WizardLayout({ index, children, footer }: { index: number; children: ReactNode; footer?: ReactNode }) {
  const step = WIZARD_STEPS[index];
  const prev = WIZARD_STEPS[index - 1];
  const next = WIZARD_STEPS[index + 1];
  const isExample = useOptima((s) => s.plan.isExample);

  return (
    <Page narrow className="space-y-8">
      <StepProgress steps={WIZARD_STEPS} current={index} />

      <header className="animate-entrar">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <p className="text-xs font-bold tracking-[0.14em] text-vinho-600 uppercase">
            Passo {index + 1} de {WIZARD_STEPS.length}
          </p>
          {isExample && <Badge tone="atencao">Exemplo com dados fictícios</Badge>}
        </div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{step.title}</h1>
        <p className="mt-3 leading-relaxed text-grafite-600">{step.intro}</p>
        {step.checklist.length > 0 && (
          <div className="mt-3">
            <HowToFind title="O que você vai precisar">
              <ul className="space-y-1.5">
                {step.checklist.map((c) => (
                  <li key={c} className="flex gap-2">
                    <ListChecks className="mt-0.5 size-4 shrink-0 text-roxo-600" />
                    {c}
                  </li>
                ))}
              </ul>
            </HowToFind>
          </div>
        )}
      </header>

      <HydrationGate>
        <div className="space-y-6">{children}</div>
        {step.tip && <Callout tone="dica" title="Dica">{step.tip}</Callout>}
      </HydrationGate>

      <nav className="flex flex-col-reverse gap-3 border-t border-grafite-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <ButtonLink to={prev ? prev.path : '/planejar'} variant="fantasma">
          <ArrowLeft />
          {prev ? `Voltar: ${prev.short}` : 'Voltar'}
        </ButtonLink>
        {footer ??
          (next && (
            <ButtonLink to={next.path}>
              Continuar: {next.short}
              <ArrowRight />
            </ButtonLink>
          ))}
      </nav>
      <p className="text-center text-xs text-grafite-500">Suas respostas são salvas automaticamente neste navegador.</p>
    </Page>
  );
}
