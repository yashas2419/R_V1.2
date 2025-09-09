import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { CalendarIcon, FileText, Plus, Eye, Edit, MoreHorizontal, Clock, Users, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface Assessment {
  id: string;
  title: string;
  courseId: string;
  teacherId: string;
  grade: string;
  section: string;
  maxMarks: number;
  dateScheduled: string;
  duration: number;
  description?: string;
  isActive: boolean;
}

interface Course {
  id: string;
  name: string;
  code: string;
  grade: string;
}

interface Teacher {
  teachers: {
    id: string;
    teacherId: string;
  };
  users: {
    firstName: string;
    lastName: string;
  };
}

const assessmentFormSchema = z.object({
  title: z.string().min(1, "Assessment title is required"),
  courseId: z.string().min(1, "Course is required"),
  teacherId: z.string().optional(),
  grade: z.enum(["9", "10", "11", "12"]),
  section: z.enum(["A", "B", "C", "D"]),
  maxMarks: z.number().min(1, "Maximum marks must be at least 1"),
  dateScheduled: z.date({
    required_error: "Scheduled date is required",
  }),
  duration: z.number().min(1, "Duration must be at least 1 minute"),
  description: z.string().optional(),
});

type AssessmentFormData = z.infer<typeof assessmentFormSchema>;

function AssessmentForm({ onSubmit, isLoading = false, initialData }: {
  onSubmit: (data: AssessmentFormData) => void;
  isLoading?: boolean;
  initialData?: Partial<AssessmentFormData>;
}) {
  const [dateOpen, setDateOpen] = useState(false);
  const { user } = useAuth();
  
  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: teachers = [] } = useQuery<Teacher[]>({
    queryKey: ["/api/teachers"],
  });

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      title: "",
      courseId: "",
      teacherId: user?.role === "teacher" ? user.id : "",
      grade: "9",
      section: "A",
      maxMarks: 100,
      dateScheduled: new Date(),
      duration: 60,
      description: "",
      ...initialData,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Assessment Title *</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Enter assessment title" 
                  data-testid="input-title"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="courseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-course">
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        {course.name} ({course.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {user?.role === "admin" && (
            <FormField
              control={form.control}
              name="teacherId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Teacher</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-teacher">
                        <SelectValue placeholder="Select teacher" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.teachers.id} value={teacher.teachers.id}>
                          {teacher.users.firstName} {teacher.users.lastName} - {teacher.teachers.teacherId}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="grade"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Grade *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-grade">
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="9">Grade 9</SelectItem>
                    <SelectItem value="10">Grade 10</SelectItem>
                    <SelectItem value="11">Grade 11</SelectItem>
                    <SelectItem value="12">Grade 12</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="section"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Section *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-section">
                      <SelectValue placeholder="Select section" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="A">Section A</SelectItem>
                    <SelectItem value="B">Section B</SelectItem>
                    <SelectItem value="C">Section C</SelectItem>
                    <SelectItem value="D">Section D</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="maxMarks"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Maximum Marks *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Enter max marks" 
                    data-testid="input-maxMarks"
                    {...field} 
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="duration"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Duration (minutes) *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Duration in minutes" 
                    data-testid="input-duration"
                    {...field} 
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dateScheduled"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Scheduled Date *</FormLabel>
                <Popover open={dateOpen} onOpenChange={setDateOpen}>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "pl-3 text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                        data-testid="button-date-picker"
                      >
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                        setDateOpen(false);
                      }}
                      disabled={(date) =>
                        date < new Date()
                      }
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter assessment description" 
                  data-testid="textarea-description"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="outline" data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading}
            data-testid="button-submit-assessment"
          >
            {isLoading ? "Creating..." : "Create Assessment"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default function Assessments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null);

  const { data: assessments = [], isLoading } = useQuery<Assessment[]>({
    queryKey: ["/api/assessments"],
    enabled: !!user,
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async (data: AssessmentFormData) => {
      const res = await apiRequest("POST", "/api/assessments", {
        ...data,
        dateScheduled: data.dateScheduled.toISOString(),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Assessment created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create assessment",
        variant: "destructive",
      });
    },
  });

  const getCourseName = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    return course ? `${course.name} (${course.code})` : "Unknown Course";
  };

  const getStatusBadge = (dateScheduled: string) => {
    const now = new Date();
    const scheduledDate = new Date(dateScheduled);
    
    if (scheduledDate > now) {
      return <Badge variant="secondary" className="bg-chart-3/10 text-chart-3 border-chart-3/20">Upcoming</Badge>;
    } else if (scheduledDate.toDateString() === now.toDateString()) {
      return <Badge variant="default" className="bg-chart-1/10 text-chart-1 border-chart-1/20">Today</Badge>;
    } else {
      return <Badge variant="outline">Completed</Badge>;
    }
  };

  const columns: ColumnDef<Assessment>[] = [
    {
      accessorKey: "title",
      header: "Assessment",
      cell: ({ row }) => {
        const assessment = row.original;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-chart-5/10 rounded-full flex items-center justify-center">
              <FileText className="w-4 h-4 text-chart-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-card-foreground">{assessment.title}</p>
              <p className="text-xs text-muted-foreground">
                Grade {assessment.grade}-{assessment.section}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "courseId",
      header: "Course",
      cell: ({ row }) => (
        <div className="text-sm">{getCourseName(row.original.courseId)}</div>
      ),
    },
    {
      accessorKey: "maxMarks",
      header: "Max Marks",
      cell: ({ row }) => (
        <div className="text-sm font-semibold">{row.original.maxMarks}</div>
      ),
    },
    {
      accessorKey: "duration",
      header: "Duration",
      cell: ({ row }) => (
        <div className="text-sm">{row.original.duration} min</div>
      ),
    },
    {
      accessorKey: "dateScheduled",
      header: "Scheduled Date",
      cell: ({ row }) => (
        <div className="text-sm">
          {format(new Date(row.original.dateScheduled), "MMM dd, yyyy")}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => getStatusBadge(row.original.dateScheduled),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const assessment = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${assessment.id}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSelectedAssessment(assessment)} data-testid={`action-view-${assessment.id}`}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSelectedAssessment(assessment)} data-testid={`action-edit-${assessment.id}`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // Calculate assessment statistics
  const totalAssessments = assessments.length;
  const upcomingAssessments = assessments.filter(assessment => 
    new Date(assessment.dateScheduled) > new Date()
  ).length;
  const todayAssessments = assessments.filter(assessment => 
    new Date(assessment.dateScheduled).toDateString() === new Date().toDateString()
  ).length;
  const completedAssessments = assessments.filter(assessment => 
    new Date(assessment.dateScheduled) < new Date() && 
    new Date(assessment.dateScheduled).toDateString() !== new Date().toDateString()
  ).length;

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
          title="Assessments" 
          subtitle="Manage exams, tests, and evaluations"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Assessments</h2>
                <p className="text-muted-foreground">
                  Total: {totalAssessments} assessments
                </p>
              </div>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-assessment">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Assessment
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Create New Assessment</DialogTitle>
                  </DialogHeader>
                  <AssessmentForm 
                    onSubmit={(data) => createAssessmentMutation.mutate(data)}
                    isLoading={createAssessmentMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    Total Assessments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{totalAssessments}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    Upcoming
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-chart-3">{upcomingAssessments}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    Today
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-chart-1">{todayAssessments}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Completed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-chart-2">{completedAssessments}</div>
                </CardContent>
              </Card>
            </div>

            {/* Assessments Table */}
            <div className="bg-card rounded-lg border">
              <div className="p-6">
                <DataTable
                  columns={columns}
                  data={assessments}
                  searchKey="title"
                  searchPlaceholder="Search assessments..."
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
