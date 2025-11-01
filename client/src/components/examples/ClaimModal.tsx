import { useState } from 'react';
import { ClaimModal } from '../ClaimModal';
import { Button } from '@/components/ui/button';

export default function ClaimModalExample() {
  const [open, setOpen] = useState(true);
  
  return (
    <div className="p-4">
      <Button onClick={() => setOpen(true)}>Open Claim Modal</Button>
      <ClaimModal
        open={open}
        onClose={() => setOpen(false)}
        donationTitle="Fresh Vegetable Curry"
        quantity="25 plates"
        pickupAddress="Green Valley Restaurant, 123 Main St"
      />
    </div>
  );
}
