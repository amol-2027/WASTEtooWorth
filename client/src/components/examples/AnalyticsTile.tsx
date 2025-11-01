import { AnalyticsTile } from '../AnalyticsTile';
import { Users, TrendingUp, Leaf } from 'lucide-react';

export default function AnalyticsTileExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl">
      <AnalyticsTile
        icon={Users}
        label="Meals Saved"
        value="2,547"
        change="+12%"
      />
      <AnalyticsTile
        icon={TrendingUp}
        label="Active Donors"
        value="156"
        change="+8%"
      />
      <AnalyticsTile
        icon={Leaf}
        label="CO₂ Avoided"
        value="1.2T"
        change="+15%"
        iconColor="text-tier-1"
      />
    </div>
  );
}
