import { Link } from '@tanstack/react-router';
import { PiggyBank, TrendingUp } from 'lucide-react';
import { Callout, Card, CardBody, ChoiceCards } from '@/design-system';
import { OBJECTIVES } from '@/content/wizard';
import type { Objective } from '@/domain/types';
import { useOptima } from '@/storage/store';
import { WizardLayout } from '../WizardLayout';

export function ObjectiveStep() {
  const plan = useOptima((s) => s.plan);
  const updatePlan = useOptima((s) => s.updatePlan);
  const hasOrders = plan.products.some((p) => (p.minOrders ?? 0) > 0);

  return (
    <WizardLayout index={4}>
      <Card>
        <CardBody className="space-y-6">
          <ChoiceCards<Objective>
            legend="O que é mais importante para você neste período?"
            value={plan.objective}
            onChange={(objective) => updatePlan({ objective })}
            options={OBJECTIVES.map((o) => ({
              value: o.id,
              title: o.title,
              description: (
                <>
                  {o.description}
                  <span className="mt-2 block text-grafite-500">{o.when}</span>
                </>
              ),
              icon: o.id === 'max-lucro' ? <TrendingUp /> : <PiggyBank />,
            }))}
          />
          {plan.objective === 'min-custo' && !hasOrders && (
            <Callout tone="atencao" title="Falta informar o que precisa ser produzido">
              Para gastar o mínimo, a OPTIMA precisa saber quanto você tem que entregar. Sem encomendas, a resposta seria “não produza nada”.{' '}
              <Link to="/planejar/vendas" className="font-semibold text-roxo-700 underline">
                Informar encomendas
              </Link>
            </Callout>
          )}
          {plan.objective === 'min-custo' && hasOrders && (
            <Callout tone="info">
              A OPTIMA vai planejar o necessário para as encomendas, escolhendo a forma mais barata dentro dos seus recursos.
            </Callout>
          )}
        </CardBody>
      </Card>
    </WizardLayout>
  );
}
