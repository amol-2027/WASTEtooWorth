import { useState } from 'react';
import { TopNavBar } from '../TopNavBar';

export default function TopNavBarExample() {
  const [role, setRole] = useState<"donor" | "ngo" | "volunteer" | "admin">("donor");
  
  return (
    <TopNavBar currentRole={role} onRoleChange={setRole} notificationCount={3} />
  );
}
