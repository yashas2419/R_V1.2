import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  GraduationCap, 
  BarChart3, 
  Users, 
  Presentation, 
  UserCheck, 
  BookOpen, 
  Calendar, 
  ClipboardCheck, 
  FileText, 
  UserPlus, 
  DollarSign, 
  Video, 
  Bus, 
  FileBarChart, 
  Download,
  Upload,
  LogOut,
  Settings
} from "lucide-react";

const navigation = {
  main: [
    { name: "Dashboard", href: "/", icon: BarChart3, roles: ["admin", "teacher", "student", "non-teaching"] },
  ],
  management: [
    { name: "Students", href: "/students", icon: Users, roles: ["admin", "teacher"] },
    { name: "Teaching Staff", href: "/teachers", icon: Presentation, roles: ["admin"] },
    { name: "Non-Teaching Staff", href: "/non-teaching-staff", icon: UserCheck, roles: ["admin"] },
  ],
  academic: [
    { name: "Courses", href: "/courses", icon: BookOpen, roles: ["admin", "teacher"] },
    { name: "My Courses", href: "/courses", icon: BookOpen, roles: ["student"] },
    { name: "Schedule", href: "/schedule", icon: Calendar, roles: ["admin", "teacher"] },
    { name: "My Timetable", href: "/student/timetable", icon: Calendar, roles: ["student"] },
    { name: "Attendance", href: "/attendance", icon: ClipboardCheck, roles: ["admin", "teacher"] },
    { name: "My Attendance", href: "/student/attendance", icon: ClipboardCheck, roles: ["student"] },
    { name: "Assessments", href: "/assessments", icon: FileText, roles: ["admin", "teacher"] },
    { name: "My Assessments", href: "/student/assessments", icon: FileText, roles: ["student"] },
  ],
  operations: [
    { name: "Admissions", href: "/admissions", icon: UserPlus, roles: ["admin"] },
    // Removed Fees from sidebar
    { name: "Virtual Classes", href: "/virtual-classes", icon: Video, roles: ["admin", "teacher", "student"] },
    { name: "Transport", href: "/transport", icon: Bus, roles: ["admin"] },
  ],
  reports: [
    { name: "Analytics", href: "/analytics", icon: FileBarChart, roles: ["admin", "teacher"] },
    { name: "Attendance Reports", href: "/attendance/reports", icon: FileText, roles: ["admin", "teacher"] },
    { name: "Export Data", href: "/export", icon: Download, roles: ["admin"] },
  ],
};

interface SidebarProps {
  isCollapsed?: boolean;
  onToggle?: () => void;
  onMobileNavigate?: () => void;
}

export function Sidebar({ isCollapsed = false, onMobileNavigate }: SidebarProps) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  if (!user) return null;

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.charAt(0) || '';
    const last = lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase() || 'U';
  };

  const isActive = (href: string) => {
    return location === href || (href !== "/" && location.startsWith(href));
  };

  const hasAccess = (roles: string[]) => {
    return roles.includes(user.role);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleNavClick = () => {
    // Close mobile sidebar on navigation (only on mobile)
    if (onMobileNavigate && window.innerWidth < 1024) {
      onMobileNavigate();
    }
  };

  return (
    <div className={cn(
      "bg-sidebar border-r border-sidebar-border flex flex-col h-full transition-all duration-300 w-64 lg:w-64 relative",
      isCollapsed && "lg:w-16"
    )}>
      {/* Logo and Brand */}
      <div className="p-4 lg:p-6 border-b border-sidebar-border flex-shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          {!isCollapsed && (
            <div>
              <h1 className="font-semibold text-sidebar-foreground text-lg">EduSystem</h1>
              <p className="text-xs text-muted-foreground">School Management</p>
            </div>
          )}
        </div>
      </div>

      {/* User Profile Section */}
      <div className="p-3 lg:p-4 border-b border-sidebar-border flex-shrink-0">
        <div className="flex items-center space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-accent text-accent-foreground text-sm">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate" data-testid="text-user-name">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted-foreground capitalize" data-testid="text-user-role">
                {user.role}
              </p>
            </div>
          )}
          {!isCollapsed && (
            <Button variant="ghost" size="sm" className="p-1 h-8 w-8">
              <Settings className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Navigation Menu - Scrollable */}
      <nav className="flex-1 overflow-y-auto p-3 lg:p-4 space-y-2 min-h-0">
        {/* Main Navigation */}
        <div className="space-y-1">
          {navigation.main.filter(item => hasAccess(item.roles)).map((item) => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive(item.href) ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start h-10",
                  isActive(item.href) && "bg-sidebar-accent text-sidebar-accent-foreground",
                  isCollapsed && "px-2"
                )}
                onClick={handleNavClick}
                data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className={cn("w-5 h-5", !isCollapsed && "mr-3")} />
                {!isCollapsed && <span>{item.name}</span>}
              </Button>
            </Link>
          ))}
        </div>

        {/* Management */}
        {navigation.management.some(item => hasAccess(item.roles)) && (
          <div className="mt-6">
            {!isCollapsed && (
              <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Management
              </p>
            )}
            <div className="space-y-1">
              {navigation.management.filter(item => hasAccess(item.roles)).map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive(item.href) ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start h-10",
                      isActive(item.href) && "bg-sidebar-accent text-sidebar-accent-foreground",
                      isCollapsed && "px-2"
                    )}
                    onClick={handleNavClick}
                    data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className={cn("w-5 h-5", !isCollapsed && "mr-3")} />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Academic */}
        {navigation.academic.some(item => hasAccess(item.roles)) && (
          <div className="mt-6">
            {!isCollapsed && (
              <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Academic
              </p>
            )}
            <div className="space-y-1">
              {navigation.academic.filter(item => hasAccess(item.roles)).map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive(item.href) ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start h-10",
                      isActive(item.href) && "bg-sidebar-accent text-sidebar-accent-foreground",
                      isCollapsed && "px-2"
                    )}
                    onClick={handleNavClick}
                    data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className={cn("w-5 h-5", !isCollapsed && "mr-3")} />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Operations */}
        {navigation.operations.some(item => hasAccess(item.roles)) && (
          <div className="mt-6">
            {!isCollapsed && (
              <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Operations
              </p>
            )}
            <div className="space-y-1">
              {navigation.operations.filter(item => hasAccess(item.roles)).map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive(item.href) ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start h-10",
                      isActive(item.href) && "bg-sidebar-accent text-sidebar-accent-foreground",
                      isCollapsed && "px-2"
                    )}
                    onClick={handleNavClick}
                    data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className={cn("w-5 h-5", !isCollapsed && "mr-3")} />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Reports */}
        {navigation.reports.some(item => hasAccess(item.roles)) && (
          <div className="mt-6">
            {!isCollapsed && (
              <p className="px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Reports
              </p>
            )}
            <div className="space-y-1">
              {navigation.reports.filter(item => hasAccess(item.roles)).map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive(item.href) ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start h-10",
                      isActive(item.href) && "bg-sidebar-accent text-sidebar-accent-foreground",
                      isCollapsed && "px-2"
                    )}
                    onClick={handleNavClick}
                    data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <item.icon className={cn("w-5 h-5", !isCollapsed && "mr-3")} />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Logout - Inside navigation, after reports */}
        <div className="mt-8 pt-4 border-t border-sidebar-border/50">
          <Button
            variant="ghost"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
            className={cn(
              "w-full justify-start h-10 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              isCollapsed && "px-2"
            )}
            data-testid="button-logout"
          >
            <LogOut className={cn("w-5 h-5", !isCollapsed && "mr-3")} />
            {!isCollapsed && <span>{logoutMutation.isPending ? "Logging out..." : "Logout"}</span>}
          </Button>
        </div>
      </nav>
    </div>
  );
}
