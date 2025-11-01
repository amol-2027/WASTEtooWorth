import { useState } from 'react';
import { AddDonationModal } from '../AddDonationModal';
import { Button } from '@/components/ui/button';

export default function AddDonationModalExample() {
  const [open, setOpen] = useState(true);
  
  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Modal</Button>
      <AddDonationModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
