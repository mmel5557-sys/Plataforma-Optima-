import { createFileRoute } from '@tanstack/react-router';
import { ProductsStep } from '@/features/wizard/steps/ProductsStep';

export const Route = createFileRoute('/planejar/produtos')({ component: ProductsStep });
