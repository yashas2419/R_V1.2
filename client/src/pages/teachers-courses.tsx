import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { BookOpen, Plus, Users, Eye, CheckCircle, XCircle, Filter, Grid3X3, List } from "lucide-react";

interface Course {
  id: string;
  name: string;
  description?: string;
  grade: string;
  category: string;
  isActive: boolean;
}

export default function TeachersCourses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

  // Get teacher's category from user data
  const teacherCategory = (user as any)?.teacher?.category;

  // Debug logging
  useEffect(() => {
    console.log('TeachersCourses - User:', user);
    console.log('TeachersCourses - Full user object:', JSON.stringify(user, null, 2));
    console.log('TeachersCourses - Teacher Category:', teacherCategory);
    console.log('TeachersCourses - Teacher object:', (user as any)?.teacher);
  }, [user, teacherCategory]);

  // Refetch user data when component mounts to ensure we have latest teacher data
  useEffect(() => {
    console.log('TeachersCourses - Refetching user data on mount');
    queryClient.invalidateQueries({ queryKey: ["/api/user"] });
  }, [queryClient]);

  // Fetch courses for teacher's category
  const { data: courses = [], isLoading, error, isError } = useQuery<Course[]>({
    queryKey: ["/api/teacher/courses"],
    enabled: !!user && !!teacherCategory,
    retry: 1,
  });

  // Debug query state
  useEffect(() => {
    console.log('TeachersCourses - Query State:', {
      isLoading,
      isError,
      error: error?.message,
      coursesCount: courses?.length,
      courses
    });
    
    if (error) {
      console.error('TeachersCourses - Error fetching courses:', error);
    }
  }, [isLoading, error, courses, isError]);

  // Show error toast if query fails
  useEffect(() => {
    if (isError && error) {
      toast({
        title: "Error loading courses",
        description: error instanceof Error ? error.message : "Failed to load courses",
        variant: "destructive",
      });
    }
  }, [isError, error, toast]);

  // Course categories with comprehensive theming
  const categoryThemes = {
    'Nursery': {
      icon: BookOpen,
      gradient: 'from-pink-500 via-rose-400 to-pink-600',
      bgGradient: 'from-pink-50 via-rose-50 to-pink-100',
      borderColor: 'border-pink-200',
      textColor: 'text-pink-700',
      accentColor: 'bg-pink-500',
      statsBg: 'bg-pink-100',
      statsText: 'text-pink-800'
    },
    'Montessori': {
      icon: BookOpen,
      gradient: 'from-purple-500 via-violet-400 to-purple-600',
      bgGradient: 'from-purple-50 via-violet-50 to-purple-100',
      borderColor: 'border-purple-200',
      textColor: 'text-purple-700',
      accentColor: 'bg-purple-500',
      statsBg: 'bg-purple-100',
      statsText: 'text-purple-800'
    },
    'Primary': {
      icon: BookOpen,
      gradient: 'from-green-500 via-emerald-400 to-green-600',
      bgGradient: 'from-green-50 via-emerald-50 to-green-100',
      borderColor: 'border-green-200',
      textColor: 'text-green-700',
      accentColor: 'bg-green-500',
      statsBg: 'bg-green-100',
      statsText: 'text-green-800'
    },
    'Higher Primary': {
      icon: BookOpen,
      gradient: 'from-blue-500 via-sky-400 to-blue-600',
      bgGradient: 'from-blue-50 via-sky-50 to-blue-100',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-700',
      accentColor: 'bg-blue-500',
      statsBg: 'bg-blue-100',
      statsText: 'text-blue-800'
    },
    'High School': {
      icon: BookOpen,
      gradient: 'from-indigo-500 via-blue-400 to-indigo-600',
      bgGradient: 'from-indigo-50 via-blue-50 to-indigo-100',
      borderColor: 'border-indigo-200',
      textColor: 'text-indigo-700',
      accentColor: 'bg-indigo-500',
      statsBg: 'bg-indigo-100',
      statsText: 'text-indigo-800'
    },
    'PUC': {
      icon: BookOpen,
      gradient: 'from-orange-500 via-amber-400 to-orange-600',
      bgGradient: 'from-orange-50 via-amber-50 to-orange-100',
      borderColor: 'border-orange-200',
      textColor: 'text-orange-700',
      accentColor: 'bg-orange-500',
      statsBg: 'bg-orange-100',
      statsText: 'text-orange-800'
    }
  };

  const currentTheme = teacherCategory ? categoryThemes[teacherCategory as keyof typeof categoryThemes] : null;

  // Calculate statistics
  const totalCourses = courses.length;
  const activeCourses = courses.filter(course => course.isActive).length;
  const inactiveCourses = totalCourses - activeCourses;
  const uniqueGrades = [...new Set(courses.map(course => course.grade))].length;

  const columns: ColumnDef<Course>[] = [
    {
      accessorKey: "name",
      header: "Course",
      size: 300,
      cell: ({ row }: { row: any }) => {
        const course = row.original;
        return (
          <div className="flex items-center space-x-3 w-[300px]">
            <div className="w-8 h-8 bg-chart-4/10 rounded-full flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-4 h-4 text-chart-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-card-foreground whitespace-normal leading-tight">{course.name}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "grade",
      header: "Grade",
      size: 120,
      cell: ({ row }) => (
        <div className="text-sm w-[120px]">
          {row.original.grade === "pre-KG" ? "Pre-KG" :
           row.original.grade === "mont1" ? "Montessori 1" :
           row.original.grade === "mont2" ? "Montessori 2" :
           `Grade ${row.original.grade}`}
        </div>
      ),
    },
    {
      accessorKey: "description",
      header: "Description",
      size: 250,
      cell: ({ row }) => (
        <div className="text-sm w-[250px] truncate" title={row.original.description}>
          {row.original.description || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      size: 80,
      cell: ({ row }) => (
        <div className="w-[80px]">
          <Badge variant={row.original.isActive ? "default" : "secondary"}>
            {row.original.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      ),
    },
  ];

  // Filter courses by selected grade
  const getFilteredCourses = () => {
    if (selectedGrade) {
      return courses.filter((course) => {
        const gradeLabel = course.grade === "pre-KG" ? "Pre-KG" :
                          course.grade === "mont1" ? "Montessori 1" :
                          course.grade === "mont2" ? "Montessori 2" :
                          `Grade ${course.grade}`;
        return gradeLabel === selectedGrade;
      });
    }
    return courses;
  };

  const filteredCourses = getFilteredCourses();

  // Category-Grade mapping
  const categoryGradeMap = {
    "Nursery": ["pre-KG", "LKG", "UKG"],
    "Montessori": ["mont1", "mont2"],
    "Primary": ["1", "2", "3", "4"],
    "Higher Primary": ["5", "6", "7"],
    "High School": ["8", "9", "10"],
    "PUC": ["11", "12"]
  };

  const availableGrades = teacherCategory ? categoryGradeMap[teacherCategory as keyof typeof categoryGradeMap] || [] : [];

  // Early return if no user or teacher category
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-gray-600">Loading user information...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!teacherCategory) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 font-semibold mb-2">No Teacher Category Found</p>
            <p className="text-gray-600">Your account does not have a teacher category assigned. Please contact an administrator.</p>
            <p className="text-xs text-gray-500 mt-4">User ID: {user.id}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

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
        <Sidebar isCollapsed={isSidebarCollapsed} onMobileNavigate={() => setIsMobileSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <Header
          title={`My ${teacherCategory} Courses`}
          subtitle={`View and manage courses for ${teacherCategory} category`}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="flex-1 overflow-y-auto">
          {/* Hero Section */}
          <div className={cn(
            "relative overflow-hidden",
            currentTheme ? `bg-gradient-to-br ${currentTheme.bgGradient}` : "bg-gradient-to-br from-slate-50 to-slate-100"
          )}>
            <div className="absolute inset-0 bg-white/40" />
            <div className="relative px-6 py-12 lg:px-8">
              <div className="mx-auto max-w-7xl">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex-1 mb-8 lg:mb-0">
                    <div className="flex items-center gap-4 mb-4">
                      {currentTheme && (
                        <div className={cn(
                          "w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg",
                          currentTheme.gradient
                        )}>
                          <currentTheme.icon className="h-8 w-8 text-white" />
                        </div>
                      )}
                      <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">
                          My {teacherCategory} Courses
                        </h1>
                        <p className="text-xl text-gray-600">
                          Managing courses for the {teacherCategory} category
                        </p>
                      </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mt-6 lg:mt-8">
                      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className={cn(
                              "w-10 h-10 rounded-lg flex items-center justify-center",
                              currentTheme ? currentTheme.statsBg : "bg-blue-100"
                            )}>
                              <BookOpen className={cn(
                                "h-5 w-5",
                                currentTheme ? currentTheme.statsText : "text-blue-600"
                              )} />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">{totalCourses}</p>
                              <p className="text-sm text-gray-600">Total Courses</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">{activeCourses}</p>
                              <p className="text-sm text-gray-600">Active</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                              <XCircle className="h-5 w-5 text-gray-600" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">{inactiveCourses}</p>
                              <p className="text-sm text-gray-600">Inactive</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                              <Users className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="text-2xl font-bold text-gray-900">{uniqueGrades}</p>
                              <p className="text-sm text-gray-600">Grade Levels</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="px-6 py-8 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">

            {/* Controls Section */}
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex items-center gap-3 w-full lg:w-auto">
                {/* View Mode Toggle */}
                <div className="flex items-center bg-white rounded-lg border p-1 shadow-sm">
                  <Button
                    variant={viewMode === 'cards' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('cards')}
                    className="h-8 px-3 text-xs lg:text-sm"
                  >
                    <Grid3X3 className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Cards</span>
                    <span className="sm:hidden">Cards</span>
                  </Button>
                  <Button
                    variant={viewMode === 'table' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('table')}
                    className="h-8 px-3 text-xs lg:text-sm"
                  >
                    <List className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Table</span>
                    <span className="sm:hidden">Table</span>
                  </Button>
                </div>
              </div>

              {/* Enhanced Grade Filter */}
              <Card className="bg-white border shadow-sm w-full lg:w-auto">
                <CardContent className="p-3 lg:p-4">
                  <div className="flex items-center gap-2 lg:gap-3">
                    <Filter className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">Grade Filter</p>
                      <p className="text-xs text-gray-500">
                        {selectedGrade ? `Showing ${selectedGrade}` : 'All grades'}
                      </p>
                    </div>
                    <Select value={selectedGrade || undefined} onValueChange={(value) => setSelectedGrade(value || null)}>
                      <SelectTrigger className="w-32 lg:w-40">
                        <SelectValue placeholder="All grades" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableGrades.map((grade) => (
                          <SelectItem key={grade} value={grade === "pre-KG" ? "Pre-KG" :
                                                       grade === "mont1" ? "Montessori 1" :
                                                       grade === "mont2" ? "Montessori 2" :
                                                       `Grade ${grade}`}>
                            {grade === "pre-KG" ? "Pre-KG" :
                             grade === "mont1" ? "Montessori 1" :
                             grade === "mont2" ? "Montessori 2" :
                             `Grade ${grade}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedGrade && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedGrade(null)}
                        className="h-8 px-2 flex-shrink-0"
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Courses Display */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="bg-white border shadow-sm">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-xl animate-pulse" />
                          <div className="space-y-2">
                            <div className="h-5 bg-gray-200 rounded animate-pulse w-32" />
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-24" />
                          </div>
                        </div>
                        <div className="h-6 bg-gray-200 rounded animate-pulse w-16" />
                      </div>
                      <div className="space-y-2 mb-4">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-full" />
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-20" />
                        <div className="h-4 bg-gray-200 rounded animate-pulse w-24" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : viewMode === 'table' ? (
              <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                <div className="p-6">
                  <DataTable
                    columns={columns}
                    data={filteredCourses}
                    searchKey="name"
                    searchPlaceholder={`Search ${teacherCategory} courses...`}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {filteredCourses.map((course, index) => (
                  <Card
                    key={course.id}
                    className="bg-white border shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group animate-in fade-in slide-in-from-bottom-4"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <CardContent className="p-4 lg:p-6">
                      <div className="flex items-start justify-between mb-3 lg:mb-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300",
                            currentTheme ? `bg-gradient-to-br ${currentTheme.gradient}` : "bg-gradient-to-br from-blue-500 to-blue-600"
                          )}>
                            <BookOpen className="h-5 w-5 lg:h-6 lg:w-6 text-white" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-900 text-base lg:text-lg leading-tight group-hover:text-blue-600 transition-colors duration-200 truncate">
                              {course.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {course.grade === "pre-KG" ? "Pre-KG" :
                               course.grade === "mont1" ? "Montessori 1" :
                               course.grade === "mont2" ? "Montessori 2" :
                               `Grade ${course.grade}`}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={course.isActive ? "default" : "secondary"}
                          className="transition-all duration-200 ml-2 flex-shrink-0"
                        >
                          {course.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>

                      {course.description && (
                        <p className="text-sm text-gray-700 mb-3 lg:mb-4 line-clamp-2 group-hover:text-gray-900 transition-colors duration-200">
                          {course.description}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-3 lg:pt-4 border-t border-gray-100">
                        <div className="text-xs text-gray-500 truncate">
                          Category: {course.category}
                        </div>
                        <div className="flex items-center gap-1 lg:gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex-shrink-0">
                          <Eye className="h-3 w-3 lg:h-4 lg:w-4 text-blue-500" />
                          <span className="text-xs text-blue-600 font-medium hidden sm:inline">View Details</span>
                          <span className="text-xs text-blue-600 font-medium sm:hidden">Details</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredCourses.length === 0 && (
                  <div className="col-span-full">
                    <Card className="bg-gray-50 border-2 border-dashed border-gray-200">
                      <CardContent className="p-12 text-center">
                        <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          {selectedGrade ? `No ${selectedGrade} courses found` : 'No courses available'}
                        </h3>
                        <p className="text-gray-600">
                          {selectedGrade
                            ? `There are no courses for ${selectedGrade} in your category.`
                            : 'Courses will appear here once they are added to your teaching category.'
                          }
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
