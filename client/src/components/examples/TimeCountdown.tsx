import { TimeCountdown } from '../TimeCountdown';

export default function TimeCountdownExample() {
  return (
    <div className="flex flex-col gap-4">
      <TimeCountdown hoursRemaining={1} />
      <TimeCountdown hoursRemaining={3} />
      <TimeCountdown hoursRemaining={6} />
    </div>
  );
}
