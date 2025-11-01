import { TierBadge } from '../TierBadge';

export default function TierBadgeExample() {
  return (
    <div className="flex gap-4">
      <TierBadge tier={1} />
      <TierBadge tier={2} />
      <TierBadge tier={3} />
    </div>
  );
}
