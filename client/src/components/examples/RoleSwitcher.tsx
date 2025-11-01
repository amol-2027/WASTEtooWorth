import { useState } from 'react';
import { RoleSwitcher } from '../RoleSwitcher';

export default function RoleSwitcherExample() {
  const [role, setRole] = useState<"donor" | "ngo" | "volunteer" | "admin">("donor");
  
  return (
    <div className="p-4">
      <RoleSwitcher currentRole={role} onRoleChange={setRole} />
      <p className="mt-4 text-sm text-muted-foreground">Current role: {role}</p>
    </div>
  );
}
