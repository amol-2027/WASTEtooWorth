import { VolunteerTaskCard } from '../VolunteerTaskCard';

export default function VolunteerTaskCardExample() {
  return (
    <div className="max-w-2xl space-y-4">
      <VolunteerTaskCard
        id="1"
        pickupAddress="Green Valley Restaurant, 123 Main St"
        dropoffAddress="Hope Foundation, 456 Oak Ave"
        distance="3.2 km"
        eta="15 min"
        quantity="25 plates"
        tier={1}
        status="available"
      />
    </div>
  );
}
