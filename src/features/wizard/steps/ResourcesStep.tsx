import { Clock, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Callout, Card, CardBody, CardHeader, ChoiceCards, EmptyState, NumberField, Select, TextField } from '@/design-system';
import type { Resource, ResourceKind, UnitCode } from '@/domain/types';
import { PERIODS, UNITS_BY_KIND } from '@/domain/units';
import { formatBRL, formatNumber } from '@/lib/format';
import { useOptima } from '@/storage/store';
import { KIND_INFO, UNIT_NAMES, UNIT_SHORT } from '../kinds';
import { WizardLayout } from '../WizardLayout';

type Draft = Omit<Resource, 'id'>;

const blank = (kind: ResourceKind = 'ingrediente'): Draft => ({
  name: '',
  kind,
  unit: KIND_INFO[kind].defaultUnit,
  available: null,
  price: null,
  priceQuantity: 1,
});

export function ResourcesStep() {
  const plan = useOptima((s) => s.plan);
  const { addResource, updateResource, removeResource, updatePlan } = useOptima.getState();
  const [editing, setEditing] = useState<string | 'novo' | null>(plan.resources.length === 0 ? 'novo' : null);
  const [preset, setPreset] = useState<Draft>(blank());
  const period = PERIODS[plan.period];

  const startNew = (d: Draft = blank()) => {
    setPreset(d);
    setEditing('novo');
  };
  const hasLabor = plan.resources.some((r) => r.kind === 'trabalho');

  return (
    <WizardLayout index={1}>
      <section className="space-y-3" aria-label="Recursos cadastrados">
        {plan.resources.map((r) =>
          editing === r.id ? (
            <ResourceEditor
              key={r.id}
              initial={r}
              periodIn={period.in}
              onCancel={() => setEditing(null)}
              onSave={(d) => {
                updateResource(r.id, d);
                setEditing(null);
              }}
            />
          ) : (
            <ResourceCard key={r.id} r={r} onEdit={() => setEditing(r.id)} onRemove={() => {
              if (window.confirm(`Excluir "${r.name}"? Ele também sai das receitas dos produtos.`)) removeResource(r.id);
            }} />
          ),
        )}

        {editing === 'novo' ? (
          <ResourceEditor
            key={preset.name + preset.kind}
            initial={preset}
            periodIn={period.in}
            isNew
            onCancel={plan.resources.length > 0 ? () => setEditing(null) : undefined}
            onSave={(d) => {
              addResource(d);
              setEditing(null);
            }}
          />
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secundario" onClick={() => startNew()}>
              <Plus />
              Adicionar recurso
            </Button>
            {!hasLabor && (
              <Button variant="fantasma" onClick={() => startNew({ ...blank('trabalho'), name: 'Horas de trabalho' })}>
                <Clock />
                Adicionar horas de trabalho
              </Button>
            )}
          </div>
        )}
        {plan.resources.length === 0 && editing !== 'novo' && (
          <EmptyState icon={<Plus />} title="Nenhum recurso ainda">Comece pelo ingrediente que costuma acabar primeiro.</EmptyState>
        )}
      </section>

      <Card>
        <CardHeader icon={<Wallet />} title="Dinheiro para a produção" description="Opcional. Use se o dinheiro para comprar ingredientes e embalagens também é um limite." />
        <CardBody>
          <NumberField
            question={`Quanto você pode gastar com a produção ${period.in}?`}
            explanation="Considere só os gastos que aumentam conforme você produz mais (ingredientes, embalagens…). Deixe em branco se o dinheiro não é um problema."
            example="R$ 800,00"
            prefix="R$"
            optional
            value={plan.budget}
            onChange={(v) => updatePlan({ budget: v })}
          />
        </CardBody>
      </Card>
    </WizardLayout>
  );
}

function ResourceCard({ r, onEdit, onRemove }: { r: Resource; onEdit: () => void; onRemove: () => void }) {
  const info = KIND_INFO[r.kind];
  return (
    <Card className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-roxo-50 text-roxo-700 [&_svg]:size-5">{info.icon}</span>
      <div className="min-w-[10rem] flex-1">
        <p className="font-semibold text-grafite-900">{r.name}</p>
        <p className="text-sm text-grafite-600">
          {info.label} ·{' '}
          {r.available == null ? (
            <span className="text-atencao-600">quantidade não informada</span>
          ) : (
            <span className="tabular">{formatNumber(r.available)} {UNIT_SHORT[r.unit]} disponíveis</span>
          )}
          {r.price != null && (
            <span className="tabular"> · {formatBRL(r.price)} por {formatNumber(r.priceQuantity)} {UNIT_SHORT[r.unit]}</span>
          )}
        </p>
      </div>
      <div className="flex gap-1">
        <Button variant="fantasma" size="sm" onClick={onEdit} aria-label={`Editar ${r.name}`}>
          <Pencil />
          Editar
        </Button>
        <Button variant="fantasma" size="sm" onClick={onRemove} aria-label={`Excluir ${r.name}`}>
          <Trash2 />
        </Button>
      </div>
    </Card>
  );
}

function ResourceEditor({
  initial,
  isNew = false,
  periodIn,
  onSave,
  onCancel,
}: {
  initial: Draft;
  isNew?: boolean;
  periodIn: string;
  onSave: (d: Draft) => void;
  onCancel?: () => void;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const info = KIND_INFO[d.kind];
  const units = UNITS_BY_KIND[d.kind];
  const isTime = d.kind === 'trabalho' || d.kind === 'equipamento';
  const nameError = tried && !d.name.trim() ? 'Dê um nome ao recurso.' : null;
  const availError = tried && d.available == null ? 'Informe quanto você tem disponível.' : null;
  const listId = `sugestoes-${d.kind}`;

  return (
    <Card className="ring-2 ring-roxo-300">
      <CardHeader
        title={isNew ? 'Novo recurso' : `Editar ${initial.name}`}
        action={<Badge tone="roxo">{info.label}</Badge>}
      />
      <CardBody className="space-y-7">
        <ChoiceCards<ResourceKind>
          legend="Que tipo de recurso é?"
          value={d.kind}
          columns={3}
          onChange={(kind) => set({ kind, unit: UNITS_BY_KIND[kind].includes(d.unit) ? d.unit : KIND_INFO[kind].defaultUnit })}
          options={(Object.keys(KIND_INFO) as ResourceKind[]).map((k) => ({ value: k, title: KIND_INFO[k].label, icon: KIND_INFO[k].icon }))}
        />
        <TextField
          question="Qual é o nome?"
          example={info.nameExample}
          value={d.name}
          onChange={(name) => set({ name })}
          error={nameError}
          list={listId}
          maxLength={120}
        />
        <datalist id={listId}>
          {info.suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>

        <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
          <NumberField
            question={isTime ? `Quantas horas ${periodIn} você tem disponíveis?` : `Quanto você tem disponível ${periodIn}?`}
            explanation={
              isTime
                ? d.kind === 'trabalho'
                  ? 'Conte só o tempo de produção, sem atendimento, entregas ou compras.'
                  : 'Quanto tempo o equipamento pode ser usado no período.'
                : 'Considere o que está no estoque e o que você vai comprar para usar no período.'
            }
            howToFind={
              isTime
                ? 'Exemplo: 4 horas por dia, 5 dias por semana = 20 horas por semana.'
                : 'Olhe o estoque e as notas de compra. Se compra 2 pacotes de 1 kg por semana, informe 2 kg.'
            }
            example={isTime ? '20 horas' : d.unit === 'un' ? '30 unidades' : `2 ${UNIT_SHORT[d.unit]}`}
            unit={UNIT_SHORT[d.unit]}
            value={d.available}
            onChange={(available) => set({ available })}
            error={availError}
          />
          <label className="block space-y-2">
            <span className="block text-[0.95rem] font-semibold text-grafite-900">Unidade</span>
            <Select value={d.unit} onChange={(e) => set({ unit: e.target.value as UnitCode })} className="w-full">
              {units.map((u) => (
                <option key={u} value={u}>
                  {UNIT_NAMES[u]}
                </option>
              ))}
            </Select>
          </label>
        </div>

        {!isTime && (
          <div className="space-y-3 rounded-xl bg-grafite-50 p-4">
            <p className="text-sm font-semibold text-grafite-900">
              Quanto você paga por ele? <span className="text-xs font-medium text-grafite-500">(opcional)</span>
            </p>
            <p className="text-sm text-grafite-600">Com o preço, a OPTIMA consegue calcular o custo dos seus produtos para você.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <NumberField question="Preço pago (R$)" prefix="R$" example="R$ 48,00" value={d.price} onChange={(price) => set({ price })} />
              <NumberField
                question="Por quanto?"
                unit={UNIT_SHORT[d.unit]}
                example={`1 ${UNIT_SHORT[d.unit]}`}
                min={0}
                value={d.priceQuantity}
                onChange={(q) => set({ priceQuantity: q ?? 1 })}
              />
            </div>
          </div>
        )}

        {tried && (nameError || availError) && <Callout tone="erro" title="Faltam informações">Confira os campos marcados.</Callout>}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button variant="fantasma" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <Button
            onClick={() => {
              setTried(true);
              if (!d.name.trim() || d.available == null) return;
              onSave({ ...d, name: d.name.trim(), price: isTime ? null : d.price, priceQuantity: d.priceQuantity > 0 ? d.priceQuantity : 1 });
            }}
          >
            {isNew ? 'Adicionar' : 'Salvar alterações'}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
