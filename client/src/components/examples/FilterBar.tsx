import { useState } from 'react';
import { FilterBar } from '../FilterBar';

export default function FilterBarExample() {
  const [view, setView] = useState<"grid" | "map">("grid");
  
  return (
    <FilterBar currentView={view} onViewChange={setView} />
  );
}
