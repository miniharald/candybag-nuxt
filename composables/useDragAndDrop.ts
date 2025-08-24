import { ref } from 'vue';

export interface DragDropOptions {
  onDrop?: (number: number, index: number, target: string) => void;
  onClear?: (target: string) => void;
  multipleTargets?: boolean;
}

export function useDragAndDrop(options: DragDropOptions = {}) {
  const isDragging = ref(false);
  const dragOffset = ref({ x: 0, y: 0 });
  const dragPosition = ref({ x: 0, y: 0 });
  const dragOverTargets = ref<Record<string, boolean>>({});
  
  let draggedNumber: number | null = null;
  let draggedIndex: number | null = null;
  let dragElement: HTMLElement | null = null;

  function onMouseDown(event: MouseEvent, number: number, index: number) {
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    
    draggedNumber = number;
    draggedIndex = index;
    dragElement = target;
    isDragging.value = true;
    
    dragOffset.value = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
    
    dragPosition.value = {
      x: event.clientX - dragOffset.value.x,
      y: event.clientY - dragOffset.value.y
    };
    
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    
    event.preventDefault();
  }

  function onMouseMove(event: MouseEvent) {
    if (!isDragging.value || !dragElement) return;
    
    dragPosition.value = {
      x: event.clientX - dragOffset.value.x,
      y: event.clientY - dragOffset.value.y
    };
    
    // Check all drop zones
    updateDragOverStates(event);
  }

  function updateDragOverStates(event: MouseEvent) {
    // Reset all drag over states
    Object.keys(dragOverTargets.value).forEach(key => {
      dragOverTargets.value[key] = false;
    });
    
    // Check each drop zone
    const dropZones = document.querySelectorAll('[data-drop-target]');
    dropZones.forEach((zone) => {
      const rect = zone.getBoundingClientRect();
      const isOver = event.clientX >= rect.left && 
                     event.clientX <= rect.right && 
                     event.clientY >= rect.top && 
                     event.clientY <= rect.bottom;
      
      const targetName = zone.getAttribute('data-drop-target');
      if (targetName) {
        dragOverTargets.value[targetName] = isOver;
      }
    });
  }

  function onMouseUp(event: MouseEvent) {
    if (!isDragging.value || draggedNumber === null || draggedIndex === null) {
      cleanup();
      return;
    }
    
    // Find which target we're dropping on
    const dropZones = document.querySelectorAll('[data-drop-target]');
    let dropped = false;
    
    for (const zone of dropZones) {
      const rect = zone.getBoundingClientRect();
      const isOver = event.clientX >= rect.left && 
                     event.clientX <= rect.right && 
                     event.clientY >= rect.top && 
                     event.clientY <= rect.bottom;
      
      if (isOver) {
        const targetName = zone.getAttribute('data-drop-target');
        if (targetName && options.onDrop) {
          options.onDrop(draggedNumber, draggedIndex, targetName);
          dropped = true;
          break;
        }
      }
    }
    
    cleanup();
  }

  function cleanup() {
    isDragging.value = false;
    Object.keys(dragOverTargets.value).forEach(key => {
      dragOverTargets.value[key] = false;
    });
    draggedNumber = null;
    draggedIndex = null;
    dragElement = null;
    
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  }

  // Legacy drag and drop support
  function onDragStart(event: DragEvent, number: number, index: number) {
    draggedNumber = number;
    draggedIndex = index;
    
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', number.toString());
      event.dataTransfer.setData('application/json', JSON.stringify({ number, index }));
      
      const dragElement = event.target as HTMLElement;
      if (dragElement) {
        event.dataTransfer.setDragImage(dragElement, 50, 50);
      }
    }
  }

  function onDragEnd() {
    setTimeout(() => {
      if (draggedNumber !== null) {
        draggedNumber = null;
        draggedIndex = null;
      }
      Object.keys(dragOverTargets.value).forEach(key => {
        dragOverTargets.value[key] = false;
      });
    }, 100);
  }

  function onDragOver(event: DragEvent) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  function onDragEnter(event: DragEvent, targetName: string) {
    event.preventDefault();
    dragOverTargets.value[targetName] = true;
  }

  function onDragLeave(event: DragEvent, targetName: string) {
    dragOverTargets.value[targetName] = false;
  }

  function onDrop(event: DragEvent, targetName: string) {
    event.preventDefault();
    event.stopPropagation();
    dragOverTargets.value[targetName] = false;
    
    let numberToDrop = draggedNumber;
    let indexToDrop = draggedIndex;
    
    if (numberToDrop === null && event.dataTransfer) {
      try {
        const jsonData = event.dataTransfer.getData('application/json');
        if (jsonData) {
          const parsed = JSON.parse(jsonData);
          numberToDrop = parsed.number;
          indexToDrop = parsed.index;
        } else {
          numberToDrop = parseInt(event.dataTransfer.getData('text/plain'));
          // Note: indexToDrop would need to be determined by the parent component
        }
      } catch (e) {
        console.error('Error parsing drop data:', e);
      }
    }
    
    if (numberToDrop !== null && indexToDrop !== null && options.onDrop) {
      options.onDrop(numberToDrop, indexToDrop, targetName);
    }
    
    draggedNumber = null;
    draggedIndex = null;
  }

  function selectNumber(number: number, index: number, targetName?: string) {
    if (options.onDrop && targetName) {
      options.onDrop(number, index, targetName);
    }
  }

  function getDragOverState(targetName: string): boolean {
    return dragOverTargets.value[targetName] || false;
  }

  function getCurrentDraggedNumber(): number | null {
    return draggedNumber;
  }

  return {
    // State
    isDragging,
    dragPosition,
    
    // Mouse events
    onMouseDown,
    onDragStart,
    onDragEnd,
    onDragOver,
    onDragEnter,
    onDragLeave,
    onDrop,
    
    // Utility functions
    selectNumber,
    getDragOverState,
    getCurrentDraggedNumber,
    cleanup
  };
}
