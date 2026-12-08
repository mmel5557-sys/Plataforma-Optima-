import { createFileRoute } from '@tanstack/react-router';
import { ReviewStep } from '@/features/wizard/steps/ReviewStep';

export const Route = createFileRoute('/planejar/revisao')({ component: ReviewStep });
