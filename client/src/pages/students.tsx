import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StudentForm } from "@/components/forms/student-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Edit, Plus, MoreHorizontal } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface StudentData {
  students: {
    id: string;
    studentId: string;
    grade: string;
    section: string;
    rollNumber: number;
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

export default function Students() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null);

  const { data: students = [], isLoading } = useQuery<StudentData[]>({
    queryKey: ["/api/students"],
    enabled: !!user,
  });

  const createStudentMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/students", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Student created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create student",
        variant: "destructive",
      });
    },
  });

  const columns: ColumnDef<StudentData>[] = [
    {
      accessorKey: "users.firstName",
      header: "Student",
      cell: ({ row }) => {
        const student = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-chart-1/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-chart-1">
                {student.users.firstName.charAt(0)}{student.users.lastName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-card-foreground">
                {student.users.firstName} {student.users.lastName}
              </p>
              <p className="text-xs text-muted-foreground">
                ID: {student.students.studentId}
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
      accessorKey: "students.grade",
      header: "Grade",
      cell: ({ row }) => (
        <div className="text-sm">
          Grade {row.original.students.grade}-{row.original.students.section}
        </div>
      ),
    },
    {
      accessorKey: "students.rollNumber",
      header: "Roll Number",
      cell: ({ row }) => (
        <div className="text-sm">{row.original.students.rollNumber}</div>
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
      accessorKey: "students.isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.students.isActive ? "default" : "secondary"}>
          {row.original.students.isActive ? "Active" : "Inactive"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const student = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${student.students.id}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedStudent(student)} data-testid={`action-view-${student.students.id}`}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedStudent(student)} data-testid={`action-edit-${student.students.id}`}>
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
          title="Students" 
          subtitle="Manage student information and enrollment"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Students</h2>
                <p className="text-muted-foreground">
                  Total: {students.length} students
                </p>
              </div>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-student">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Student
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Student</DialogTitle>
                  </DialogHeader>
                  <StudentForm 
                    onSubmit={(data) => createStudentMutation.mutate(data)}
                    isLoading={createStudentMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Students Table */}
            <div className="bg-card rounded-lg border">
              <div className="p-6">
                <DataTable
                  columns={columns}
                  data={students}
                  searchKey="users.firstName"
                  searchPlaceholder="Search students..."
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
