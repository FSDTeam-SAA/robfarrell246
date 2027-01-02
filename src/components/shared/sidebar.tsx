"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";

import LogoutModal from "@/components/modals/logout-modal";
import { AssetIcon, MaskIcon } from "@/components/shared/asset-icon";
import { useLogout } from "@/features/Auth/hooks/use-logout";
import { useAccount, useCreditAllowance } from "@/hooks/use-profile";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/ui.store";
import { ROLE_LABELS } from "@/types/user.types";

const SECTIONS = [
  {
    label: "MAIN",
    items: [
      { title: "DASHBOARD", url: "/", icon: "nav-dashboard" },
      { title: "NEW ANALYSIS", url: "/NewAnalysis", icon: "nav-add" },
      { title: "PROJECTS", url: "/Project", icon: "nav-projects" },
    ],
  },
  { label: "FINANCE", items: [{ title: "CREDIT", url: "/Credit", icon: "nav-credit" }] },
  {
    label: "ACCOUNT",
    items: [
      { title: "Help & Support", url: "/HelpSupport", icon: "nav-support" },
      { title: "SETTINGS", url: "/Settings", icon: "nav-settings" },
    ],
  },
];

/** Some links use the lower-case rewrites from next.config.ts; Stripe returns to /payment-… */
const ALIASES: Record<string, string> = {
  "/projects": "/project",
  "/help-support": "/helpsupport",
  "/payment-success": "/credit",
  "/payment-cancel": "/credit",
};

function isActive(pathname: string, url: string) {
  const lower = pathname.toLowerCase();
  const path = ALIASES[lower] ?? lower;
  if (url === "/") return path === "/" || path === "/dashboard";
  const target = url.toLowerCase();
  return path === target || path.startsWith(`${target}/`);
}

const cityBackground = (white: number) => ({
  backgroundImage: `linear-gradient(rgba(255,255,255,${white}), rgba(255,255,255,${white})), url('/assets/images/dashboard_sidebar_bg.png')`,
  backgroundSize: "cover",
  backgroundPosition: "center",
});

const rowClass =
  "flex w-full items-center gap-2 border-y px-4 py-2 text-left text-[14px] leading-[20px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2563EB]";

export function Sidebar() {
  const pathname = usePathname();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const { isMobileSidebarOpen, setMobileSidebarOpen } = useUIStore();
  const { creditBalance, creditAllowance } = useCreditAllowance();
  const { role } = useAccount();
  const { logout } = useLogout();
  const close = () => setMobileSidebarOpen(false);

  const content = (
    <div className="flex h-full w-[280px] select-none flex-col gap-4 bg-white pt-4" style={cityBackground(0.9)}>
      <div className="flex shrink-0 items-center justify-center border-b border-[#CBD5E1] pb-4">
        <Link href="/" aria-label="Go to dashboard overview" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/icons/logo-wide.svg" alt="Vision Before Lease" width={234} height={43} />
        </Link>
        <button
          type="button"
          aria-label="Close menu"
          onClick={close}
          className="absolute right-1 top-1 p-1 text-[#64748B] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Dashboard navigation" className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pb-4">
        {SECTIONS.map((section) => (
          <section key={section.label} className="flex flex-col gap-2" aria-label={section.label}>
            <h2 className="bg-[#F7F9FC33] px-4 py-2 text-[12px] leading-[1.2] text-[#64748B]">{section.label}</h2>
            <ul>
              {section.items.map((item) => {
                const active = isActive(pathname, item.url);
                return (
                  <li key={item.title}>
                    <Link
                      href={item.url}
                      aria-current={active ? "page" : undefined}
                      onClick={close}
                      style={active ? cityBackground(0.8) : undefined}
                      className={cn(
                        rowClass,
                        active
                          ? "border-[#2563EB] text-[#2563EB]"
                          : "border-transparent text-[#475569] hover:text-[#2563EB]",
                      )}
                    >
                      <MaskIcon name={item.icon} />
                      <span className="flex-1 truncate">{item.title}</span>
                      {item.url === "/Credit" && (
                        <span className="rounded-full border-[0.5px] border-[#94A3B8] bg-white/40 px-[5px] py-[2px] text-[8px] font-bold leading-[16px] tracking-[0.1px] text-[#D97706]">
                          {creditBalance} CR
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
            {section.label === "ACCOUNT" && (
              <button
                type="button"
                onClick={() => {
                  close();
                  setLogoutModalOpen(true);
                }}
                className={cn(rowClass, "-mt-2 cursor-pointer border-transparent text-[#DC2626] hover:bg-red-50/60")}
              >
                <AssetIcon name="nav-logout" />
                SIGN OUT
              </button>
            )}
          </section>
        ))}
      </nav>

      <div className="shrink-0 pb-2">
        <div
          className="flex flex-col gap-4 border-y border-[#F59E0B] bg-white p-4"
          style={cityBackground(0.8)}
        >
          <div className="flex items-center gap-1 text-[14px]">
            <AssetIcon name="coin" />
            <span className="font-medium text-[#0F172A]">Credit Balance</span>
            <span className="flex-1 text-right font-bold text-[#F59E0B]">
              {creditBalance}/{creditAllowance}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Credits remaining"
            aria-valuenow={creditBalance}
            aria-valuemin={0}
            aria-valuemax={creditAllowance}
            className="h-3 w-full overflow-hidden rounded-[4px] bg-white"
          >
            <div
              className="h-full rounded-[4px] bg-[#F59E0B] transition-all duration-500"
              style={{ width: `${creditAllowance ? (creditBalance / creditAllowance) * 100 : 0}%` }}
            />
          </div>
          <Link
            href="/Credit"
            onClick={close}
            className="flex items-center justify-center gap-2.5 rounded-[2px] border border-[#E2E8F0] bg-[#F8FAFC] px-8 py-2 text-[14px] font-medium text-[#0F172A] transition hover:bg-white"
          >
            Manage Subscription
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="min-h-[21px] text-[14px] font-medium text-[#F59E0B]">{role && ROLE_LABELS[role]}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[280px] lg:block print:hidden">{content}</aside>

      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={close} />
          <aside className="relative h-dvh w-[280px] shadow-2xl">{content}</aside>
        </div>
      )}

      {logoutModalOpen && (
        <LogoutModal
          isOpen
          onClose={() => setLogoutModalOpen(false)}
          onConfirm={async () => {
            setLogoutModalOpen(false);
            await logout();
          }}
        />
      )}
    </>
  );
}

export default Sidebar;
