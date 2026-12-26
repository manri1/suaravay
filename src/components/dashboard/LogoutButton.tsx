"use client";

import { useTransition } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { logoutSuperAdmin } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LogoutButtonProps {
  className?: string;
  variant?: "ghost" | "outline" | "destructive";
}

export function LogoutButton({
  className,
  variant = "ghost",
}: LogoutButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logoutSuperAdmin();
    });
  }

  return (
    <Button
      type="button"
      variant={variant}
      disabled={isPending}
      onClick={handleLogout}
      className={cn("justify-start gap-2", className)}
    >
      {isPending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      <span>{isPending ? "Keluar..." : "Logout"}</span>
    </Button>
  );
}