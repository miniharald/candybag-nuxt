import { ref, type Ref } from 'vue';

export type MathOperation = 'plus' | 'minus' | 'multiply' | 'divide';

export interface MathProblem {
  nr1: number;
  nr2: number;
  operation: MathOperation;
  answer: number;
}

export interface MathGenerationOptions {
  mathLevel: number;
  includeMultiplication?: boolean;
  includeDivision?: boolean;
  maxNumber?: number;
  maxMultiplyNumber?: number;
}

export function useMathOperations() {
  
  function getRandomOperation(level: number): MathOperation {
    if (level >= 2) {
      const operations: MathOperation[] = ['plus', 'minus', 'multiply', 'divide'];
      const randomIndex = Math.floor(Math.random() * operations.length);
      return operations[randomIndex]!;
    }
    return Math.random() < 0.5 ? 'plus' : 'minus';
  }

  function calculateAnswer(nr1: number, nr2: number, operation: MathOperation): number {
    switch (operation) {
      case 'plus':
        return nr1 + nr2;
      case 'minus':
        return nr1 - nr2;
      case 'multiply':
        return nr1 * nr2;
      case 'divide':
        return nr1 / nr2;
      default:
        return nr1 + nr2;
    }
  }

  function getOperationSymbol(operation: MathOperation): string {
    switch (operation) {
      case 'plus':
        return '+';
      case 'minus':
        return '-';
      case 'multiply':
        return '×';
      case 'divide':
        return '÷';
      default:
        return '+';
    }
  }

  function generateProblemNumbers(operation: MathOperation, options: MathGenerationOptions = { mathLevel: 1 }): { nr1: number; nr2: number } {
    const { mathLevel, maxNumber = 10, maxMultiplyNumber = 9 } = options;
    
    // Use different number ranges based on level and operation
    // Level 1: 1-10 for all operations
    // Level 2: 10-99 (2-digit) for addition/subtraction, original limits for multiply/divide
    // Level 3: 100-999 (3-digit) for addition/subtraction, 
    //          1-digit * 2-digit for multiplication,
    //          2-digit ÷ 1-digit for division
    let minNumber = 1;
    let levelMaxNumber = maxNumber;

    if (operation === 'plus' || operation === 'minus') {
      if (mathLevel === 2) {
        minNumber = 10;   // 2-digit min
        levelMaxNumber = 99;  // 2-digit max
      } else if (mathLevel >= 3) {
        minNumber = 100;  // 3-digit min
        levelMaxNumber = 999; // 3-digit max
      }
    }
    
    // Keep multiplication and division at their original level
    const levelMaxMultiplyNumber = maxMultiplyNumber;
    
    switch (operation) {
      case 'multiply':
        if (mathLevel >= 3) {
          // For level 3 multiplication: one 2-digit number and one 1-digit number
          if (Math.random() > 0.5) {
            return {
              nr1: Math.floor(Math.random() * 90) + 10, // 10-99 (2-digit)
              nr2: Math.floor(Math.random() * 9) + 1    // 1-9 (1-digit)
            };
          } else {
            return {
              nr1: Math.floor(Math.random() * 9) + 1,   // 1-9 (1-digit)
              nr2: Math.floor(Math.random() * 90) + 10  // 10-99 (2-digit)
            };
          }
        } else {
          // For levels 1-2, use smaller numbers
          return {
            nr1: Math.floor(Math.random() * maxMultiplyNumber + 1),
            nr2: Math.floor(Math.random() * maxMultiplyNumber + 1)
          };
        }

      case 'divide':
        if (mathLevel >= 3) {
          // For level 3 division: 2-digit number ÷ 1-digit number
          const divisor = Math.floor(Math.random() * 9) + 1; // 1-9 (1-digit)
          
          // Calculate a quotient that will give a 2-digit dividend
          const maxQuotient = 99 / Math.max(1, divisor);
          const minQuotient = 10 / Math.max(1, divisor);
          const quotient = Math.floor(Math.random() * (maxQuotient - minQuotient + 1)) + minQuotient;
          
          // Ensure the dividend is a 2-digit number
          const dividend = divisor * Math.floor(quotient);
          
          return {
            nr1: dividend, // 2-digit dividend
            nr2: divisor   // 1-digit divisor
          };
        } else {
          // For levels 1-2, use original logic
          const divisor = Math.floor(Math.random() * maxMultiplyNumber + 1);
          const quotient = Math.floor(Math.random() * maxMultiplyNumber + 1);
          return {
            nr1: divisor * quotient,
            nr2: divisor
          };
        }

      case 'minus':
        // For subtraction, ensure positive result
        let nr1: number, nr2: number;
        do {
          nr1 = Math.floor(Math.random() * (levelMaxNumber - minNumber + 1)) + minNumber;
          nr2 = Math.floor(Math.random() * (levelMaxNumber - minNumber + 1)) + minNumber;
        } while (nr1 <= nr2);
        return { nr1, nr2 };

      case 'plus':
      default:
        // For addition, use level-appropriate range
        return {
          nr1: Math.floor(Math.random() * (levelMaxNumber - minNumber + 1)) + minNumber,
          nr2: Math.floor(Math.random() * (levelMaxNumber - minNumber + 1)) + minNumber
        };
    }
  }

  function generateMathProblem(options: MathGenerationOptions): MathProblem {
    const operation = getRandomOperation(options.mathLevel);
    const { nr1, nr2 } = generateProblemNumbers(operation, options);
    const answer = calculateAnswer(nr1, nr2, operation);

    return {
      nr1,
      nr2,
      operation,
      answer
    };
  }

  function generateWrongAnswers(correctAnswer: number, count: number = 3): number[] {
    const wrongAnswers: number[] = [];
    const usedNumbers = new Set([correctAnswer]);
    
    const answerMagnitude = String(correctAnswer).length;
    const variationBase = Math.max(10, Math.floor(correctAnswer * 0.2));
    const maxVariation = Math.min(100, variationBase);

    while (wrongAnswers.length < count) {
      // Generate numbers around the correct answer
      const variation = Math.floor(Math.random() * maxVariation * 2) - maxVariation;
      let wrongAnswer = correctAnswer + variation;
      
      // Ensure positive numbers and avoid duplicates
      if (wrongAnswer > 0 && !usedNumbers.has(wrongAnswer)) {
        wrongAnswers.push(wrongAnswer);
        usedNumbers.add(wrongAnswer);
      }
    }

    return wrongAnswers;
  }

  function createNumberSet(correctAnswer: number, totalNumbers: number = 5): number[] {
    const wrongAnswers = generateWrongAnswers(correctAnswer, totalNumbers - 1);
    const allNumbers = [correctAnswer, ...wrongAnswers];
    
    for (let i = allNumbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = allNumbers[i]!;
      allNumbers[i] = allNumbers[j]!;
      allNumbers[j] = temp;
    }
    
    return allNumbers;
  }

  function mapOperationToMathOperation(operation: string): MathOperation {
  switch (operation) {
    case '+': return 'plus';
    case '-': return 'minus';
    case '*': return 'multiply';
    case '/': return 'divide';
    default: return 'plus';
  }
}

  return {
    getRandomOperation,
    calculateAnswer,
    getOperationSymbol,
    generateProblemNumbers,
    generateMathProblem,
    generateWrongAnswers,
    createNumberSet,
    mapOperationToMathOperation
  };
}
