import { createFileRoute } from '@tanstack/react-router';
import { ResultsPage } from '@/features/results/ResultsPage';

export const Route = createFileRoute('/resultados')({ component: ResultsPage });
