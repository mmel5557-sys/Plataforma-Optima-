import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ArrowRight, BookOpenCheck, Clock, FilePlus2, History, Save } from 'lucide-react';
import { Page } from '@/app/Page';
import { Badge, Button, ButtonLink, Callout, Card, PageHeader } from '@/design-system';
import { WIZARD_STEPS } from '@/content/wizard';
import { HydrationGate } from '@/storage/HydrationGate';
import { hasData, useOptima } from '@/storage/store';

export const Route = createFileRoute('/planejar/')({ component: PlanStart });

function PlanStart() {
  const plan = useOptima((s) => s.plan);
  const loadExample = useOptima((s) => s.loadExample);
  const reset = useOptima((s) => s.reset);
  const navigate = useNavigate();
  const filled = hasData(plan);

  const openExample = () => {
    if (filled && !plan.isExample && !window.confirm('Carregar o exemplo vai substituir os dados que você já preencheu neste navegador. Deseja continuar? (Dica: exporte um backup em "Meus dados" antes.)')) return;
    loadExample();
    void navigate({ to: '/planejar/revisao' });
  };
  const startFresh = () => {
    if (filled && !window.confirm(plan.isExample ? 'Apagar o exemplo e começar do zero?' : 'Apagar os dados preenchidos e começar do zero?')) return;
    reset();
    void navigate({ to: '/planejar/negocio' });
  };

  return (
    <Page narrow className="space-y-8">
      <PageHeader
        eyebrow="Planejar"
        title="Vamos montar o seu planejamento"
        description="Você vai responder algumas perguntas sobre seus recursos, produtos e vendas. Em cada passo há explicações e exemplos."
      />

      <HydrationGate>
        {filled && (
          <Card className="flex flex-wrap items-center gap-4 p-5 ring-2 ring-roxo-200">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-roxo-600 text-white">
              <History className="size-5" />
            </span>
            <div className="min-w-[12rem] flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold">Continuar de onde parou</h2>
                {plan.isExample && <Badge tone="atencao">Exemplo com dados fictícios</Badge>}
              </div>
              <p className="mt-1 text-sm text-grafite-600">
                {plan.businessName || 'Seu planejamento'}: {plan.resources.length} {plan.resources.length === 1 ? 'recurso' : 'recursos'} e{' '}
                {plan.products.length} {plan.products.length === 1 ? 'produto' : 'produtos'} salvos neste navegador.
              </p>
            </div>
            <ButtonLink to="/planejar/revisao">
              Continuar
              <ArrowRight />
            </ButtonLink>
          </Card>
        )}
      </HydrationGate>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="flex flex-col p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-roxo-50 text-roxo-700">
            <FilePlus2 className="size-5" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Começar do zero</h2>
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-grafite-600">Cadastre os dados do seu negócio, passo a passo.</p>
          <Button onClick={startFresh} className="mt-5">
            Começar
            <ArrowRight />
          </Button>
        </Card>
        <Card className="flex flex-col p-6">
          <span className="grid size-11 place-items-center rounded-xl bg-vinho-50 text-vinho-600">
            <BookOpenCheck className="size-5" />
          </span>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">Explorar um exemplo</h2>
            <Badge tone="atencao">Dados fictícios</Badge>
          </div>
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-grafite-600">
            Carregue uma confeitaria com dados fictícios para conhecer a plataforma sem cadastrar nada.
          </p>
          <Button variant="destaque" onClick={openExample} className="mt-5">
            Carregar exemplo
            <ArrowRight />
          </Button>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="font-bold">Os {WIZARD_STEPS.length} passos</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {WIZARD_STEPS.map((s, i) => (
            <li key={s.path} className="flex items-center gap-3 text-sm">
              <span className="tabular grid size-7 shrink-0 place-items-center rounded-full bg-roxo-50 text-xs font-bold text-roxo-700">{i + 1}</span>
              <span className="font-medium text-grafite-800">{s.title}</span>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-grafite-100 pt-4 text-sm text-grafite-600">
          <span className="flex items-center gap-2"><Clock className="size-4 text-roxo-600" />Cerca de 10 a 15 minutos</span>
          <span className="flex items-center gap-2"><Save className="size-4 text-roxo-600" />Você pode parar e continuar depois</span>
        </div>
      </Card>

      <Callout tone="info" title="Tenha à mão">
        Notas de compra dos ingredientes, suas receitas e uma ideia de quanto você vende por semana. Estimativas
        também servem: você pode ajustar depois.
      </Callout>
    </Page>
  );
}
