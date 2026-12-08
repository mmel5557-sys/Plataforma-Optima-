import { createFileRoute } from '@tanstack/react-router';
import { ResourcesStep } from '@/features/wizard/steps/ResourcesStep';

export const Route = createFileRoute('/planejar/recursos')({ component: ResourcesStep });
