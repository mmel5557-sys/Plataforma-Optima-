/**
 * Tipos do motor matemático da OPTIMA.
 *
 * Este módulo NÃO conhece "produtos", "ingredientes" ou "receitas".
 * Ele trabalha apenas com o modelo de Programação Linear genérico:
 *
 *   otimizar   c · x
 *   sujeito a  A x (<=, >=, =) b
 *              x >= 0
 *
 * A tradução do negócio do empreendedor para este formato é feita em
 * outro módulo (model-builder). Essa separação permite testar o Simplex
 * com problemas clássicos da literatura, independentemente da interface.
 */

export type Sense = 'max' | 'min';
export type ConstraintType = '<=' | '>=' | '=';

export interface LPVariable {
  id: string;
  name: string;
  /** Quando verdadeiro, a variável só pode assumir valores inteiros (PLI). */
  integer?: boolean;
}

export interface LPConstraint {
  id: string;
  name: string;
  /** Um coeficiente por variável, na mesma ordem de `variables`. */
  coefficients: number[];
  type: ConstraintType;
  rhs: number;
}

export interface LinearProgram {
  sense: Sense;
  variables: LPVariable[];
  /** Um coeficiente por variável, na mesma ordem de `variables`. */
  objective: number[];
  constraints: LPConstraint[];
}

export type LPStatus = 'optimal' | 'infeasible' | 'unbounded' | 'iteration_limit';

export interface ConstraintResult {
  id: string;
  /** Valor do lado esquerdo (A x) na solução encontrada. */
  lhs: number;
  rhs: number;
  /**
   * Folga (<=) ou excesso (>=): quanto "sobrou" em relação ao limite.
   * Sempre >= 0 numa solução viável. Zero para igualdades.
   */
  slack: number;
  /** A restrição está "apertada" (folga zero) — ela limita a solução. */
  binding: boolean;
  /**
   * Preço-sombra (valor dual): quanto o valor ótimo da função objetivo
   * muda para cada unidade a mais no lado direito (rhs) desta restrição,
   * no sentido original do problema. Válido apenas dentro de uma faixa
   * (análise de sensibilidade) e apenas para o problema contínuo.
   */
  shadowPrice: number;
}

export interface PivotStep {
  phase: 1 | 2;
  /** Índice da coluna que entrou na base. */
  entering: number;
  /** Índice da coluna que saiu da base. */
  leaving: number;
  /** Valor da função objetivo interna (da fase) após o pivoteamento. */
  objective: number;
}

export interface LPSolution {
  status: LPStatus;
  /** Valor da função objetivo no sentido original (lucro, custo...). */
  objectiveValue: number;
  /** Valor de cada variável de decisão. */
  values: number[];
  constraints: ConstraintResult[];
  /**
   * Custo reduzido de cada variável, expresso como "melhoria necessária":
   * quanto o coeficiente da variável na função objetivo precisaria
   * melhorar (aumentar, se max; diminuir, se min) para que valesse a pena
   * produzi-la. Zero para variáveis que já estão na solução.
   */
  reducedCosts: number[];
  iterations: { phase1: number; phase2: number };
  /**
   * Existem outras soluções com o MESMO valor ótimo (múltiplas soluções
   * ótimas). Detectado quando uma variável fora da base tem custo reduzido
   * zero e pode entrar na base mudando o ponto encontrado.
   */
  alternativeOptima: boolean;
  trace?: PivotStep[];
}
