import { Link } from '@tanstack/react-router';
import { Bot, Calculator, Send, User } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Page } from '@/app/Page';
import { Badge, Button, Callout, Card, PageHeader } from '@/design-system';
import { useCalculation } from '@/features/results/useCalculation';
import { cn } from '@/lib/cn';
import { HydrationGate } from '@/storage/HydrationGate';
import { localProvider, SUGGESTED, type AssistantAnswer, type AssistantProvider } from './assistant';
import { KNOWLEDGE, TOPIC_LABEL, type Topic } from './knowledge';

type Message = { from: 'user'; text: string } | { from: 'bot'; answer: AssistantAnswer };

/** Provedor em uso. Uma versão futura com IA implementaria a mesma interface. */
const provider: AssistantProvider = localProvider;

export function AssistantPage() {
  return (
    <Page narrow className="space-y-6">
      <PageHeader
        eyebrow="Tire suas dúvidas"
        title="Assistente OPTIMA"
        description="Ajuda para usar a plataforma, entender seus resultados e conceitos de gestão."
      />
      <Callout tone="info" title="Gratuito e sem inteligência artificial">
        As respostas vêm de uma base preparada para a OPTIMA e dos números do seu último cálculo. O assistente não gera textos novos e não envia
        suas perguntas para nenhum servidor. Uma versão com IA está prevista apenas como possível serviço futuro.
      </Callout>
      <HydrationGate>
        <Chat />
      </HydrationGate>
    </Page>
  );
}

function Chat() {
  const { outcome, calculated } = useCalculation();
  const ctx = useMemo(
    () => ({ result: outcome?.kind === 'ok' ? outcome.result : null, isExample: calculated?.plan.isExample ?? false }),
    [outcome, calculated],
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const ask = async (q: string) => {
    const question = q.trim();
    if (!question) return;
    setText('');
    setMessages((m) => [...m, { from: 'user', text: question }]);
    const answer = await provider.answer(question, ctx);
    setMessages((m) => [...m, { from: 'bot', answer }]);
  };

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-grafite-100 px-5 py-3 text-sm">
          <Bot className="size-4 text-roxo-600" />
          <span className="font-semibold">{provider.name}</span>
          {ctx.result ? (
            <Badge tone="sucesso" icon={<Calculator />}>
              Usando seu último cálculo{ctx.isExample ? ' (exemplo fictício)' : ''}
            </Badge>
          ) : (
            <Badge tone="neutro">Sem cálculo: só respostas gerais</Badge>
          )}
        </div>

        <div className="max-h-[32rem] min-h-[14rem] space-y-4 overflow-y-auto bg-grafite-50/60 p-5" aria-live="polite">
          {messages.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm text-grafite-600">Escreva sua dúvida ou comece por uma destas:</p>
              <Chips items={SUGGESTED} onPick={ask} />
            </div>
          )}
          {messages.map((m, i) =>
            m.from === 'user' ? (
              <Bubble key={i} side="user">
                {m.text}
              </Bubble>
            ) : (
              <Bubble key={i} side="bot">
                <p className="whitespace-pre-line">{m.answer.text}</p>
                {m.answer.source === 'resultado' && <p className="mt-2 text-xs text-grafite-500">Resposta montada com os números do seu cálculo.</p>}
                {m.answer.link && (
                  <Link to={m.answer.link.to} className="mt-2 inline-block text-sm font-semibold text-roxo-700 hover:underline">
                    {m.answer.link.label} →
                  </Link>
                )}
                {m.answer.suggestions && m.answer.suggestions.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-2 text-xs text-grafite-500">Talvez você queira saber:</p>
                    <Chips items={m.answer.suggestions} onPick={ask} />
                  </div>
                )}
              </Bubble>
            ),
          )}
          <div ref={end} />
        </div>

        <form
          className="flex gap-2 border-t border-grafite-100 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(text);
          }}
        >
          <label htmlFor="pergunta" className="sr-only">
            Sua pergunta
          </label>
          <input
            id="pergunta"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={300}
            placeholder="Ex.: o que é preço-sombra?"
            className="h-11 min-w-0 flex-1 rounded-xl bg-white px-4 text-sm ring-1 ring-grafite-300 outline-none ring-inset focus:ring-2 focus:ring-roxo-500"
          />
          <Button type="submit" aria-label="Enviar pergunta" disabled={!text.trim()}>
            <Send />
            <span className="hidden sm:inline">Enviar</span>
          </Button>
        </form>
      </Card>

      <section aria-labelledby="temas" className="space-y-4">
        <h2 id="temas" className="text-lg font-bold">
          Perguntas por tema
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(Object.keys(TOPIC_LABEL) as Topic[]).map((t) => (
            <Card key={t} className="p-5">
              <h3 className="text-sm font-semibold text-grafite-900">{TOPIC_LABEL[t]}</h3>
              <ul className="mt-2 space-y-1">
                {KNOWLEDGE.filter((k) => k.topic === t).map((k) => (
                  <li key={k.id}>
                    <button type="button" onClick={() => void ask(k.question)} className="text-left text-sm text-roxo-700 hover:underline">
                      {k.question}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function Chips({ items, onPick }: { items: string[]; onPick: (q: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onPick(s)}
          className="rounded-full bg-white px-3 py-1.5 text-left text-sm text-roxo-800 ring-1 ring-roxo-200 transition-colors hover:bg-roxo-50"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

function Bubble({ side, children }: { side: 'user' | 'bot'; children: React.ReactNode }) {
  const user = side === 'user';
  return (
    <div className={cn('flex items-start gap-2.5', user && 'flex-row-reverse')}>
      <span className={cn('grid size-8 shrink-0 place-items-center rounded-full', user ? 'bg-vinho-600 text-white' : 'bg-roxo-600 text-white')}>
        {user ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          user ? 'rounded-tr-sm bg-vinho-600 text-white' : 'rounded-tl-sm bg-white text-grafite-800 ring-1 ring-grafite-200',
        )}
      >
        {children}
      </div>
    </div>
  );
}
