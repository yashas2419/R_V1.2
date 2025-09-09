import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TeacherForm } from "@/components/forms/teacher-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Edit, Plus, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface TeacherData {
  teachers: {
    id: string;
    teacherId: string;
    qualification?: string;
    experience?: number;
    specialization?: string;
    salary?: number;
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

export default function Teachers() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherData | null>(null);

  const { data: teachers = [], isLoading } = useQuery<TeacherData[]>({
    queryKey: ["/api/teachers"],
    enabled: !!user,
  });

  const createTeacherMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/teachers", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/teachers"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Teacher created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create teacher",
        variant: "destructive",
      });
    },
  });

  const columns: ColumnDef<TeacherData>[] = [
    {
      accessorKey: "users.firstName",
      header: "Teacher",
      cell: ({ row }) => {
        const teacher = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-chart-2/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-chart-2">
                {teacher.users.firstName.charAt(0)}{teacher.users.lastName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-card-foreground">
                {teacher.users.firstName} {teacher.users.lastName}
              </p>
              <p className="text-xs text-muted-foreground">
                ID: {teacher.teachers.teacherId}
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
      accessorKey: "teachers.specialization",
      header: "Specialization",
      cell: ({ row }) => (
        <div className="text-sm">{row.original.teachers.specialization || "N/A"}</div>
      ),
    },
    {
      accessorKey: "teachers.experience",
      header: "Experience",
      cell: ({ row }) => (
        <div className="text-sm">
          {row.original.teachers.experience ? `${row.original.teachers.experience} years` : "N/A"}
        </div>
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
      accessorKey: "teachers.isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.teachers.isActive ? "default" : "secondary"}>
          {row.original.teachers.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const teacher = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${teacher.teachers.id}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedTeacher(teacher)} data-testid={`action-view-${teacher.teachers.id}`}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedTeacher(teacher)} data-testid={`action-edit-${teacher.teachers.id}`}>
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
          title="Teachers" 
          subtitle="Manage teaching staff and faculty"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Teachers</h2>
                <p className="text-muted-foreground">
                  Total: {teachers.length} teachers
                </p>
              </div>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-teacher">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Teacher
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Teacher</DialogTitle>
                  </DialogHeader>
                  <TeacherForm 
                    onSubmit={(data) => createTeacherMutation.mutate(data)}
                    isLoading={createTeacherMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Teachers Table */}
            <div className="bg-card rounded-lg border">
              <div className="p-6">
                <DataTable
                  columns={columns}
                  data={teachers}
                  searchKey="users.firstName"
                  searchPlaceholder="Search teachers..."
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
