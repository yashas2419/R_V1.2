import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Menu, Search, Bell, Moon, Sun, Settings, User } from "lucide-react";

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onMobileMenuToggle?: () => void;
  onProfileClick?: () => void;
}

export function Header({ title, subtitle, onMobileMenuToggle, onProfileClick }: HeaderProps) {
  const { user, logoutMutation } = useAuth();
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });
  const [searchQuery, setSearchQuery] = useState("");

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    document.documentElement.classList.toggle('dark', newIsDark);
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <header className="bg-card border-b border-border px-4 sm:px-6 py-4 sm:py-4 flex items-center justify-between min-w-0 w-full">
      <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1 mr-2">
        <Button
          variant="ghost"
          size="sm"
          className="lg:hidden p-2.5 flex-shrink-0"
          onClick={onMobileMenuToggle}
          data-testid="button-mobile-menu"
        >
          <Menu className="h-6 w-6" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-base sm:text-lg md:text-xl font-semibold text-card-foreground truncate" data-testid="text-page-title">{title}</h1>
          {subtitle && (
            <p className="text-sm sm:text-sm text-muted-foreground truncate hidden sm:block" data-testid="text-page-subtitle">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-2 md:space-x-4 flex-shrink-0">
        {/* Search - Hidden on small screens */}
        <div className="relative hidden lg:block">
          <Input
            type="text"
            placeholder="Search students, teachers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-48 xl:w-60 pl-10"
            data-testid="input-search"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="sm" className="relative p-2 sm:p-2 flex-shrink-0 h-10 w-10" data-testid="button-notifications">
          <Bell className="h-5 w-5" />
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 h-4 w-4 sm:h-4 sm:w-4 flex items-center justify-center p-0 text-xs"
            data-testid="badge-notification-count"
          >
            3
          </Badge>
        </Button>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleTheme}
          className="p-2 sm:p-2 flex-shrink-0 h-10 w-10"
          data-testid="button-theme-toggle"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        {/* Profile Dropdown */}
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-10 w-10 rounded-full p-0 flex-shrink-0" data-testid="button-profile-menu">
                <Avatar className="h-8 w-8 sm:h-8 sm:w-8">
                  <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                    {getInitials(user.firstName, user.lastName)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="flex items-center justify-start gap-2 p-2">
                <div className="flex flex-col space-y-1 leading-none">
                  <p className="font-medium text-sm" data-testid="text-profile-name">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="w-[200px] truncate text-xs text-muted-foreground" data-testid="text-profile-email">
                    {user.email}
                  </p>
                </div>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onProfileClick} data-testid="menu-profile">
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem data-testid="menu-settings">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                data-testid="menu-logout"
              >
                <span>{logoutMutation.isPending ? "Logging out..." : "Log out"}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
