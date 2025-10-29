import { useState, useRef, ChangeEvent } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { read, utils, write } from 'xlsx';
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Edit, Eye, FileDown, FileUp, Loader2, Mail, MoreHorizontal, Phone, Plus, Search, SlidersHorizontal, ToggleLeft, ToggleRight, X } from "lucide-react";
import * as ExcelJS from 'exceljs';
import { User, GraduationCap, Users, FileText, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TeacherForm } from "@/components/forms/teacher-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Baby,
  School,
  BookOpen as BookOpenIcon,
  BookMarked,
  GraduationCap as GraduationCapIcon,
  User2,
} from "lucide-react";

interface TeacherData {
  teachers: {
    id: string;
    teacherId: string;
    qualification?: string;
    experience?: number;
    category?: string;
    classTeacherOf?: string;
    subjectTeacherOf?: string;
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
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkUploadDialogOpen, setIsBulkUploadDialogOpen] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherData | null>(null);
  const [viewMode, setViewMode] = useState<"view" | "edit" | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Teacher categories with icons and colors
  const teacherCategories = [
    { name: 'Nursery', icon: Baby, color: 'text-pink-600' },
    { name: 'Montessori', icon: School, color: 'text-purple-600' },
    { name: 'Primary', icon: BookOpenIcon, color: 'text-green-600' },
    { name: 'Higher Primary', icon: BookMarked, color: 'text-blue-500' },
    { name: 'High School', icon: GraduationCapIcon, color: 'text-indigo-600' },
    { name: 'PUC', icon: User2, color: 'text-orange-600' },
  ];

  const handleUpload = async () => {
    if (!selectedFile) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      // Read the file
      const data = await selectedFile.arrayBuffer();
      const workbook = read(data);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = utils.sheet_to_json(firstSheet);

      // Define valid categories
      const validCategories = ['Nursery', 'Montessori', 'Primary', 'Higher Primary', 'High School', 'PUC'];
      
      // Transform data to match the expected format
      const teachers = jsonData.map((row: any, index: number) => {
        // Get the category value (handling both 'Category' and 'Category*' column names)
        const categoryValue = (row['Category*'] || row['Category'] || '').trim();
        
        // Validate category
        if (!categoryValue || !validCategories.includes(categoryValue)) {
          throw new Error(
            `Invalid category in row ${index + 2}: "${categoryValue}". ` +
            `Must be one of: ${validCategories.join(', ')}`
          );
        }
        
        // Map Excel column names to database field names
        const teacherData: any = {
          teacherId: (row['Teacher ID'] || row['Teacher ID*']).toString().trim(),
          firstName: (row['First Name'] || row['First Name*'] || '').toString().trim(),
          lastName: (row['Last Name'] || row['Last Name*'] || '').toString().trim(),
          email: (row['Email'] || row['Email*'] || '').toString().trim().toLowerCase(),
          phone: (row['Phone'] || '').toString().trim(),
          qualification: (row['Qualification'] || '').toString().trim(),
          experience: parseInt(row['Experience (Years)'] || '0'),
          // Use category directly
          category: categoryValue,
          isActive: row['isActive'] === 'true' || row['isActive'] === true || row['isActive'] === '1' || row['isActive'] === 1
        };
        
        // Only include classTeacherOf and subjectTeacherOf if they have values
        if (row['Class Teacher Of']) {
          teacherData.classTeacherOf = row['Class Teacher Of'].toString().trim();
        }
        
        if (row['Subject Teacher Of']) {
          teacherData.subjectTeacherOf = row['Subject Teacher Of'].toString().trim();
        }
        
        // Only include classTeacherOf and subjectTeacherOf if they have values
        if (row['Class Teacher Of']) {
          teacherData.classTeacherOf = row['Class Teacher Of'];
        }
        
        if (row['Subject Teacher Of']) {
          teacherData.subjectTeacherOf = row['Subject Teacher Of'];
        }
        
        return teacherData;
      });

      // Validate required fields
      const requiredFields = ['teacherId', 'firstName', 'lastName', 'email'];
      const invalidRows: {row: number, missingFields: string[], teacherId: string}[] = [];
      
      teachers.forEach((teacher: any, index: number) => {
        const missingFields = requiredFields.filter(field => !teacher[field]);
        if (missingFields.length > 0) {
          invalidRows.push({
            row: index + 2, // +2 because of 0-based index and header row
            missingFields,
            teacherId: teacher.teacherId || 'Unknown'
          });
        }
      });

      if (invalidRows.length > 0) {
        const errorMessage = `Some rows are missing required fields:\n${invalidRows
          .map(r => `Row ${r.row} (ID: ${r.teacherId}): Missing ${r.missingFields.join(', ')}`)
          .join('\n')}`;
        throw new Error(errorMessage);
      }

      // Log the data being sent to the server for debugging
      console.log('Sending teacher data to server:', JSON.stringify(teachers, null, 2));
      
      // Upload to server
      setUploadProgress(50);
      
      // Prepare the payload with explicit mapping
      const payload = {
        teachers: teachers.map(teacher => ({
          teacherId: teacher.teacherId,
          firstName: teacher.firstName,
          lastName: teacher.lastName,
          email: teacher.email,
          phone: teacher.phone,
          qualification: teacher.qualification,
          experience: teacher.experience,
          category: teacher.category,
          classTeacherOf: teacher.classTeacherOf,
          subjectTeacherOf: teacher.subjectTeacherOf,
          isActive: teacher.isActive
        }))
      };
      
      console.log('Final payload:', JSON.stringify(payload, null, 2));
      
      const response = await fetch('/alt-api/teachers/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload teachers');
      }

      const result = await response.json();
      setUploadProgress(100);
      
      // Show success message
      toast({
        title: "Success",
        description: `Successfully uploaded ${result.results?.successful?.length || 0} teachers`,
        variant: "default"
      });
      
      // Refresh the teachers list
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
      
      // Close the dialog after a short delay
      setTimeout(() => {
        setIsBulkUploadDialogOpen(false);
        setSelectedFile(null);
        setIsUploading(false);
        setUploadProgress(0);
      }, 1500);
      
    } catch (error) {
      console.error('Error uploading teachers:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to upload teachers',
        variant: "destructive"
      });
      setIsUploading(false);
    }
  };

  const downloadTemplate = async () => {
    // Import ExcelJS dynamically to handle server-side rendering
    const ExcelJS = (await import('exceljs')).default;
    
    // Define category options
    const categoryOptions = ['Nursery', 'Montessori', 'Primary', 'Higher Primary', 'High School', 'PUC'];
    
    // Sample data for the template with categories from the options
    const templateData = [
      {
        'Teacher ID*': 'T001',
        'First Name*': 'John',
        'Last Name*': 'Doe',
        'Email*': 'john.doe@example.com',
        'Phone': '1234567890',
        'Qualification': 'M.Sc.',
        'Experience (Years)': '5',
        'Category*': 'Primary', // Default to 'Primary'
        'Class Teacher Of': '5-A',
        'Subject Teacher Of': 'Maths, Physics',
        'isActive': 'true'
      },
      {
        'Teacher ID*': 'T002',
        'First Name*': 'Jane',
        'Last Name*': 'Smith',
        'Email*': 'jane.smith@example.com',
        'Phone': '9876543210',
        'Qualification': 'B.Ed.',
        'Experience (Years)': '3',
        'Category*': 'Primary', // Default to 'Primary'
        'Class Teacher Of': '3-B',
        'Subject Teacher Of': 'English',
        'isActive': 'true'
      }
    ];

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Teachers');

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
      width: header === 'Category*' ? 15 : Math.max(header.length, 12)
    } as ExcelJS.Column));

    // Add data validation to Category column
    const categoryColIndex = headers.findIndex(h => h === 'Category*') + 1; // Find category column index (1-based)
    if (categoryColIndex > 0) {
      // Get the column letter (e.g., 'A', 'B', etc.)
      const columnLetter = utils.encode_col(categoryColIndex - 1);
      
      // Apply data validation to the entire column (up to row 1000)
      const range = `${columnLetter}2:${columnLetter}1000`;
      
      // Create a named range for the category options
      const optionsSheet = workbook.addWorksheet('_category_options');
      optionsSheet.getCell('A1').value = 'Category Options';
      categoryOptions.forEach((option, index) => {
        optionsSheet.getCell(`A${index + 2}`).value = option;
      });
      
      // Hide the options sheet
      optionsSheet.state = 'hidden';
      
      // Apply data validation to each cell in the range
      for (let i = 2; i <= 2000; i++) {
        const cell = worksheet.getCell(`${columnLetter}${i}`);
        cell.dataValidation = {
          type: 'list',
          allowBlank: false,
          showInputMessage: true,
          prompt: 'Please select a category from the dropdown',
          error: 'Invalid category selected',
          formulae: [`_category_options!$A$2:$A$${categoryOptions.length + 1}`]
        };
      }
    }

    // Style the header row
    const headerRowStyle = worksheet.getRow(1);
    headerRowStyle.font = { bold: true };
    headerRowStyle.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF2E8' } // Light orange background
    };

    // Generate Excel file
    const buffer = await workbook.xlsx.writeBuffer();
    
    // Create download link
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'teachers_import_template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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

  const { data: teachers = [], isLoading } = useQuery<TeacherData[]>({
    queryKey: ["/alt-api/teachers"],
    enabled: !!user,
  });

  const createTeacherMutation = useMutation({
    mutationFn: async (data: any) => {
      // Use category directly
      const mappedData = {
        ...data,
        category: data.category,
        classTeacherOf: data.classTeacherOf,
        subjectTeacherOf: data.subjectTeacherOf,
      };
      const res = await apiRequest("POST", "/alt-api/teachers", mappedData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/alt-api/teachers"] });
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

  const updateTeacherMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload = { ...data };
      if (typeof payload.salary === 'number') {
        payload.salary = String(payload.salary);
      }
      const res = await apiRequest("PUT", `/alt-api/teachers/${id}`, payload);
      return res.json();
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["/alt-api/teachers"] });
      const prev = queryClient.getQueryData<TeacherData[]>(["/alt-api/teachers"]);
      if (prev) {
        const next = prev.map(t => t.teachers.id === id ? { 
          ...t, 
          teachers: { 
            ...t.teachers, 
            qualification: data.qualification ?? t.teachers.qualification,
            experience: data.experience ?? t.teachers.experience,
            category: data.category ?? t.teachers.category,
            classTeacherOf: data.classTeacherOf ?? t.teachers.classTeacherOf,
            subjectTeacherOf: data.subjectTeacherOf ?? t.teachers.subjectTeacherOf,
          },
          users: {
            ...t.users,
            firstName: data.firstName ?? t.users.firstName,
            lastName: data.lastName ?? t.users.lastName,
            email: data.email ?? t.users.email,
            phone: data.phone ?? t.users.phone,
          }
        } : t);
        queryClient.setQueryData(["/alt-api/teachers"], next);
      }
      if (selectedTeacher && selectedTeacher.teachers.id === id) {
        setSelectedTeacher({ 
          ...selectedTeacher, 
          teachers: { 
            ...selectedTeacher.teachers, 
            qualification: data.qualification ?? selectedTeacher.teachers.qualification,
            experience: data.experience ?? selectedTeacher.teachers.experience,
            category: data.category ?? selectedTeacher.teachers.category,
            classTeacherOf: data.classTeacherOf ?? selectedTeacher.teachers.classTeacherOf,
            subjectTeacherOf: data.subjectTeacherOf ?? selectedTeacher.teachers.subjectTeacherOf,
          },
          users: {
            ...selectedTeacher.users,
            firstName: data.firstName ?? selectedTeacher.users.firstName,
            lastName: data.lastName ?? selectedTeacher.users.lastName,
            email: data.email ?? selectedTeacher.users.email,
            phone: data.phone ?? selectedTeacher.users.phone,
          }
        });
      }
      return { prev } as any;
    },
    onSuccess: () => {
      // Invalidate and refetch the teachers query to ensure fresh data
      queryClient.invalidateQueries({ queryKey: ["/alt-api/teachers"] });
      setSelectedTeacher(null);
      toast({ title: "Success", description: "Teacher updated successfully" });
    },
    onError: (error: any) => {
      const ctx: any = undefined;
      if (ctx?.prev) {
        queryClient.setQueryData(["/alt-api/teachers"], ctx.prev);
      }
      toast({ title: "Error", description: error.message || "Failed to update teacher", variant: "destructive" });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await apiRequest("PUT", `/alt-api/teachers/${id}`, { isActive });
      return res.json();
    },
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ["/alt-api/teachers"] });
      const prev = queryClient.getQueryData<TeacherData[]>(["/alt-api/teachers"]);
      if (prev) {
        const next = prev.map(t => t.teachers.id === id ? { ...t, teachers: { ...t.teachers, isActive } } : t);
        queryClient.setQueryData(["/alt-api/teachers"], next);
      }
      if (selectedTeacher && selectedTeacher.teachers.id === id) {
        setSelectedTeacher({ ...selectedTeacher, teachers: { ...selectedTeacher.teachers, isActive } });
      }
      return { prev } as any;
    },
    onError: (error: any, _vars, context: any) => {
      if (context?.prev) {
        queryClient.setQueryData(["/alt-api/teachers"], context.prev);
      }
      toast({ title: "Error", description: error.message || "Failed to update teacher status", variant: "destructive" });
    },
    onSuccess: () => {
      // Already optimistically updated; avoid refetch that could drop inactive entries on some backends
      toast({ title: "Success", description: "Teacher status updated successfully" });
    },
  });

  // Categories required
  const categoriesOrder = ["Nursery", "Montessori", "Primary", "Higher Primary", "High School", "PUC"] as const;

  // Compute teacher category from category if present, else assign randomly for display
  const getCategory = (t: TeacherData): string => {
    const category = (t.teachers.category || "").trim();
    if (category) return category; // trust saved category exactly
    const idx = Math.abs((t.teachers.id || "").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % categoriesOrder.length;
    return categoriesOrder[idx];
  };

  // Use teachers data directly without demo data generation
  const withCategory = teachers.map(t => ({ ...t, __category: getCategory(t) } as TeacherData & { __category: string }));
  const categoryCounts = withCategory.reduce<Record<string, number>>((acc, t) => {
    const c = t.__category;
    acc[c] = (acc[c] || 0) + 1;
    return acc;
  }, {});

  const filteredTeachers = selectedCategory ? withCategory.filter(t => t.__category === selectedCategory) : withCategory;

  const columns: ColumnDef<TeacherData>[] = [
    {
      accessorKey: "users.firstName",
      header: "Teacher",
      size: 280,
      cell: ({ row }) => {
        const teacher = row.original;
        return (
          <div className="flex items-center space-x-3 w-[280px]">
            <div className="w-8 h-8 bg-chart-2/10 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-chart-2">
                {teacher.users.firstName.charAt(0)}{teacher.users.lastName.charAt(0)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-card-foreground whitespace-normal leading-tight">
                {teacher.users.firstName} {teacher.users.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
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
      size: 180,
      cell: ({ row }) => (
        <div className="text-sm w-[180px] truncate">{row.original.users.email}</div>
      ),
    },
    {
      id: "category",
      header: "Category",
      size: 120,
      cell: ({ row }) => {
        const teacher = row.original as TeacherData;
        const category = getCategory(teacher);
        return (
          <div className="text-sm w-[120px]">{category}</div>
        );
      },
    },
    {
      accessorKey: "teachers.classTeacherOf",
      header: "Class Teacher Of",
      size: 150,
      cell: ({ row }) => {
        const classTeacherOf = row.original.teachers.classTeacherOf;
        return (
          <div className="text-sm w-[150px]">
            {classTeacherOf ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 text-xs">
                <BookOpen className="h-3 w-3" />
                {classTeacherOf}
              </span>
            ) : (
              <span className="text-muted-foreground text-xs">Not assigned</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "teachers.subjectTeacherOf",
      header: "Subject Teacher Of",
      size: 150,
      cell: ({ row }) => {
        const subjectTeacherOf = row.original.teachers.subjectTeacherOf;
        return (
          <div className="text-sm w-[150px]">
            {subjectTeacherOf ? (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100 text-xs">
                <BookOpen className="h-3 w-3" />
                {subjectTeacherOf}
              </span>
            ) : (
              <span className="text-muted-foreground text-xs">Not assigned</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "teachers.experience",
      header: "Experience",
      size: 100,
      cell: ({ row }) => (
        <div className="text-sm w-[100px]">
          {row.original.teachers.experience ? `${row.original.teachers.experience} years` : "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "users.phone",
      header: "Phone",
      size: 120,
      cell: ({ row }) => (
        <div className="text-sm w-[120px] truncate">{row.original.users.phone || "N/A"}</div>
      ),
    },
    {
      accessorKey: "teachers.isActive",
      header: "Status",
      size: 80,
      cell: ({ row }) => (
        <div className="w-[80px]">
          <Badge variant={row.original.teachers.isActive ? "default" : "secondary"}>
            {row.original.teachers.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      size: 80,
      cell: ({ row }) => {
        const teacher = row.original;
        return (
          <div className="w-[80px]">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${teacher.teachers.id}`}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { setSelectedTeacher(teacher); setViewMode("view"); }} data-testid={`action-view-${teacher.teachers.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSelectedTeacher(teacher); setViewMode("edit"); }} data-testid={`action-edit-${teacher.teachers.id}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Details
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => toggleStatusMutation.mutate({ 
                    id: teacher.teachers.id, 
                    isActive: !teacher.teachers.isActive 
                  })} 
                  data-testid={`action-toggle-${teacher.teachers.id}`}
                >
                  {teacher.teachers.isActive ? (
                    <>
                      <ToggleLeft className="mr-2 h-4 w-4" />
                      Make Inactive
                    </>
                  ) : (
                    <>
                      <ToggleRight className="mr-2 h-4 w-4" />
                      Make Active
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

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
              
              <div className="flex gap-3">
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

                <Dialog open={isBulkUploadDialogOpen} onOpenChange={(open) => {
                  setIsBulkUploadDialogOpen(open);
                  if (!open) {
                    setSelectedFile(null);
                    setUploadProgress(0);
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button variant="outline" data-testid="button-bulk-upload">
                      <Upload className="w-4 h-4 mr-2" />
                      Bulk Upload
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader className="pb-4">
                      <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Upload Teachers</DialogTitle>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Upload a CSV or Excel file to import multiple teachers at once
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
                            Supported formats: .csv, .xlsx, .xls (Max 5MB)
                          </p>
                        </div>
                      </div>
                      
                      {/* Upload Button */}
                      {selectedFile && !isUploading && (
                        <div className="flex justify-center">
                          <Button 
                            className="w-full max-w-md h-12 text-base font-medium" 
                            onClick={handleUpload}
                            disabled={!selectedFile || isUploading}
                            size="lg"
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            Upload {selectedFile.name}
                          </Button>
                        </div>
                      )}
                      
                      {/* Upload Progress */}
                      {isUploading && (
                        <div className="space-y-3">
                          <div className="w-full bg-gray-200 rounded-full h-3 dark:bg-gray-700">
                            <div 
                              className="bg-blue-600 h-3 rounded-full transition-all duration-300" 
                              style={{ width: `${uploadProgress}%` }}
                            ></div>
                          </div>
                          <p className="text-sm text-center text-gray-500">
                            Uploading... {Math.round(uploadProgress)}%
                          </p>
                        </div>
                      )}
                      
                      {/* Template Information Section */}
                      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                        <div className="space-y-4">
                          {/* Header with Required Fields Badge */}
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-900 dark:text-white">File Format Example</h4>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                              Required Fields Marked with *
                            </span>
                          </div>
                          
                          {/* Template Download Button */}
                          <div className="flex justify-center">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={downloadTemplate}
                              className="min-w-[160px]"
                            >
                              <FileDown className="w-4 h-4 mr-2" />
                              Download Template
                            </Button>
                          </div>
                          
                          {/* Data Format Table */}
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 overflow-x-auto">
                            <div className="min-w-full">
                              <table className="w-full text-xs border-collapse">
                                <thead>
                                  <tr className="text-left border-b border-gray-200 dark:border-gray-700">
                                    <th className="pb-2 pr-3 text-gray-700 dark:text-gray-300 font-medium">Teacher ID*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">First Name*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Email*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Category*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Qualification</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Experience</th>
                                    <th className="pl-2 text-gray-700 dark:text-gray-300 font-medium">Class Teacher Of</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="py-3 pr-3 font-mono text-blue-600 dark:text-blue-400">T001</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">John</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">john@school.edu</td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                                        Primary
                                      </span>
                                    </td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">M.Sc.</td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                        5 years
                                      </span>
                                    </td>
                                    <td className="pl-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                                        5-A
                                      </span>
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                          
                          {/* Instructions */}
                          <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                            <p><strong>Note:</strong> Fields marked with * are required. Category column has dropdown validation in the Excel template.</p>
                            <p>Valid categories: Nursery, Montessori, Primary, Higher Primary, High School, PUC.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Category filter cards */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Select Category</h3>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {teacherCategories.map((category) => {
                  const count = categoryCounts[category.name] || 0;
                  return (
                    <Card 
                      key={category.name} 
                      className={cn(
                        "cursor-pointer transition-all hover:shadow-md border",
                        selectedCategory === category.name 
                          ? "border-primary shadow-md" 
                          : "border-border/50 hover:border-muted"
                      )} 
                      onClick={() => setSelectedCategory(selectedCategory === category.name ? null : category.name)}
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
                            <span>{count} teachers</span>
                          </div>
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Teachers Table - Only show when category is selected */}
            {selectedCategory && (
              <div className="bg-card rounded-lg border">
                <div className="p-6">
                  <DataTable
                    columns={columns}
                    data={filteredTeachers as unknown as TeacherData[]}
                    searchKey="users.firstName"
                    searchPlaceholder={`Search ${selectedCategory} teachers...`}
                  />
                </div>
              </div>
            )}
            
            {!selectedCategory && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-lg">Select a category to view teachers</p>
                <p className="text-sm">Click on any category card above to filter teachers</p>
              </div>
            )}

            {/* View and Edit Dialogs */}
            <Dialog open={!!selectedTeacher} onOpenChange={(open) => { if (!open) { setSelectedTeacher(null); setViewMode(null); } }}>
              <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border-0 shadow-2xl">
                <DialogHeader className="pb-6">
                  <div className="relative">
                    {/* Background decorative elements */}
                    <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-green-400/20 to-teal-400/20 rounded-full blur-xl"></div>
                    <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-xl"></div>

                    <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-green-600 via-teal-600 to-blue-600 bg-clip-text text-transparent">
                      Teacher Profile
                    </DialogTitle>
                  </div>
                </DialogHeader>
                {selectedTeacher && (
                  <div className="space-y-6 pr-1">
                    {viewMode === "view" ? (
                      <div className="space-y-8">
                        {/* Hero Section with Enhanced Avatar */}
                        <div className="relative overflow-hidden bg-gradient-to-r from-green-600 via-teal-600 to-blue-600 rounded-2xl p-8 text-white shadow-2xl">
                          {/* Animated background pattern */}
                          <div className="absolute inset-0 opacity-10">
                            <div className="absolute inset-0" style={{
                              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                            }}></div>
                          </div>

                          <div className="relative flex flex-col md:flex-row items-center gap-8">
                            {/* Enhanced Avatar */}
                            <div className="relative group">
                              <div className="w-32 h-32 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl font-bold shadow-2xl border border-white/20 group-hover:scale-105 transition-transform duration-300">
                                {selectedTeacher.users.firstName.charAt(0)}{selectedTeacher.users.lastName.charAt(0)}
                              </div>
                              {/* Status indicator with animation */}
                              <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-white shadow-lg animate-pulse ${
                                selectedTeacher.teachers.isActive ? 'bg-gradient-to-br from-green-400 to-emerald-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                              }`}>
                                <div className="w-full h-full rounded-full bg-white/20 animate-ping"></div>
                              </div>
                              {/* Decorative ring */}
                              <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-spin" style={{animationDuration: '20s'}}></div>
                            </div>

                            {/* Teacher Info */}
                            <div className="flex-1 text-center md:text-left space-y-4">
                              <div>
                                <h2 className="text-4xl font-bold mb-2 drop-shadow-lg">
                                  {selectedTeacher.users.firstName} {selectedTeacher.users.lastName}
                                </h2>
                                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-green-100">
                                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                                    <span className="font-mono text-sm">ID: {selectedTeacher.teachers.teacherId}</span>
                                  </div>
                                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                                    <span className="text-sm">{getCategory(selectedTeacher)}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Enhanced Quick Stats */}
                              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                                <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm border border-white/20 ${
                                  selectedTeacher.teachers.isActive
                                    ? 'bg-gradient-to-r from-green-400/20 to-emerald-400/20 text-green-100'
                                    : 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 text-gray-200'
                                }`}>
                                  <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${selectedTeacher.teachers.isActive ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                                    {selectedTeacher.teachers.isActive ? 'Active Teacher' : 'Inactive Teacher'}
                                  </div>
                                </div>
                                {selectedTeacher.teachers.experience && (
                                  <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-green-100 border border-white/20 shadow-lg">
                                    {selectedTeacher.teachers.experience} years experience
                                  </div>
                                )}
                                {selectedTeacher.teachers.qualification && (
                                  <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-blue-100 border border-white/20 shadow-lg">
                                    {selectedTeacher.teachers.qualification}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="flex gap-3">
                              <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border-white/20 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                                <Mail className="w-5 h-5 mr-2" />
                                Email
                              </Button>
                              <Button size="lg" variant="secondary" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm border-white/20 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                                <Phone className="w-5 h-5 mr-2" />
                                Call
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Main Content Cards */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Contact Information Card */}
                          <Card className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                                  <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                  <CardTitle className="text-lg">Contact Information</CardTitle>
                                  <CardDescription>Personal contact details</CardDescription>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                  <Mail className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                </div>
                                <div className="flex-1">
                                  <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Email</div>
                                  <div className="font-medium text-gray-900 dark:text-white">{selectedTeacher.users.email}</div>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                  <Phone className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                </div>
                                <div className="flex-1">
                                  <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Phone</div>
                                  <div className="font-medium text-gray-900 dark:text-white">
                                    {selectedTeacher.users.phone || <span className="text-gray-400 italic">Not provided</span>}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          {/* Professional Information Card */}
                          <Card className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                                  <GraduationCap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                </div>
                                <div>
                                  <CardTitle className="text-lg">Professional Details</CardTitle>
                                  <CardDescription>Role and qualifications</CardDescription>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                                  <div className="text-xs text-indigo-600 dark:text-indigo-400 uppercase tracking-wide font-medium">Category</div>
                                  <div className="font-semibold text-gray-900 dark:text-white">{getCategory(selectedTeacher)}</div>
                                </div>

                                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                  <div className="text-xs text-green-600 dark:text-green-400 uppercase tracking-wide font-medium">Experience</div>
                                  <div className="font-semibold text-gray-900 dark:text-white">
                                    {selectedTeacher.teachers.experience ? `${selectedTeacher.teachers.experience} years` : <span className="text-gray-400 italic">—</span>}
                                  </div>
                                </div>
                              </div>

                              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                <div className="text-xs text-purple-600 dark:text-purple-400 uppercase tracking-wide font-medium">Qualification</div>
                                <div className="font-semibold text-gray-900 dark:text-white">
                                  {selectedTeacher.teachers.qualification || <span className="text-gray-400 italic">Not specified</span>}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Teaching Assignments Section */}
                        <Card className="hover:shadow-md transition-shadow">
                          <CardHeader>
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                                <BookOpen className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                              </div>
                              <div>
                                <CardTitle className="text-lg">Teaching Assignments</CardTitle>
                                <CardDescription>Current class and subject responsibilities</CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Class Teacher Assignment */}
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <Users className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                                  <h4 className="font-semibold text-gray-900 dark:text-white">Class Teacher</h4>
                                </div>
                                <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                                  {selectedTeacher.teachers.classTeacherOf ? (
                                    <div className="text-center">
                                      <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                                        {selectedTeacher.teachers.classTeacherOf}
                                      </div>
                                      <div className="text-sm text-gray-600 dark:text-gray-400">Assigned Class</div>
                                    </div>
                                  ) : (
                                    <div className="text-center text-gray-400 italic">
                                      Not assigned as class teacher
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Subject Teacher Assignment */}
                              <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                  <h4 className="font-semibold text-gray-900 dark:text-white">Subject Teacher</h4>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                  {selectedTeacher.teachers.subjectTeacherOf ? (
                                    <div className="text-center">
                                      <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                                        {selectedTeacher.teachers.subjectTeacherOf}
                                      </div>
                                      <div className="text-sm text-gray-600 dark:text-gray-400">Teaching Subject</div>
                                    </div>
                                  ) : (
                                    <div className="text-center text-gray-400 italic">
                                      No specific subject assigned
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => {
                              setViewMode("edit");
                              setIsAddDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4" />
                            Edit Details
                          </Button>
                          <Button
                            variant="outline"
                            className="flex items-center gap-2 sm:ml-auto"
                            onClick={() => { setSelectedTeacher(null); setViewMode(null); }}
                          >
                            <X className="w-4 h-4" />
                            Close
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <TeacherForm
                        readOnly={false}
                        initialData={{
                          firstName: selectedTeacher.users.firstName,
                          lastName: selectedTeacher.users.lastName,
                          email: selectedTeacher.users.email,
                          phone: selectedTeacher.users.phone,
                          teacherId: selectedTeacher.teachers.teacherId,
                          qualification: selectedTeacher.teachers.qualification || "",
                          experience: selectedTeacher.teachers.experience || 0,
                          category: getCategory(selectedTeacher),
                          classTeacherOf: selectedTeacher.teachers.classTeacherOf || "",
                          subjectTeacherOf: selectedTeacher.teachers.subjectTeacherOf || "",
                        }}
                        submitLabel="Save Changes"
                        onSubmit={(data) => updateTeacherMutation.mutate({ id: selectedTeacher.teachers.id, data: {
                          // teacher table fields
                          qualification: data.qualification,
                          experience: data.experience,
                          specialization: data.category,
                          classTeacherOf: data.classTeacherOf,
                          subjectTeacherOf: data.subjectTeacherOf,
                          // linked user fields
                          firstName: data.firstName,
                          lastName: data.lastName,
                          email: data.email,
                          phone: data.phone,
                        } })}
                        isLoading={updateTeacherMutation.isPending}
                        onCancel={() => { setSelectedTeacher(null); setViewMode(null); }}
                      />
                    )}
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
      </main>
    </div>
  </div>
);
}
