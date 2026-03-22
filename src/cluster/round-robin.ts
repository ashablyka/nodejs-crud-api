export const createRoundRobinIterator = <T>(getItems: () => T[]) => {
  let currentIndex = 0;

  return {
    next(): T | null {
      const items = getItems();
      if (items.length === 0) return null;
      if (currentIndex >= items.length) currentIndex = 0;
      return items[currentIndex++]!;
    },
  };
};
