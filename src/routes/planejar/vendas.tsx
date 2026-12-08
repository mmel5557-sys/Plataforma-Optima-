import { createFileRoute } from '@tanstack/react-router';
import { SalesStep } from '@/features/wizard/steps/SalesStep';

export const Route = createFileRoute('/planejar/vendas')({ component: SalesStep });
