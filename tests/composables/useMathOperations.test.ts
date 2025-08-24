import { describe, it, expect } from 'vitest';
import { useMathOperations } from '../../composables/useMathOperations';

describe('useMathOperations', () => {
  it('getRandomOperation returns valid operation', () => {
    const { getRandomOperation } = useMathOperations();
    expect(['plus', 'minus', 'multiply', 'divide']).toContain(getRandomOperation(2));
  });

  it('calculateAnswer works for all operations', () => {
    const { calculateAnswer } = useMathOperations();
    expect(calculateAnswer(2, 3, 'plus')).toBe(5);
    expect(calculateAnswer(5, 2, 'minus')).toBe(3);
    expect(calculateAnswer(4, 3, 'multiply')).toBe(12);
    expect(calculateAnswer(6, 2, 'divide')).toBe(3);
  });

  it('getOperationSymbol returns correct symbol', () => {
    const { getOperationSymbol } = useMathOperations();
    expect(getOperationSymbol('plus')).toBe('+');
    expect(getOperationSymbol('minus')).toBe('-');
    expect(getOperationSymbol('multiply')).toBe('×');
    expect(getOperationSymbol('divide')).toBe('÷');
  });

  it('generateMathProblem returns valid problem', () => {
    const { generateMathProblem } = useMathOperations();
    const problem = generateMathProblem({ mathLevel: 1 });
    expect(typeof problem.nr1).toBe('number');
    expect(typeof problem.nr2).toBe('number');
    expect(['plus', 'minus']).toContain(problem.operation);
    expect(typeof problem.answer).toBe('number');
  });

  it('mapOperationToMathOperation maps symbols to operations', () => {
    const { mapOperationToMathOperation } = useMathOperations();
    expect(mapOperationToMathOperation('+')).toBe('plus');
    expect(mapOperationToMathOperation('-')).toBe('minus');
    expect(mapOperationToMathOperation('*')).toBe('multiply');
    expect(mapOperationToMathOperation('/')).toBe('divide');
  });
});
