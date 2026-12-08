import { createFileRoute } from '@tanstack/react-router';
import { WizardStepPage } from '@/features/wizard/WizardStepPage';

export const Route = createFileRoute('/planejar/produtos')({ component: () => <WizardStepPage index={2} /> });
