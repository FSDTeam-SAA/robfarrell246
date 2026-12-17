"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, ChevronDown, LogOut, Menu, User } from "lucide-react";
import { toast } from "sonner";

import LogoutModal from "@/components/modals/logout-modal";
import NotificationModal from "@/components/modals/notification-modal";
import { AssetIcon, MaskIcon } from "@/components/shared/asset-icon";
import { useLogout } from "@/features/Auth/hooks/use-logout";
import { useGreeting } from "@/hooks/use-greeting";
import { useAccount, useCreditBalance } from "@/hooks/use-profile";
import { useUIStore } from "@/store/ui.store";

type NavbarProps = {
  title?: string;
  description?: string;
};

const menuItem =
  "flex w-full items-center gap-2 px-6 py-3 text-left text-[14px] text-[#475569] transition hover:bg-[#F1F5F9] cursor-pointer";

export function Navbar({ title, description }: NavbarProps) {
  const pathname = usePathname();
  const { isMobileSidebarOpen, setMobileSidebarOpen } = useUIStore();
  const account = useAccount();
  const { creditBalance } = useCreditBalance();
  const { logout } = useLogout();
  const greet = useGreeting();
  const userName = account.name ?? "Account";
  const userEmail = account.email ?? "";
  const userImage = account.image ?? "/assets/images/no-user.jpeg";
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Dynamic titles matching the page context
  let displayTitle = title;
  let displayDesc = description;

  if (!displayTitle) {
    if (pathname.toLowerCase().includes("settings")) {
      displayTitle = "Account & Platform Settings";
      displayDesc = displayDesc || "Configure profile metadata, security authentication, and automated notifications.";
    } else if (/credit|payment/i.test(pathname)) {
      displayTitle = "AI Credits & Wallet";
      displayDesc = displayDesc || greet;
    } else if (/^\/project\/.+/i.test(pathname) || pathname.toLowerCase().startsWith("/newanalysis")) {
      // Project workspace: the Figma top bar carries no page title.
      displayTitle = " ";
      displayDesc = " ";
    } else if (pathname.toLowerCase().includes("project")) {
      displayTitle = "Commercial Property Analyses";
      displayDesc = displayDesc || "Manage feasibility studies, photorealistic concept visualizations, and tenant pitch dossiers.";
    } else if (pathname.toLowerCase().includes("help")) {
      displayTitle = "Help & Support";
      displayDesc = displayDesc || "Find answers, learn how Vision Before Lease works, or contact our commercial advisory support team.";
    } else {
      displayTitle = "Overview";
      displayDesc = displayDesc || greet;
    }
  }

  const closeMenu = () => setProfileMenuOpen(false);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-white px-4 py-3 sm:px-6 print:hidden">
        <div className="flex min-h-[54px] w-full items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(!isMobileSidebarOpen)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#E2E8F0] bg-white text-[#0F172A] lg:hidden"
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden min-w-0 flex-col gap-1 sm:flex xl:gap-2">
              <h1 className="truncate text-[20px] font-bold leading-[1.22] text-[#0F172A] xl:text-[24px]">
                {displayTitle}
              </h1>
              {displayDesc && (
                <p className="truncate text-[14px] leading-[1.22] text-[#475569] xl:text-[16px]">{displayDesc}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <NotificationModal />

            <Link
              href="/Credit"
              className="flex h-11 items-center gap-1 rounded-[4px] border border-[#D97706] bg-white px-3 text-[14px] font-medium text-[#F59E0B] transition hover:bg-[#FFFBEB] sm:px-4"
            >
              <AssetIcon name="coin" />
              {creditBalance}
              <span className="hidden md:inline">Credit Balance</span>
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                className="flex items-center gap-2 rounded-[4px] border border-[#E2E8F0] bg-white p-1 text-left transition hover:bg-[#F8FAFC] md:w-[219px] md:px-4 md:py-2 cursor-pointer"
              >
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full">
                  <Image src={userImage} alt="" unoptimized fill sizes="36px" className="object-cover" />
                </span>
                <span className="hidden min-w-0 flex-1 flex-col gap-1 md:flex">
                  <span className="truncate text-[14px] font-medium leading-none text-[#0F172A]">{userName}</span>
                  <span className="truncate text-[12px] leading-[1.2] text-[#64748B]">{userEmail}</span>
                </span>
                <ChevronDown className="hidden h-4 w-4 shrink-0 text-[#475569] md:block" aria-hidden="true" />
              </button>

              {profileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={closeMenu} />
                  <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[260px] rounded-[8px] bg-white py-3 shadow-[0_8px_30px_rgba(15,23,42,0.18)]">
                    <Link href="/Settings?tab=profile" onClick={closeMenu} className={menuItem}>
                      <User className="h-[18px] w-[18px] fill-current" aria-hidden="true" />
                      Profile
                    </Link>
                    <Link href="/Settings?tab=security" onClick={closeMenu} className={menuItem}>
                      <MaskIcon name="nav-settings" size={18} />
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        toast.info("The tenant dashboard is coming soon.");
                      }}
                      className={menuItem}
                    >
                      <ArrowLeftRight className="h-[18px] w-[18px]" aria-hidden="true" />
                      Switch To Tenant
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        setLogoutModalOpen(true);
                      }}
                      className={`${menuItem} text-[#DC2626]`}
                    >
                      <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
                      Log Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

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

export default Navbar;
