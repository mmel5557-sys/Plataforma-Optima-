import { createFileRoute } from '@tanstack/react-router';
import { ObjectiveStep } from '@/features/wizard/steps/ObjectiveStep';

export const Route = createFileRoute('/planejar/objetivo')({ component: ObjectiveStep });
