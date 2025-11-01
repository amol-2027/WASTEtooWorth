import { useState } from "react";
import { Gift, Building2, Truck, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type Role = "donor" | "ngo" | "volunteer" | "admin";

interface RoleSwitcherProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
}

const roles = [
  { id: "donor" as Role, label: "Donor", icon: Gift },
  { id: "ngo" as Role, label: "NGO", icon: Building2 },
  { id: "volunteer" as Role, label: "Volunteer", icon: Truck },
  { id: "admin" as Role, label: "Admin", icon: ShieldCheck },
];

export function RoleSwitcher({ currentRole, onRoleChange }: RoleSwitcherProps) {
  return (
    <div className="flex gap-2 bg-card p-2 rounded-md border border-card-border">
      {roles.map((role) => {
        const Icon = role.icon;
        const isActive = currentRole === role.id;
        
        return (
          <Button
            key={role.id}
            size="sm"
            variant={isActive ? "default" : "ghost"}
            onClick={() => onRoleChange(role.id)}
            className="gap-2"
            data-testid={`button-role-${role.id}`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{role.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
