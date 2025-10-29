import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { Header, HeaderProps } from "./header";

interface LayoutProps extends Omit<HeaderProps, 'onProfileClick'> {
  children: ReactNode;
  onProfileClick?: () => void;
}

export default function Layout({ children, onProfileClick, ...headerProps }: LayoutProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const handleMobileMenuToggle = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  return (
    <div className="flex min-h-screen">
      {/* Mobile sidebar overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 lg:relative lg:translate-x-0 transition-transform duration-300",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <Sidebar onMobileNavigate={() => setIsMobileSidebarOpen(false)} />
      </div>

      <div className="flex-1 lg:ml-0">
        <Header
          {...headerProps}
          onMobileMenuToggle={handleMobileMenuToggle}
          onProfileClick={onProfileClick}
        />
        <main className="p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}