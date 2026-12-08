import { Link, useNavigate } from '@tanstack/react-router';
import { AlertTriangle, Calculator, CircleAlert, Pencil } from 'lucide-react';
import { useMemo } from 'react';
import { Button, Callout, Card, CardBody, CardHeader, Table, Td, Th } from '@/design-system';
import { WIZARD_STEPS, OBJECTIVES, type StepPath } from '@/content/wizard';
import { productCost } from '@/domain/costs';
import { PERIODS, unitLabel } from '@/domain/units';
import { validatePlan, type Issue, type IssueStep } from '@/domain/validation';
import { formatBRL, formatNumber } from '@/lib/format';
import { useOptima } from '@/storage/store';
import { WizardLayout } from '../WizardLayout';

const STEP_LABEL: Record<IssueStep, { label: string; to: StepPath }> = Object.fromEntries(
  WIZARD_STEPS.slice(0, 5).map((s) => [s.path.split('/').pop()!, { label: s.short, to: s.path }]),
) as Record<IssueStep, { label: string; to: StepPath }>;

export function ReviewStep() {
  const plan = useOptima((s) => s.plan);
  const calculate = useOptima((s) => s.calculate);
  const navigate = useNavigate();
  const issues = useMemo(() => validatePlan(plan), [plan]);
  const errors = issues.filter((i) => i.severity === 'erro');
  const warnings = issues.filter((i) => i.severity === 'aviso');
  const per = PERIODS[plan.period];
  const objective = OBJECTIVES.find((o) => o.id === plan.objective)!;

  const run = () => {
    calculate();
    void navigate({ to: '/resultados' });
  };

  return (
    <WizardLayout
      index={5}
      footer={
        <Button size="lg" onClick={run} disabled={errors.length > 0} title={errors.length > 0 ? 'Corrija os erros para calcular' : undefined}>
          <Calculator />
          Calcular minha produção
        </Button>
      }
    >
      {errors.length === 0 ? (
        <Callout tone="dica" title={warnings.length ? 'Pronto para calcular, com alguns avisos' : 'Tudo certo para calcular'}>
          {warnings.length
            ? 'Os avisos abaixo não impedem o cálculo, mas vale conferir.'
            : 'Nenhum dado faltando ou inconsistente foi encontrado.'}
        </Callout>
      ) : (
        <Callout tone="erro" title={`${errors.length} ${errors.length === 1 ? 'problema impede' : 'problemas impedem'} o cálculo`}>
          Corrija os itens marcados abaixo. Cada um tem um link para o passo certo.
        </Callout>
      )}

      {issues.length > 0 && <IssueList issues={issues} />}

      <Card>
        <CardHeader title="Seu negócio" action={<EditLink to="/planejar/negocio" />} />
        <CardBody>
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <Info label="Nome" value={plan.businessName || '—'} />
            <Info label="Período" value={per.label} />
            <Info label="Objetivo" value={objective.title} />
          </dl>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={`Recursos disponíveis ${per.in}`} action={<EditLink to="/planejar/recursos" />} />
        <CardBody className="overflow-x-auto p-0 sm:p-0">
          {plan.resources.length === 0 ? (
            <p className="p-5 text-sm text-grafite-600">Nenhum recurso cadastrado.</p>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Recurso</Th>
                  <Th numeric>Disponível</Th>
                  <Th numeric>Preço de compra</Th>
                </tr>
              </thead>
              <tbody>
                {plan.resources.map((r) => (
                  <tr key={r.id}>
                    <Td>{r.name}</Td>
                    <Td numeric>{r.available != null ? `${formatNumber(r.available)} ${unitLabel(r.unit, r.available)}` : 'sem limite'}</Td>
                    <Td numeric>{r.price != null ? `${formatBRL(r.price)} / ${formatNumber(r.priceQuantity)} ${r.unit}` : '—'}</Td>
                  </tr>
                ))}
                {plan.budget != null && (
                  <tr>
                    <Td>Dinheiro para produção</Td>
                    <Td numeric>{formatBRL(plan.budget)}</Td>
                    <Td numeric>—</Td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Produtos e vendas" action={<EditLink to="/planejar/produtos" />} />
        <CardBody className="overflow-x-auto p-0 sm:p-0">
          {plan.products.length === 0 ? (
            <p className="p-5 text-sm text-grafite-600">Nenhum produto cadastrado.</p>
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Produto</Th>
                  <Th numeric>Preço</Th>
                  <Th numeric>Custo</Th>
                  <Th numeric>Venda máx.</Th>
                  <Th numeric>Encomendas</Th>
                </tr>
              </thead>
              <tbody>
                {plan.products.map((p) => {
                  const c = productCost(p, plan.resources).unitCost;
                  return (
                    <tr key={p.id}>
                      <Td>{p.name}</Td>
                      <Td numeric>{p.price != null ? formatBRL(p.price) : '—'}</Td>
                      <Td numeric>{c != null ? formatBRL(c) : '—'}</Td>
                      <Td numeric>{p.maxSales != null ? formatNumber(p.maxSales) : 'sem limite'}</Td>
                      <Td numeric>{p.minOrders ? formatNumber(p.minOrders) : '—'}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </CardBody>
      </Card>
    </WizardLayout>
  );
}

function IssueList({ issues }: { issues: Issue[] }) {
  const sorted = [...issues].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'erro' ? -1 : 1));
  return (
    <Card>
      <CardHeader title="O que conferir" />
      <ul className="divide-y divide-grafite-100">
        {sorted.map((i, k) => {
          const step = STEP_LABEL[i.step];
          return (
            <li key={k} className="flex flex-wrap items-start gap-3 px-5 py-3.5 text-sm">
              {i.severity === 'erro' ? (
                <CircleAlert className="mt-0.5 size-4 shrink-0 text-erro-600" aria-hidden />
              ) : (
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-atencao-600" aria-hidden />
              )}
              <span className="sr-only">{i.severity === 'erro' ? 'Erro:' : 'Aviso:'}</span>
              <span className="min-w-[12rem] flex-1 leading-relaxed text-grafite-800">{i.message}</span>
              <Link to={step.to} className="shrink-0 font-semibold text-roxo-700 hover:underline">
                Ir para {step.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function EditLink({ to }: { to: StepPath }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-roxo-700 hover:underline">
      <Pencil className="size-3.5" />
      Editar
    </Link>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-grafite-500">{label}</dt>
      <dd className="mt-0.5 font-semibold text-grafite-900">{value}</dd>
    </div>
  );
}

