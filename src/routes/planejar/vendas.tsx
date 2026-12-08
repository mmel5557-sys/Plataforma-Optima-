import { createFileRoute } from '@tanstack/react-router';
import { WizardStepPage } from '@/features/wizard/WizardStepPage';

export const Route = createFileRoute('/planejar/vendas')({ component: () => <WizardStepPage index={3} /> });
