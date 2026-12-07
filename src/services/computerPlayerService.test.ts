import { describe, expect, it } from 'vitest';
import { chooseComputerMove } from './computerPlayerService.js';
import { createWordGraph, getDistancesToTarget } from './pathfindingService.js';

const graph = createWordGraph(['cat', 'bat', 'bag', 'big', 'dig', 'dog', 'cot', 'cog', 'hat']);
const random = () => 0.5;

describe('chooseComputerMove', () => {
  it('takes the target when it is one step away', () => {
    const decision = chooseComputerMove({
      graph,
      currentWord: 'dig',
      targetWord: 'dog',
      distancesToTarget: getDistancesToTarget(graph, 'dog'),
      usedWords: new Set(['dig']),
      pointsPool: 5,
      random,
    });
    expect(decision).toMatchObject({ type: 'move', word: 'dog' });
  });

  it('only proposes dictionary words one letter away that are not structurally invalid', () => {
    const decision = chooseComputerMove({
      graph,
      currentWord: 'cat',
      targetWord: 'dig',
      distancesToTarget: getDistancesToTarget(graph, 'dig'),
      usedWords: new Set(['cat']),
      pointsPool: 0,
      random,
    });
    if (decision.type !== 'move') throw new Error('expected the computer to propose a move');
    expect(graph.neighbours('cat')).toContain(decision.word);
  });

  it('skips when the target cannot be reached from the current word', () => {
    const isolated = createWordGraph(['cat', 'bat', 'dog']);
    const decision = chooseComputerMove({
      graph: isolated,
      currentWord: 'cat',
      targetWord: 'dog',
      distancesToTarget: getDistancesToTarget(isolated, 'dog'),
      usedWords: new Set(['cat']),
      pointsPool: 0,
      random,
    });
    expect(decision).toMatchObject({ type: 'skip', reason: 'no-suitable-move' });
  });
});
