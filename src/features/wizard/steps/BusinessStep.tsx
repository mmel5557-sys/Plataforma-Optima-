import { CalendarDays } from 'lucide-react';
import { Card, CardBody, ChoiceCards, TextField } from '@/design-system';
import type { PeriodId } from '@/domain/types';
import { PERIODS } from '@/domain/units';
import { useOptima } from '@/storage/store';
import { WizardLayout } from '../WizardLayout';

export function BusinessStep() {
  const plan = useOptima((s) => s.plan);
  const update = useOptima((s) => s.updatePlan);
  return (
    <WizardLayout index={0}>
      <Card>
        <CardBody className="space-y-8">
          <TextField
            question="Qual é o nome do seu negócio?"
            explanation="Serve só para identificar seu planejamento."
            example="Doces da Maria"
            optional
            value={plan.businessName}
            onChange={(v) => update({ businessName: v })}
            maxLength={120}
          />
          <ChoiceCards<PeriodId>
            legend="Qual período você quer planejar?"
            value={plan.period}
            onChange={(v) => update({ period: v })}
            columns={4}
            options={(Object.keys(PERIODS) as PeriodId[]).map((id) => ({
              value: id,
              title: PERIODS[id].label,
              icon: <CalendarDays />,
            }))}
          />
        </CardBody>
      </Card>
    </WizardLayout>
  );
}
