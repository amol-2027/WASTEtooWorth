import { DonationCard } from '../DonationCard';

export default function DonationCardExample() {
  return (
    <div className="max-w-sm">
      <DonationCard
        id="1"
        title="Fresh Vegetable Curry"
        tier={1}
        quantity="25 plates"
        hoursRemaining={2}
        distance="1.5 km"
        donorName="Green Valley Restaurant"
        isDonorVerified={true}
        status="available"
        isVeg={true}
        pickupWindow="Today 6-8 PM"
        userRole="ngo"
      />
    </div>
  );
}
