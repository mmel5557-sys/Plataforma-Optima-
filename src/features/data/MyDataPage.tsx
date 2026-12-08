import { CheckCircle2, Download, HardDrive, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Page } from '@/app/Page';
import { Badge, Button, Callout, Card, CardBody, CardHeader, PageHeader } from '@/design-system';
import { makeBackup, parseBackup } from '@/domain/schema';
import { HydrationGate } from '@/storage/HydrationGate';
import { hasData, useOptima } from '@/storage/store';

export function MyDataPage() {
  return (
    <Page narrow className="space-y-8">
      <PageHeader eyebrow="Meus dados" title="Onde ficam suas informações" />
      <Callout tone="atencao" title="Seus dados ficam só neste navegador, neste aparelho">
        A OPTIMA não tem servidor nem conta de usuário. O que você cadastra é salvo no armazenamento local do navegador. Isso significa que:
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>não há sincronização entre celular e computador;</li>
          <li>não há cópia na nuvem: limpar os dados do navegador apaga suas informações;</li>
          <li>em uma janela anônima, nada fica salvo depois que você a fecha.</li>
        </ul>
        Para não perder nada, exporte um arquivo de backup de vez em quando.
      </Callout>
      <HydrationGate>
        <DataActions />
      </HydrationGate>
    </Page>
  );
}

function DataActions() {
  const plan = useOptima((s) => s.plan);
  const replacePlan = useOptima((s) => s.replacePlan);
  const reset = useOptima((s) => s.reset);
  const input = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<{ tone: 'erro' | 'ok'; text: string } | null>(null);
  const filled = hasData(plan);

  const exportFile = () => {
    const blob = new Blob([makeBackup(plan)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (plan.businessName || 'meu-negocio').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    a.href = url;
    a.download = `optima-${slug}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ tone: 'ok', text: 'Arquivo de backup baixado. Guarde-o em um lugar seguro (e-mail, nuvem pessoal, pen drive).' });
  };

  const importFile = async (file: File) => {
    if (file.size > 2_000_000) return setMsg({ tone: 'erro', text: 'O arquivo é grande demais para ser um backup da OPTIMA.' });
    const result = parseBackup(await file.text());
    if (!result.ok) return setMsg({ tone: 'erro', text: result.error });
    if (filled && !window.confirm('Importar vai substituir os dados atuais deste navegador. Continuar?')) return;
    replacePlan(result.plan);
    setMsg({
      tone: 'ok',
      text: `Dados importados: ${result.plan.resources.length} recursos e ${result.plan.products.length} produtos. Abra a revisão e calcule de novo para ver os resultados.`,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader icon={<HardDrive />} title="O que está salvo agora" />
        <CardBody>
          {filled ? (
            <p className="flex flex-wrap items-center gap-2 text-sm text-grafite-700">
              <strong>{plan.businessName || 'Planejamento sem nome'}</strong>: {plan.resources.length} recursos e {plan.products.length} produtos.
              {plan.isExample && <Badge tone="atencao">Exemplo com dados fictícios</Badge>}
            </p>
          ) : (
            <p className="text-sm text-grafite-600">Nenhum dado salvo neste navegador.</p>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Backup e transferência" description="Guarde uma cópia em arquivo ou leve seus dados para outro aparelho." />
        <CardBody className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button variant="secundario" onClick={exportFile} disabled={!filled}>
              <Download />
              Exportar meus dados
            </Button>
            <Button variant="secundario" onClick={() => input.current?.click()}>
              <Upload />
              Importar arquivo
            </Button>
            <input
              ref={input}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="Arquivo de backup da OPTIMA"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (f) void importFile(f);
              }}
            />
          </div>
          <p className="text-xs text-grafite-500">O arquivo (.json) contém só os dados que você cadastrou. Ele não é enviado para nenhum lugar.</p>
          {msg &&
            (msg.tone === 'erro' ? (
              <Callout tone="erro">{msg.text}</Callout>
            ) : (
              <p role="status" className="flex items-start gap-2 text-sm font-medium text-sucesso-600">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                {msg.text}
              </p>
            ))}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Apagar tudo" description="Remove os dados e os resultados deste navegador. Não dá para desfazer sem um backup." />
        <CardBody>
          <Button
            variant="fantasma"
            className="text-erro-600"
            disabled={!filled}
            onClick={() => {
              if (!window.confirm('Apagar todos os dados da OPTIMA neste navegador? Essa ação não pode ser desfeita.')) return;
              reset();
              setMsg(null);
            }}
          >
            <Trash2 />
            Apagar meus dados
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
