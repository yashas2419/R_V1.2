import { useState, useEffect, useRef, ChangeEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { read, utils } from 'xlsx';
import { apiRequest, queryClient } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { BookOpen, Upload, FileDown, Plus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Demo course data organized by category and grade
const initialDemoCoursesData: Course[] = [];

interface Course {
  id: string;
  name: string;
  description?: string;
  grade: string;
  category: string;
  isActive: boolean;
}

const courseFormSchema = z.object({
  name: z.string().min(1, "Course name is required"),
  description: z.string().optional(),
  category: z.enum(["Nursery", "Montessori", "Primary", "Higher Primary", "High School", "PUC"]),
  grade: z.enum(["pre-KG", "LKG", "UKG", "mont1", "mont2", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]),
});

type CourseFormData = z.infer<typeof courseFormSchema>;

function CourseForm({ onSubmit, isLoading = false, initialData }: {
  onSubmit: (data: CourseFormData) => void;
  isLoading?: boolean;
  initialData?: Partial<CourseFormData>;
}) {
  const form = useForm<CourseFormData>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      name: initialData?.name || "",
      description: initialData?.description || "",
      category: initialData?.category || "Primary",
      grade: initialData?.grade || "1",
    },
  });

  // Category-Grade mapping
  const categoryGradeMap = {
    "Nursery": ["pre-KG", "LKG", "UKG"],
    "Montessori": ["mont1", "mont2"],
    "Primary": ["1", "2", "3", "4"],
    "Higher Primary": ["5", "6", "7"],
    "High School": ["8", "9", "10"],
    "PUC": ["11", "12"]
  };

  // Watch category changes
  const selectedCategory = form.watch("category");
  
  // Get filtered grades based on selected category
  const filteredGrades = selectedCategory ? categoryGradeMap[selectedCategory] || [] : [];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Course Name *</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Enter course name" 
                  data-testid="input-name"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category *</FormLabel>
              <Select onValueChange={(value) => {
                field.onChange(value);
                // Reset grade when category changes
                const currentGrade = form.getValues("grade");
                if (currentGrade && !filteredGrades.includes(currentGrade)) {
                  form.setValue("grade", filteredGrades[0] as any);
                }
              }} value={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Nursery">Nursery</SelectItem>
                  <SelectItem value="Montessori">Montessori</SelectItem>
                  <SelectItem value="Primary">Primary</SelectItem>
                  <SelectItem value="Higher Primary">Higher Primary</SelectItem>
                  <SelectItem value="High School">High School</SelectItem>
                  <SelectItem value="PUC">PUC</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="grade"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Grade *</FormLabel>
              <Select 
                onValueChange={field.onChange} 
                value={field.value}
                disabled={!selectedCategory}
              >
                <FormControl>
                  <SelectTrigger data-testid="select-grade">
                    <SelectValue placeholder={!selectedCategory ? "Select category first" : "Select grade"} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {filteredGrades.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {grade === "pre-KG" ? "Pre-KG" :
                       grade === "mont1" ? "Montessori 1" :
                       grade === "mont2" ? "Montessori 2" :
                       `Grade ${grade}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter course description" 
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
            data-testid="button-submit-course"
          >
            {isLoading ? "Creating..." : "Create Course"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default function Courses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkUploadDialogOpen, setIsBulkUploadDialogOpen] = useState(false);
  const [dialogKey, setDialogKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);

  // Bulk upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch courses from API
  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: CourseFormData) => {
      const res = await apiRequest("POST", "/api/courses", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Course created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create course",
        variant: "destructive",
      });
    },
  });

  // Course categories with icons and colors
  const courseCategories = [
    { name: 'Nursery', icon: BookOpen, color: 'text-pink-600' },
    { name: 'Montessori', icon: BookOpen, color: 'text-purple-600' },
    { name: 'Primary', icon: BookOpen, color: 'text-green-600' },
    { name: 'Higher Primary', icon: BookOpen, color: 'text-blue-500' },
    { name: 'High School', icon: BookOpen, color: 'text-indigo-600' },
    { name: 'PUC', icon: BookOpen, color: 'text-orange-600' },
  ] as const;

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
      accessorKey: "category",
      header: "Category",
      size: 120,
      cell: ({ row }) => (
        <div className="text-sm w-[120px]">{row.original.category}</div>
      ),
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
      size: 200,
      cell: ({ row }) => (
        <div className="text-sm w-[200px] truncate" title={row.original.description}>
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

  // Reset grade when category changes
  useEffect(() => {
    setSelectedGrade(null);
  }, [selectedCategory]);

  const coursesByCategory = courses.reduce((acc: Record<string, Course[]>, course) => {
    if (!acc[course.category]) acc[course.category] = [];
    acc[course.category].push(course);
    return acc;
  }, {});

  // Filter courses based on user role and selection
  const getFilteredCourses = () => {
    if (user?.role === "student") {
      // For students, show all courses (since we removed student-specific filtering)
      return courses;
    } else if (selectedCategory && selectedGrade) {
      // For teachers/admins, show courses filtered by selected category and grade
      const categoryCourses = coursesByCategory[selectedCategory] || [];
      return categoryCourses.filter((course) => {
        const gradeLabel = course.grade === "pre-KG" ? "Pre-KG" :
                          course.grade === "mont1" ? "Montessori 1" :
                          course.grade === "mont2" ? "Montessori 2" :
                          `Grade ${course.grade}`;
        return gradeLabel === selectedGrade;
      });
    } else if (selectedCategory) {
      // For teachers/admins, show courses filtered by selected category
      return coursesByCategory[selectedCategory] || [];
    } else {
      // Show all courses
      return courses;
    }
  };

  const filteredCourses = getFilteredCourses();

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = [
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (!validTypes.includes(file.type) && !file.name.match(/\.(csv|xlsx?)$/i)) {
      toast({
        title: "Error",
        description: 'Invalid file type. Please upload a CSV or Excel file.',
        variant: "destructive"
      });
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      // Read the file
      const data = await selectedFile.arrayBuffer();
      const workbook = read(data);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

      // Convert to JSON
      const jsonData = utils.sheet_to_json(firstSheet);
      setUploadProgress(25);
      
      // Process Excel data
      const coursesData = jsonData.map((row: any, index: number) => {
        const courseData: any = {
          name: (row['Course Name*'] || row['Course Name'] || row['Name'] || '').toString().trim(),
          category: (row['Category*'] || row['Category'] || '').toString().trim(),
          grade: (row['Grade*'] || row['Grade'] || '').toString().trim(),
          description: (row['Description'] || '').toString().trim(),
        };
        
        return courseData;
      });

      // Validate required fields
      const requiredFields = ['name', 'category', 'grade'];
      const invalidRows: {row: number, missingFields: string[], name: string}[] = [];
      
      coursesData.forEach((course: any, index: number) => {
        const missingFields = requiredFields.filter(field => !course[field]);
        if (missingFields.length > 0) {
          invalidRows.push({
            row: index + 2,
            missingFields,
            name: course.name || 'Unknown'
          });
        }
      });

      if (invalidRows.length > 0) {
        const errorMessage = `Some rows are missing required fields:\n${invalidRows
          .map(r => `Row ${r.row} (${r.name}): Missing ${r.missingFields.join(', ')}`)
          .join('\n')}`;
        throw new Error(errorMessage);
      }

      // Add courses to API instead of local state
      const newCourses: any[] = [];
      for (const courseData of coursesData) {
        try {
          // Include category in API call since it's now in the database schema
          await apiRequest("POST", "/api/courses", courseData);
          newCourses.push({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: courseData.name,
            category: courseData.category,
            grade: courseData.grade,
            description: courseData.description || undefined,
            isActive: true,
          });
        } catch (error) {
          console.error('Error creating course:', courseData.name, error);
        }
      }

      // Refresh the courses list
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      
      toast({
        title: "Success",
        description: `Successfully uploaded ${newCourses.length} courses`,
        variant: "default"
      });
      
      setTimeout(() => {
        setIsBulkUploadDialogOpen(false);
        setSelectedFile(null);
        setIsUploading(false);
        setUploadProgress(0);
      }, 1500);
      
    } catch (error) {
      console.error('Error uploading courses:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to upload courses',
        variant: "destructive"
      });
      setIsUploading(false);
    }
  };

  const downloadTemplate = async () => {
    // Import ExcelJS dynamically to handle server-side rendering
    const ExcelJS = (await import('exceljs')).default;

    // Sample data for the template - showing different categories and grades
    const templateData = [
      {
        'Course Name*': 'Mathematics',
        'Category*': 'High School',
        'Grade*': '9',
        'Description': 'Advanced mathematical concepts and problem solving',
      },
      {
        'Course Name*': 'English',
        'Category*': 'High School',
        'Grade*': '10',
        'Description': 'English literature and composition',
      },
      {
        'Course Name*': 'Science',
        'Category*': 'Higher Primary',
        'Grade*': '8',
        'Description': 'Integrated science curriculum',
      },
      {
        'Course Name*': 'Reading',
        'Category*': 'Primary',
        'Grade*': '3',
        'Description': 'Basic reading and comprehension skills',
      },
      {
        'Course Name*': 'Arts & Crafts',
        'Category*': 'Nursery',
        'Grade*': 'LKG',
        'Description': 'Creative expression and fine motor skills',
      },
      {
        'Course Name*': 'Montessori Math',
        'Category*': 'Montessori',
        'Grade*': 'mont1',
        'Description': 'Hands-on mathematical concepts',
      },
      {
        'Course Name*': 'Physics',
        'Category*': 'PUC',
        'Grade*': '11',
        'Description': 'Physics for senior secondary students',
      }
    ];

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Courses');

    // Define headers and add them to the worksheet
    type TemplateRow = { [key: string]: string | number | boolean | undefined };
    const headers = Object.keys(templateData[0] as TemplateRow);

    // Add header row with proper typing
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };

    // Add data rows with proper typing
    (templateData as TemplateRow[]).forEach(rowData => {
      const rowValues = headers.map(header => rowData[header]);
      worksheet.addRow(rowValues);
    });

    // Set column widths with proper typing
    worksheet.columns = headers.map(header => ({
      header,
      key: header,
      width: header.includes('*') ? 15 : Math.max(header.length, 12)
    } as import('exceljs').Column));

    // Add data validation for Category column
    const categoryColIndex = headers.findIndex(h => h === 'Category*') + 1;
    if (categoryColIndex > 0) {
      const validCategories = ['Nursery', 'Montessori', 'Primary', 'Higher Primary', 'High School', 'PUC'];
      
      // Create a named range for the category options
      const categoryOptionsSheet = workbook.addWorksheet('_category_options');
      categoryOptionsSheet.getCell('A1').value = 'Category Options';
      validCategories.forEach((category, index) => {
        categoryOptionsSheet.getCell(`A${index + 2}`).value = category;
      });

      // Hide the options sheet
      categoryOptionsSheet.state = 'hidden';

      // Apply data validation to Category column
      for (let i = 2; i <= 1000; i++) {
        const cell = worksheet.getCell(`${String.fromCharCode(64 + categoryColIndex)}${i}`);
        cell.dataValidation = {
          type: 'list',
          allowBlank: false,
          showInputMessage: true,
          prompt: 'Please select a category from the dropdown',
          error: 'Invalid category selected',
          formulae: [`_category_options!$A$2:$A$${validCategories.length + 1}`]
        };
      }
    }

    // Add data validation for Grade column with dynamic filtering based on category
    const gradeColIndex = headers.findIndex(h => h === 'Grade*') + 1;
    if (gradeColIndex > 0) {
      // Create separate sheets for each category's grades
      const gradeMappings = {
        'Nursery': ['pre-KG', 'LKG', 'UKG'],
        'Montessori': ['mont1', 'mont2'],
        'Primary': ['1', '2', '3', '4'],
        'Higher Primary': ['5', '6', '7'],
        'High School': ['8', '9', '10'],
        'PUC': ['11', '12']
      };

      // Create hidden worksheets for each category's grades
      Object.entries(gradeMappings).forEach(([category, grades]) => {
        const categorySheet = workbook.addWorksheet(`_${category}_grades`);
        categorySheet.getCell('A1').value = `${category} Grades`;
        grades.forEach((grade, index) => {
          categorySheet.getCell(`A${index + 2}`).value = grade;
        });
        // Hide the sheet
        categorySheet.state = 'hidden';
      });

      // Apply dynamic data validation to Grade column
      const gradeColumnLetter = utils.encode_col(gradeColIndex - 1);
      const categoryColumnLetter = utils.encode_col(categoryColIndex - 1);

      // Apply data validation to Grade column using VLOOKUP-like functionality
      for (let i = 2; i <= 1000; i++) {
        const gradeCell = worksheet.getCell(`${gradeColumnLetter}${i}`);
        const categoryCell = `${categoryColumnLetter}${i}`;

        // Use a formula that creates dynamic dropdown based on category
        // This uses Excel's INDIRECT approach for dynamic validation
        gradeCell.dataValidation = {
          type: 'list',
          allowBlank: false,
          showInputMessage: true,
          prompt: 'Select a grade based on the chosen category',
          error: 'Invalid grade for selected category',
          formulae: [`=INDIRECT("_"&${categoryCell}&"_grades!$A$2:$A$100")`]
        };
      }
    }

    // Style the header row
    const headerRowStyle = worksheet.getRow(1);
    headerRowStyle.font = { bold: true };
    headerRowStyle.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF2E8' }
    };

    // Generate Excel file
    const buffer = await workbook.xlsx.writeBuffer();

    // Create download link
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'courses_import_template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
        <Sidebar isCollapsed={isSidebarCollapsed} onMobileNavigate={() => setIsMobileSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <Header 
          title={user?.role === "student" ? "My Courses" : "Courses"} 
          subtitle={user?.role === "student" ? "View your enrolled courses and track your progress" : "Manage academic courses and curriculum"}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {user?.role === "student" ? "My Courses" : "Courses"}
                </h2>
                <p className="text-muted-foreground">
                  Total: {courses.length} courses
                </p>
              </div>
              
              {user?.role !== "student" && (
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
                    setIsAddDialogOpen(open);
                    if (open) {
                      setDialogKey(prev => prev + 1); // Force form remount
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-add-course" className="w-full sm:w-auto">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Course
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add New Course</DialogTitle>
                      </DialogHeader>
                      <CourseForm 
                        key={dialogKey}
                        onSubmit={(data) => createCourseMutation.mutate(data)}
                        isLoading={createCourseMutation.isPending}
                      />
                    </DialogContent>
                  </Dialog>

                  <Dialog open={isBulkUploadDialogOpen} onOpenChange={(open) => {
                    setIsBulkUploadDialogOpen(open);
                    if (!open) {
                      setSelectedFile(null);
                      setUploadProgress(0);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" data-testid="button-bulk-upload" className="w-full sm:w-auto">
                        <Upload className="w-4 h-4 mr-2" />
                        Bulk Upload
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader className="pb-4">
                        <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Upload Courses</DialogTitle>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Upload a CSV or Excel file to import multiple courses at once. The template includes dynamic dropdowns where grade options change based on the selected category.
                        </p>
                      </DialogHeader>
                      
                      <div className="space-y-6 py-2">
                        {/* File Upload Section */}
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center transition-colors hover:border-primary/50">
                          <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                            <Upload className="w-8 h-8 text-gray-400" />
                          </div>
                          
                          <div className="space-y-3">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                              {selectedFile ? 'File Selected' : 'Select a file to upload'}
                            </h3>
                            
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {selectedFile 
                                ? `Selected: ${selectedFile.name}` 
                                : 'Drag and drop your file here, or click to browse'}
                            </p>
                            
                            <div className="pt-2">
                              <input
                                type="file"
                                ref={fileInputRef}
                                accept=".csv,.xlsx,.xls"
                                className="hidden"
                                onChange={handleFileChange}
                                disabled={isUploading}
                              />
                              <Button 
                                variant={selectedFile ? 'outline' : 'default'}
                                size="sm"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isUploading}
                                className="min-w-[120px]"
                              >
                                {selectedFile ? 'Change File' : 'Browse Files'}
                              </Button>
                            </div>
                            
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                              Supported formats: .csv, .xlsx, .xls (Max 5MB). Template includes dynamic category-dependent grade dropdowns.
                            </p>
                          </div>
                        </div>
                        
                        {/* Upload Button */}
                        {selectedFile && !isUploading && (
                          <div className="flex justify-center">
                            <Button 
                              onClick={handleUpload}
                              className="min-w-[150px]"
                            >
                              <Upload className="w-4 h-4 mr-2" />
                              Upload Courses
                            </Button>
                          </div>
                        )}
                        
                        {/* Upload Progress */}
                        {isUploading && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-center">
                              <div className="text-center">
                                <div className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                                  Uploading Courses...
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                  <div 
                                    className="bg-primary h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                  ></div>
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {uploadProgress}% complete
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Template Download */}
                        <div className="border-t pt-4">
                          <div className="text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                              Download our Excel template with smart dropdowns - select a category first, and the grade options will automatically filter to show only relevant grades for that category.
                            </p>
                            <Button 
                              variant="outline" 
                              onClick={downloadTemplate}
                              className="min-w-[160px]"
                            >
                              <FileDown className="w-4 h-4 mr-2" />
                              Download Template
                            </Button>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </div>

            {/* Category Cards */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                {user?.role === "student" 
                  ? "Your Course Category" 
                  : "Select Category"}
              </h3>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {courseCategories
                  .filter(category => user?.role === "student" || true)
                  .map((category) => {
                  const coursesInCategory = coursesByCategory[category.name] || [];

                  return (
                    <Card
                      key={category.name}
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md border",
                        selectedCategory === category.name
                          ? "border-primary shadow-md"
                          : "border-border/50 hover:border-muted"
                      )}
                      onClick={() => setSelectedCategory(category.name === selectedCategory ? null : category.name)}
                    >
                      <CardHeader className="p-4">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base font-bold">{category.name}</CardTitle>
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <category.icon className={`h-5 w-5 ${category.color}`} />
                          </div>
                        </div>
                        <CardDescription className="mt-2">
                          <div className="flex items-center text-sm text-muted-foreground">
                            <span>{coursesInCategory.length} courses</span>
                          </div>
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Grades for Selected Category */}
            {selectedCategory && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">{selectedCategory} - Grades</h3>
                {(() => {
                  const categoryCourses = coursesByCategory[selectedCategory] || [];
                  const gradesInCategory = categoryCourses.reduce((acc: Record<string, Course[]>, course) => {
                    const gradeLabel = course.grade === "pre-KG" ? "Pre-KG" :
                                      course.grade === "mont1" ? "Montessori 1" :
                                      course.grade === "mont2" ? "Montessori 2" :
                                      `Grade ${course.grade}`;
                    if (!acc[gradeLabel]) acc[gradeLabel] = [];
                    acc[gradeLabel].push(course);
                    return acc;
                  }, {});

                  return Object.keys(gradesInCategory).length > 0 ? (
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                      {Object.entries(gradesInCategory)
                        .sort(([gradeA], [gradeB]) => {
                          // Custom sorting function for grades
                          const getGradeValue = (grade: string): number => {
                            if (grade === "Pre-KG") return 1;
                            if (grade === "LKG") return 2;
                            if (grade === "UKG") return 3;
                            if (grade === "Montessori 1") return 4;
                            if (grade === "Montessori 2") return 5;
                            // For Grade X format, extract the number
                            const gradeMatch = grade.match(/Grade (\d+)/);
                            if (gradeMatch) {
                              return parseInt(gradeMatch[1]) + 5; // Add 5 to put grades after Montessori
                            }
                            return 999; // Fallback for unknown grades
                          };

                          return getGradeValue(gradeA) - getGradeValue(gradeB);
                        })
                        .map(([grade, gradeCourses]) => {
                        const courseCount = gradeCourses.length;
                        const isActive = selectedGrade === grade;

                        return (
                          <Card
                            key={grade}
                            className={cn(
                              "cursor-pointer transition-all hover:shadow-md border",
                              isActive
                                ? "border-primary shadow-md"
                                : "border-border/50 hover:border-muted"
                            )}
                            onClick={() => {
                              setSelectedGrade(grade);
                            }}
                          >
                            <CardHeader className="p-4">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-lg font-semibold">{grade}</CardTitle>
                                <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                                  <span className="text-sm font-medium text-blue-600 dark:text-blue-300">
                                    {grade === "Pre-KG" ? "PK" :
                                     grade === "Montessori 1" ? "M1" :
                                     grade === "Montessori 2" ? "M2" :
                                     grade.replace("Grade ", "")}
                                  </span>
                                </div>
                              </div>
                              <CardDescription className="mt-2">
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <span>{courseCount} {courseCount === 1 ? "course" : "courses"}</span>
                                </div>
                              </CardDescription>
                            </CardHeader>
                          </Card>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="col-span-full py-6 text-center border rounded-lg bg-muted/30">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <BookOpen className="h-10 w-10 text-muted-foreground/50" />
                        <p className="text-sm font-medium text-muted-foreground">
                          No grades found in this category
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Courses Table */}
            {selectedCategory && selectedGrade ? (
              <div className="bg-card rounded-lg border">
                <div className="p-6">
                  <DataTable
                    columns={columns}
                    data={filteredCourses}
                    searchKey="name"
                    searchPlaceholder={`Search ${selectedGrade} courses...`}
                  />
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                {selectedCategory && !selectedGrade
                  ? "Select a grade to view courses."
                  : "Select a category and grade to view courses."}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
