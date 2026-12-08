import { createFileRoute } from '@tanstack/react-router';
import { MyDataPage } from '@/features/data/MyDataPage';

export const Route = createFileRoute('/meus-dados')({ component: MyDataPage });
