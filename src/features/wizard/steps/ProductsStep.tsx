import { Link } from '@tanstack/react-router';
import { Calculator, CookingPot, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Callout, Card, CardBody, CardHeader, ChoiceCards, EmptyState, HowToFind, NumberField, Select, TextField, Toggle } from '@/design-system';
import { productCost } from '@/domain/costs';
import type { CostMode, Product, RecipeItem, Resource, UnitCode } from '@/domain/types';
import { compatibleUnits } from '@/domain/units';
import { formatBRL, formatNumber } from '@/lib/format';
import { useOptima } from '@/storage/store';
import { KIND_INFO, UNIT_SHORT } from '../kinds';
import { WizardLayout } from '../WizardLayout';

type Draft = Omit<Product, 'id'>;

const blank = (): Draft => ({
  name: '',
  description: '',
  price: null,
  costMode: 'informado',
  unitCost: null,
  otherCosts: 0,
  recipe: [],
  maxSales: null,
  minOrders: null,
  currentProduction: null,
  wholeUnits: true,
});

export function ProductsStep() {
  const plan = useOptima((s) => s.plan);
  const { addProduct, updateProduct, removeProduct } = useOptima.getState();
  const [editing, setEditing] = useState<string | 'novo' | null>(plan.products.length === 0 ? 'novo' : null);

  return (
    <WizardLayout index={2}>
      {plan.resources.length === 0 && (
        <Callout tone="atencao" title="Você ainda não cadastrou recursos">
          Sem recursos, a OPTIMA não sabe o que limita sua produção.{' '}
          <Link to="/planejar/recursos" className="font-semibold text-roxo-700 underline">
            Cadastrar recursos
          </Link>
        </Callout>
      )}

      <section className="space-y-3" aria-label="Produtos cadastrados">
        {plan.products.map((p) =>
          editing === p.id ? (
            <ProductEditor key={p.id} initial={p} resources={plan.resources} onCancel={() => setEditing(null)} onSave={(d) => { updateProduct(p.id, d); setEditing(null); }} />
          ) : (
            <ProductCard
              key={p.id}
              p={p}
              resources={plan.resources}
              onEdit={() => setEditing(p.id)}
              onRemove={() => window.confirm(`Excluir "${p.name}"?`) && removeProduct(p.id)}
            />
          ),
        )}
        {editing === 'novo' ? (
          <ProductEditor
            initial={blank()}
            resources={plan.resources}
            isNew
            onCancel={plan.products.length > 0 ? () => setEditing(null) : undefined}
            onSave={(d) => {
              addProduct(d);
              setEditing(null);
            }}
          />
        ) : (
          <Button variant="secundario" onClick={() => setEditing('novo')}>
            <Plus />
            Adicionar produto
          </Button>
        )}
        {plan.products.length === 0 && editing !== 'novo' && <EmptyState icon={<CookingPot />} title="Nenhum produto ainda" />}
      </section>
    </WizardLayout>
  );
}

function ProductCard({ p, resources, onEdit, onRemove }: { p: Product; resources: Resource[]; onEdit: () => void; onRemove: () => void }) {
  const cost = productCost(p, resources).unitCost;
  const margin = p.price != null && cost != null ? p.price - cost : null;
  return (
    <Card className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-vinho-50 text-vinho-600">
        <CookingPot className="size-5" />
      </span>
      <div className="min-w-[10rem] flex-1">
        <p className="font-semibold text-grafite-900">{p.name}</p>
        <p className="tabular text-sm text-grafite-600">
          Preço {p.price != null ? formatBRL(p.price) : '—'} · Custo {cost != null ? formatBRL(cost) : '—'}
          {p.costMode === 'calculado' && ' (calculado)'} · {p.recipe.length} {p.recipe.length === 1 ? 'item' : 'itens'} na receita
        </p>
      </div>
      {margin != null && (
        <Badge tone={margin > 0 ? 'sucesso' : 'erro'}>
          {margin > 0 ? `Ganha ${formatBRL(margin)} por unidade` : `Prejuízo de ${formatBRL(-margin)} por unidade`}
        </Badge>
      )}
      <div className="flex gap-1">
        <Button variant="fantasma" size="sm" onClick={onEdit} aria-label={`Editar ${p.name}`}>
          <Pencil />
          Editar
        </Button>
        <Button variant="fantasma" size="sm" onClick={onRemove} aria-label={`Excluir ${p.name}`}>
          <Trash2 />
        </Button>
      </div>
    </Card>
  );
}

function ProductEditor({
  initial,
  resources,
  isNew = false,
  onSave,
  onCancel,
}: {
  initial: Draft;
  resources: Resource[];
  isNew?: boolean;
  onSave: (d: Draft) => void;
  onCancel?: () => void;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));

  const itemFor = (r: Resource) => d.recipe.find((i) => i.resourceId === r.id);
  const setItem = (r: Resource, patch: Partial<RecipeItem> | null) => {
    const others = d.recipe.filter((i) => i.resourceId !== r.id);
    if (patch === null) return set({ recipe: others });
    const current = itemFor(r) ?? { resourceId: r.id, quantity: 0, unit: defaultRecipeUnit(r.unit) };
    set({ recipe: [...others, { ...current, ...patch }] });
  };

  const materials = resources.filter((r) => r.kind !== 'trabalho' && r.kind !== 'equipamento');
  const times = resources.filter((r) => r.kind === 'trabalho' || r.kind === 'equipamento');
  const calc = productCost({ ...d, costMode: 'calculado', id: 'x' }, resources);
  const informedCost = d.costMode === 'informado' ? d.unitCost : calc.unitCost;
  const margin = d.price != null && informedCost != null ? d.price - informedCost : null;

  const errors = {
    name: tried && !d.name.trim() ? 'Dê um nome ao produto.' : null,
    price: tried && d.price == null ? 'Informe o preço de venda.' : null,
    cost: tried && d.costMode === 'informado' && d.unitCost == null ? 'Informe o custo por unidade.' : null,
  };
  const valid = d.name.trim() && d.price != null && (d.costMode === 'calculado' || d.unitCost != null);

  return (
    <Card className="ring-2 ring-roxo-300">
      <CardHeader title={isNew ? 'Novo produto' : `Editar ${initial.name}`} />
      <CardBody className="space-y-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField question="Qual é o nome do produto?" example="Bolo de pote de chocolate" value={d.name} onChange={(name) => set({ name })} error={errors.name} maxLength={120} />
          <TextField question="Descrição" optional example="Pote de 250 ml" value={d.description} onChange={(description) => set({ description })} maxLength={500} />
        </div>

        <NumberField
          question="Por quanto você vende uma unidade?"
          explanation="Use o preço que o cliente paga hoje."
          example="R$ 12,00"
          prefix="R$"
          unit="por unidade"
          value={d.price}
          onChange={(price) => set({ price })}
          error={errors.price}
        />

        {/* Receita */}
        <fieldset className="min-w-0 space-y-4">
          <legend className="text-[0.95rem] font-semibold text-grafite-900">Receita: o que vai em uma unidade?</legend>
          <p className="text-sm leading-relaxed text-grafite-600">
            Informe quanto de cada recurso você usa para fazer <strong>uma</strong> unidade. Deixe em branco o que este produto não usa. Você pode usar
            outra unidade (por exemplo, gramas numa receita de chocolate comprado em kg); a OPTIMA converte.
          </p>
          {resources.length === 0 && <Callout tone="info">Cadastre seus recursos no passo anterior para montar a receita.</Callout>}
          {materials.length > 0 && <RecipeTable title="Ingredientes e embalagens" resources={materials} itemFor={itemFor} setItem={setItem} />}
          {times.length > 0 && <RecipeTable title="Tempo para produzir uma unidade" resources={times} itemFor={itemFor} setItem={setItem} />}
        </fieldset>

        {/* Custo */}
        <div className="space-y-4">
          <ChoiceCards<CostMode>
            legend="Quanto você gasta para produzir uma unidade?"
            value={d.costMode}
            onChange={(costMode) => set({ costMode })}
            options={[
              { value: 'informado', title: 'Eu sei o custo', description: 'Vou informar o valor por unidade.', icon: <Pencil /> },
              { value: 'calculado', title: 'Calcular para mim', description: 'Pela receita e pelo preço dos ingredientes.', icon: <Calculator /> },
            ]}
          />
          {d.costMode === 'informado' ? (
            <NumberField
              question="Custo por unidade"
              explanation="Some ingredientes, embalagem e outros gastos que aumentam conforme você produz mais. Não inclua aluguel nem o DAS do MEI: são gastos fixos."
              howToFind="Divida o preço de cada ingrediente pela quantidade usada. Se 1 kg de chocolate custa R$ 50 e um bolo usa 40 g, o chocolate custa R$ 2,00 por bolo."
              example="R$ 4,50"
              prefix="R$"
              unit="por unidade"
              value={d.unitCost}
              onChange={(unitCost) => set({ unitCost })}
              error={errors.cost}
            />
          ) : (
            <div className="space-y-4 rounded-xl bg-grafite-50 p-4">
              {calc.breakdown.length > 0 ? (
                <table className="w-full text-sm">
                  <tbody>
                    {calc.breakdown.map((b) => (
                      <tr key={b.resourceId} className="border-b border-grafite-200 last:border-0">
                        <td className="py-1.5 text-grafite-700">{b.name}</td>
                        <td className="tabular py-1.5 text-right text-grafite-900">{formatBRL(b.cost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-grafite-600">Preencha a receita para ver o custo de cada ingrediente.</p>
              )}
              {calc.missingPrices.length > 0 && (
                <Callout tone="atencao" title="Falta o preço de compra">
                  {calc.missingPrices.join(', ')}. Informe o preço no passo Recursos para o custo ficar completo.
                </Callout>
              )}
              <NumberField
                question="Outros custos por unidade"
                explanation="Gás, energia, etiquetas ou ingredientes que você não cadastrou como recurso."
                example="R$ 0,30"
                prefix="R$"
                optional
                value={d.otherCosts || null}
                onChange={(v) => set({ otherCosts: v ?? 0 })}
              />
              <p className="flex justify-between border-t border-grafite-200 pt-3 font-semibold">
                <span>Custo por unidade</span>
                <span className="tabular">{formatBRL(calc.unitCost ?? 0)}</span>
              </p>
            </div>
          )}
          {margin != null && (
            <p className={margin > 0 ? 'text-sm font-medium text-sucesso-600' : 'text-sm font-medium text-erro-600'}>
              {margin > 0
                ? `Cada unidade vendida deixa ${formatBRL(margin)} para o negócio (preço − custo).`
                : `Atenção: o custo é maior que o preço. Cada unidade dá ${formatBRL(-margin)} de prejuízo.`}
            </p>
          )}
        </div>

        <Toggle
          checked={d.wholeUnits}
          onChange={(wholeUnits) => set({ wholeUnits })}
          label="Vendido só em unidades inteiras"
          description="Ligue para produtos que não se vendem pela metade (bolo, pote, caixa). A OPTIMA mostra também a melhor combinação em números inteiros."
        />

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button variant="fantasma" onClick={onCancel}>
              Cancelar
            </Button>
          )}
          <Button
            onClick={() => {
              setTried(true);
              if (!valid) return;
              onSave({ ...d, name: d.name.trim(), recipe: d.recipe.filter((i) => i.quantity > 0) });
            }}
          >
            {isNew ? 'Adicionar produto' : 'Salvar alterações'}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}

function defaultRecipeUnit(u: UnitCode): UnitCode {
  return u === 'kg' ? 'g' : u === 'L' ? 'ml' : u === 'h' ? 'min' : u;
}

function RecipeTable({
  title,
  resources,
  itemFor,
  setItem,
}: {
  title: string;
  resources: Resource[];
  itemFor: (r: Resource) => RecipeItem | undefined;
  setItem: (r: Resource, patch: Partial<RecipeItem> | null) => void;
}) {
  return (
    <div className="rounded-xl ring-1 ring-grafite-200">
      <p className="border-b border-grafite-200 bg-grafite-50 px-4 py-2.5 text-xs font-semibold tracking-wide text-grafite-600 uppercase">{title}</p>
      <ul className="divide-y divide-grafite-100">
        {resources.map((r) => {
          const item = itemFor(r);
          const unit = item?.unit ?? defaultRecipeUnit(r.unit);
          return (
            <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[1fr_9rem_8.5rem]">
              <span className="flex items-center gap-2 text-sm font-medium text-grafite-800 [&_svg]:size-4 [&_svg]:text-roxo-600">
                {KIND_INFO[r.kind].icon}
                {r.name}
              </span>
              <RecipeQuantity
                label={`Quantidade de ${r.name} por unidade`}
                value={item?.quantity ?? null}
                onChange={(q) => (q == null || q === 0 ? setItem(r, null) : setItem(r, { quantity: q, unit }))}
              />
              <Select
                aria-label={`Unidade de ${r.name}`}
                value={unit}
                onChange={(e) => setItem(r, { unit: e.target.value as UnitCode, quantity: item?.quantity ?? 0 })}
                className="col-span-2 h-10 text-sm sm:col-span-1"
              >
                {compatibleUnits(r.unit).map((u) => (
                  <option key={u} value={u}>
                    {UNIT_SHORT[u]}
                  </option>
                ))}
              </Select>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-grafite-100 px-4 py-2.5">
        <HowToFind title="Como medir?">
          Pese ou meça a receita inteira e divida pelo número de unidades que ela rende. Exemplo: uma receita usa 400 g de chocolate e rende 10 bolos →
          40 g por bolo. Para o tempo, cronometre uma fornada e divida pelas unidades.
        </HowToFind>
      </div>
    </div>
  );
}

/** Campo compacto de quantidade usado nas linhas da receita. */
function RecipeQuantity({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  const [text, setText] = useState(value == null ? '' : formatNumber(value, 4));
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      placeholder="—"
      className="tabular h-10 w-24 rounded-lg bg-white px-3 text-right text-sm ring-1 ring-grafite-300 outline-none ring-inset focus:ring-2 focus:ring-roxo-500 sm:w-full"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = e.target.value.trim() === '' ? null : Number(e.target.value.replace(/\./g, '').replace(',', '.'));
        if (n === null) onChange(null);
        else if (Number.isFinite(n) && n >= 0) onChange(n);
      }}
    />
  );
}
