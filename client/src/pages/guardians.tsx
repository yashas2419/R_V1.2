import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { GuardianForm } from "@/components/forms/guardian-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Edit, Plus, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface GuardianData {
  guardians: {
    id: string;
    relationship: string;
    occupation?: string;
    workAddress?: string;
    isActive: boolean;
  };
  users: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
}

export default function Guardians() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedGuardian, setSelectedGuardian] = useState<GuardianData | null>(null);

  const { data: guardians = [], isLoading } = useQuery<GuardianData[]>({
    queryKey: ["/api/guardians"],
    enabled: !!user,
  });

  const createGuardianMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/guardians", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/guardians"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Guardian created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create guardian",
        variant: "destructive",
      });
    },
  });

  const columns: ColumnDef<GuardianData>[] = [
    {
      accessorKey: "users.firstName",
      header: "Guardian",
      cell: ({ row }) => {
        const guardian = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-chart-3/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-chart-3">
                {guardian.users.firstName.charAt(0)}{guardian.users.lastName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-card-foreground">
                {guardian.users.firstName} {guardian.users.lastName}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {guardian.guardians.relationship}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "users.email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-sm">{row.original.users.email}</div>
      ),
    },
    {
      accessorKey: "users.phone",
      header: "Phone",
      cell: ({ row }) => (
        <div className="text-sm">{row.original.users.phone || "N/A"}</div>
      ),
    },
    {
      accessorKey: "guardians.occupation",
      header: "Occupation",
      cell: ({ row }) => (
        <div className="text-sm">{row.original.guardians.occupation || "N/A"}</div>
      ),
    },
    {
      accessorKey: "guardians.workAddress",
      header: "Work Address",
      cell: ({ row }) => (
        <div className="text-sm max-w-xs truncate" title={row.original.guardians.workAddress}>
          {row.original.guardians.workAddress || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "guardians.isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.guardians.isActive ? "default" : "secondary"}>
          {row.original.guardians.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const guardian = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${guardian.guardians.id}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedGuardian(guardian)} data-testid={`action-view-${guardian.guardians.id}`}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedGuardian(guardian)} data-testid={`action-edit-${guardian.guardians.id}`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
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
        <Sidebar isCollapsed={isSidebarCollapsed} />
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        <Header 
          title="Guardians" 
          subtitle="Manage student guardians and parents"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Guardians</h2>
                <p className="text-muted-foreground">
                  Total: {guardians.length} guardians
                </p>
              </div>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-guardian">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Guardian
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Guardian</DialogTitle>
                  </DialogHeader>
                  <GuardianForm 
                    onSubmit={(data) => createGuardianMutation.mutate(data)}
                    isLoading={createGuardianMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Guardians Table */}
            <div className="bg-card rounded-lg border">
              <div className="p-6">
                <DataTable
                  columns={columns}
                  data={guardians}
                  searchKey="users.firstName"
                  searchPlaceholder="Search guardians..."
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
