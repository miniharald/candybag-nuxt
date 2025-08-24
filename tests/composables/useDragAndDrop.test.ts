import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ref } from 'vue';

// Dynamic import for isolation
let useDragAndDrop: typeof import('../../composables/useDragAndDrop').useDragAndDrop;

beforeEach(async () => {
  ({ useDragAndDrop } = await import('../../composables/useDragAndDrop'));
});

describe('useDragAndDrop', () => {
  it('should initialize drag state correctly', () => {
    const drag = useDragAndDrop();
    expect(drag.isDragging.value).toBe(false);
    expect(drag.dragPosition.value).toEqual({ x: 0, y: 0 });
  });

  it('should call onDrop when selectNumber is used', () => {
    const onDrop = vi.fn();
    const drag = useDragAndDrop({ onDrop });
    drag.selectNumber(5, 2, 'targetA');
    expect(onDrop).toHaveBeenCalledWith(5, 2, 'targetA');
  });

  it('should update dragOverTargets on dragEnter/dragLeave', () => {
    const drag = useDragAndDrop();
    drag.onDragEnter({ preventDefault: () => {} } as DragEvent, 'targetA');
    expect(drag.getDragOverState('targetA')).toBe(true);
    drag.onDragLeave({} as DragEvent, 'targetA');
    expect(drag.getDragOverState('targetA')).toBe(false);
  });

  it('should cleanup drag state', () => {
    const drag = useDragAndDrop();
    drag.isDragging.value = true;
    drag.dragPosition.value = { x: 10, y: 20 };
    // Mock document.removeEventListener to avoid ReferenceError
    const origRemoveEventListener = globalThis.document?.removeEventListener;
    globalThis.document = globalThis.document || {};
    globalThis.document.removeEventListener = vi.fn();
    drag.cleanup();
    expect(drag.isDragging.value).toBe(false);
    expect(drag.dragPosition.value).toEqual({ x: 10, y: 20 });
    // Restore original if present
    if (origRemoveEventListener) globalThis.document.removeEventListener = origRemoveEventListener;
  });

  it('should call onDrop on drop event with correct data', () => {
    const onDrop = vi.fn();
    const drag = useDragAndDrop({ onDrop });
    // Simulate drag start
    drag.onDragStart({ dataTransfer: {
      effectAllowed: '',
      setData: vi.fn(),
      setDragImage: vi.fn()
    } } as unknown as DragEvent, 7, 1);
    // Simulate drop
    drag.onDrop({
      preventDefault: () => {},
      stopPropagation: () => {},
      dataTransfer: {
        getData: (type: string) => type === 'application/json' ? JSON.stringify({ number: 7, index: 1 }) : '7',
      }
    } as unknown as DragEvent, 'targetB');
    expect(onDrop).toHaveBeenCalledWith(7, 1, 'targetB');
  });
});
