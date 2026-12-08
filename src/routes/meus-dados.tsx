import { createFileRoute } from '@tanstack/react-router';
import { Download, HardDrive, Trash2, Upload } from 'lucide-react';
import { Page } from '@/app/Page';
import { Badge, Button, Callout, Card, CardBody, CardHeader, PageHeader } from '@/design-system';

export const Route = createFileRoute('/meus-dados')({ component: MyData });

function MyData() {
  return (
    <Page narrow className="space-y-8">
      <PageHeader eyebrow="Meus dados" title="Onde ficam suas informações" />
      <Callout tone="atencao" title="Seus dados ficam só neste navegador, neste aparelho">
        A OPTIMA não tem servidor nem conta de usuário. O que você cadastra é salvo no armazenamento local do
        navegador. Isso significa que:
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>não há sincronização entre celular e computador;</li>
          <li>não há cópia na nuvem: limpar os dados do navegador apaga suas informações;</li>
          <li>em uma janela anônima, nada fica salvo depois que você a fecha.</li>
        </ul>
      </Callout>
      <Card>
        <CardHeader
          icon={<HardDrive />}
          title="Backup e transferência"
          description="Guarde uma cópia em arquivo ou leve seus dados para outro aparelho."
          action={<Badge tone="atencao">Em desenvolvimento</Badge>}
        />
        <CardBody className="flex flex-col gap-3 sm:flex-row">
          <Button variant="secundario" disabled>
            <Download />
            Exportar meus dados
          </Button>
          <Button variant="secundario" disabled>
            <Upload />
            Importar arquivo
          </Button>
          <Button variant="fantasma" disabled className="sm:ml-auto">
            <Trash2 />
            Apagar tudo
          </Button>
        </CardBody>
      </Card>
    </Page>
  );
}
