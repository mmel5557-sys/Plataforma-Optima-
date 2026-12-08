import { ArrowLeft, ArrowRight, Calculator, CheckCircle2, Construction } from 'lucide-react';
import { Badge, ButtonLink, Callout, Card, CardBody, CardHeader, GuidedField, StepProgress } from '@/design-system';
import { OBJECTIVES, WIZARD_STEPS } from '@/content/wizard';
import { Page } from '@/app/Page';

/**
 * Estrutura comum a todos os passos do preenchimento guiado:
 * progresso → título e explicação → o que você vai precisar → formulário →
 * navegação "Voltar / Continuar".
 *
 * ETAPA 2: o formulário ainda é uma PRÉVIA desativada (mostra o formato das
 * perguntas). O cadastro real e o salvamento chegam na Etapa 3.
 */
export function WizardStepPage({ index }: { index: number }) {
  const step = WIZARD_STEPS[index];
  const prev = WIZARD_STEPS[index - 1];
  const next = WIZARD_STEPS[index + 1];
  const isObjective = step.path === '/planejar/objetivo';
  const isReview = step.path === '/planejar/revisao';

  return (
    <Page narrow className="space-y-8">
      <StepProgress steps={WIZARD_STEPS} current={index} />

      <header className="animate-entrar">
        <p className="mb-2 text-xs font-bold tracking-[0.14em] text-vinho-600 uppercase">
          Passo {index + 1} de {WIZARD_STEPS.length}
        </p>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{step.title}</h1>
        <p className="mt-3 leading-relaxed text-grafite-600">{step.intro}</p>
      </header>

      <Card>
        <CardHeader title="O que você vai precisar" icon={<CheckCircle2 />} />
        <CardBody>
          <ul className="space-y-2.5 text-sm text-grafite-700">
            {step.checklist.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-roxo-500" />
                {item}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      {step.tip && <Callout tone="dica" title="Dica">{step.tip}</Callout>}

      {isObjective && (
        <div className="grid gap-4 sm:grid-cols-2">
          {OBJECTIVES.map((o) => (
            <Card key={o.id} className="p-5">
              <h3 className="font-bold">{o.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-grafite-600">{o.description}</p>
              <p className="mt-3 text-xs font-medium text-roxo-700">{o.when}</p>
            </Card>
          ))}
        </div>
      )}

      <Card className="relative">
        <CardHeader
          title="Formulário"
          description="Prévia do formato das perguntas. O preenchimento será liberado na próxima etapa do desenvolvimento."
          action={<Badge tone="atencao" icon={<Construction />}>Em desenvolvimento</Badge>}
        />
        {step.preview.length > 0 && (
          <CardBody className="space-y-7">
            <fieldset disabled className="min-w-0 space-y-7 opacity-75">
              {step.preview.map((f) => (
                <GuidedField
                  key={f.question}
                  question={f.question}
                  explanation={f.explanation}
                  howToFind={f.howToFind}
                  example={f.example}
                  prefix={f.prefix}
                  unit={f.unit}
                  optional={f.optional}
                  placeholder="—"
                />
              ))}
            </fieldset>
          </CardBody>
        )}
      </Card>

      <nav className="flex flex-col-reverse gap-3 border-t border-grafite-200 pt-6 sm:flex-row sm:justify-between">
        {prev ? (
          <ButtonLink to={prev.path} variant="fantasma">
            <ArrowLeft />
            Voltar: {prev.short}
          </ButtonLink>
        ) : (
          <ButtonLink to="/planejar" variant="fantasma">
            <ArrowLeft />
            Voltar
          </ButtonLink>
        )}
        {next ? (
          <ButtonLink to={next.path}>
            Continuar: {next.short}
            <ArrowRight />
          </ButtonLink>
        ) : (
          isReview && (
            <ButtonLink to="/resultados" variant="destaque">
              <Calculator />
              Calcular minha produção
            </ButtonLink>
          )
        )}
      </nav>
    </Page>
  );
}
