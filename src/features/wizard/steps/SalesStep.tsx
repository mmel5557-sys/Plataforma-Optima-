import { Link } from '@tanstack/react-router';
import { CookingPot } from 'lucide-react';
import { Callout, Card, CardBody, CardHeader, NumberField } from '@/design-system';
import { PERIODS } from '@/domain/units';
import { useOptima } from '@/storage/store';
import { WizardLayout } from '../WizardLayout';

export function SalesStep() {
  const plan = useOptima((s) => s.plan);
  const updateProduct = useOptima((s) => s.updateProduct);
  const per = PERIODS[plan.period];

  return (
    <WizardLayout index={3}>
      {plan.products.length === 0 ? (
        <Callout tone="atencao" title="Nenhum produto cadastrado">
          Cadastre seus produtos antes de informar as vendas.{' '}
          <Link to="/planejar/produtos" className="font-semibold text-roxo-700 underline">
            Cadastrar produtos
          </Link>
        </Callout>
      ) : (
        plan.products.map((p) => {
          const minErr = p.minOrders != null && p.maxSales != null && p.minOrders > p.maxSales ? 'As encomendas não podem passar do máximo que você vende.' : null;
          return (
            <Card key={p.id}>
              <CardHeader
                icon={<CookingPot />}
                title={p.name}
                description={p.wholeUnits ? 'Vendido em unidades inteiras' : 'Pode ser vendido em frações'}
              />
              <CardBody className="space-y-6">
                <NumberField
                  question={`Quantas unidades você consegue vender ${per.in}, no máximo?`}
                  explanation="Pense num período bom, mas realista. Se não souber, use a média recente. Deixe em branco se não houver limite de venda."
                  howToFind="Olhe as vendas anotadas das últimas semanas (caderno, aplicativo de entregas, conversas de WhatsApp) e use o maior valor que se repete."
                  example="60 unidades"
                  unit="unidades"
                  optional
                  value={p.maxSales}
                  onChange={(maxSales) => updateProduct(p.id, { maxSales })}
                  integer={p.wholeUnits}
                />
                <NumberField
                  question="Quantas unidades já estão encomendadas?"
                  explanation="Pedidos confirmados que você precisa entregar. A OPTIMA garante que essa quantidade seja produzida."
                  example="10 unidades"
                  unit="unidades"
                  optional
                  value={p.minOrders}
                  onChange={(minOrders) => updateProduct(p.id, { minOrders })}
                  integer={p.wholeUnits}
                  error={minErr}
                />
                <NumberField
                  question={`Quanto você produz hoje ${per.in}?`}
                  explanation="Opcional. Serve para comparar a sua produção atual com a recomendação."
                  example="20 unidades"
                  unit="unidades"
                  optional
                  value={p.currentProduction}
                  onChange={(currentProduction) => updateProduct(p.id, { currentProduction })}
                />
              </CardBody>
            </Card>
          );
        })
      )}
    </WizardLayout>
  );
}
