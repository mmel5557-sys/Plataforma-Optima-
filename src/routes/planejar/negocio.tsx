import { createFileRoute } from '@tanstack/react-router';
import { BusinessStep } from '@/features/wizard/steps/BusinessStep';

export const Route = createFileRoute('/planejar/negocio')({ component: BusinessStep });
