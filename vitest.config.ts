import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

// Configuração separada para os testes: o plugin do TanStack Start não é
// necessário para testar o motor matemático e a lógica do domínio.
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
});
