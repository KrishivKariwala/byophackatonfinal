"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { api } from "@/components/client";
import { useT } from "@/components/I18n";

export function SignOutButton() {
  const { t } = useT();
  const router = useRouter();
  return (
    <button type="button" className="btn-outline mt-6 !min-h-[48px] w-full" onClick={async () => { await api("/api/auth/signout"); router.push("/signin"); router.refresh(); }}>
      <LogOut size={18} aria-hidden="true" />{t("header.switchRole")}
    </button>
  );
}
