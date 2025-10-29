import { useState, useEffect, useRef, ChangeEvent } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { read, utils, write } from 'xlsx';
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { StudentForm } from "@/components/forms/student-form";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { Eye, Edit, Plus, MoreHorizontal, Users, FileDown, FileUp, Loader2, Upload, Mail, Phone, X, User } from "lucide-react";
import * as ExcelJS from 'exceljs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Baby,
  School,
  BookOpen,
  BookMarked,
  GraduationCap,
  User2,
} from "lucide-react";

interface StudentData {
  students: {
    id: string;
    studentId: string;
    grade: string;
    section: string;
    rollNumber: number;
    isActive: boolean;
    category?: "Nursery" | "Montessori" | "Primary" | "Higher Primary" | "High School" | "PUC";
    nationality?: string;
    placeOfBirth?: string;
    motherTongue?: string;
    religion?: string;
    caste?: string;
    aadharNumber?: string;
    dateOfBirth?: string;
    gender?: "male" | "female" | "other";
    bloodGroup?: string;
    address?: string;
    previousSchoolName?: string;
    previousSchoolAddress?: string;
    reasonForTransfer?: string;
    fatherName?: string;
    fatherOccupation?: string;
    fatherPhone?: string;
    fatherEmail?: string;
    motherName?: string;
    motherOccupation?: string;
    motherPhone?: string;
    motherEmail?: string;
    guardianName?: string;
    guardianPhone?: string;
    guardianEmail?: string;
    guardianRelationship?: string;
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
  const [isBulkUploadDialogOpen, setIsBulkUploadDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null);
  const [viewMode, setViewMode] = useState<"view" | "edit" | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<string | null>(null);
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Student categories with icons and colors
  const studentCategories = [
    { name: 'Nursery', grades: ['pre-KG', 'LKG', 'UKG'], icon: Baby, color: 'text-pink-600' },
    { name: 'Montessori', grades: ['mont1', 'mont2'], icon: School, color: 'text-purple-600' },
    { name: 'Primary', grades: ['1', '2', '3', '4'], icon: BookOpen, color: 'text-green-600' },
    { name: 'Higher Primary', grades: ['5', '6', '7'], icon: BookMarked, color: 'text-blue-500' },
    { name: 'High School', grades: ['8', '9', '10'], icon: GraduationCap, color: 'text-indigo-600' },
    { name: 'PUC', grades: ['11', '12'], icon: User2, color: 'text-orange-600' },
  ];

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Read the file
      setUploadProgress(10);
      const data = await selectedFile.arrayBuffer();
      const workbook = read(data);
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = utils.sheet_to_json(firstSheet);

      // Limit the number of rows to prevent memory issues
      const MAX_ROWS = 1000;
      if (jsonData.length > MAX_ROWS) {
        throw new Error(`File contains ${jsonData.length} rows, which exceeds the maximum limit of ${MAX_ROWS} rows. Please split your data into smaller files.`);
      }

      setUploadProgress(30);

      // Define valid categories and grades
      const validCategories = ['Nursery', 'Montessori', 'Primary', 'Higher Primary', 'High School', 'PUC'];
      const validGrades = ['pre-KG', 'LKG', 'UKG', 'mont1', 'mont2', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
      const validSections = ['A', 'B', 'C', 'D'];

      // Transform data to match the expected format
      const students = jsonData.map((row: any, index: number) => {
        // Get the category value
        const categoryValue = (row['Category*'] || row['Category'] || '').trim();

        // Validate category
        if (!categoryValue || !validCategories.includes(categoryValue)) {
          throw new Error(
            `Invalid category in row ${index + 2}: "${categoryValue}". ` +
            `Must be one of: ${validCategories.join(', ')}`
          );
        }

        // Get grade and validate
        const gradeValue = (row['Grade*'] || row['Grade'] || '').toString().trim();
        if (!gradeValue || !validGrades.includes(gradeValue)) {
          throw new Error(
            `Invalid grade in row ${index + 2}: "${gradeValue}". ` +
            `Must be one of: ${validGrades.join(', ')}`
          );
        }

        // Get section and validate
        const sectionValue = (row['Section*'] || row['Section'] || '').toString().trim();
        if (!sectionValue || !validSections.includes(sectionValue)) {
          throw new Error(
            `Invalid section in row ${index + 2}: "${sectionValue}". ` +
            `Must be one of: ${validSections.join(', ')}`
          );
        }

        // Map Excel column names to database field names
        const studentData: any = {
          studentId: (row['Student ID*'] || row['Student ID']).toString().trim(),
          firstName: (row['First Name*'] || row['First Name'] || '').toString().trim(),
          lastName: (row['Last Name*'] || row['Last Name'] || '').toString().trim(),
          email: (row['Email*'] || row['Email'] || '').toString().trim().toLowerCase(),
          phone: (row['Phone'] || '').toString().trim(),
          category: categoryValue,
          grade: gradeValue,
          section: sectionValue,

          // Personal Information
          nationality: (row['Nationality'] || '').toString().trim(),
          placeOfBirth: (row['Place of Birth'] || '').toString().trim(),
          motherTongue: (row['Mother Tongue'] || '').toString().trim(),
          religion: (row['Religion'] || '').toString().trim(),
          caste: (row['Caste'] || '').toString().trim(),
          aadharNumber: (row['Aadhar Number'] || '').toString().trim(),

          // Academic Information
          previousSchoolName: (row['Previous School Name'] || '').toString().trim(),
          previousSchoolAddress: (row['Previous School Address'] || '').toString().trim(),
          reasonForTransfer: (row['Reason for Transfer'] || '').toString().trim(),

          // Parent/Guardian Information
          fatherName: (row['Father Name*'] || row['Father Name'] || '').toString().trim(),
          fatherOccupation: (row['Father Occupation'] || '').toString().trim(),
          fatherPhone: (row['Father Phone'] || '').toString().trim(),
          fatherEmail: (row['Father Email'] || '').toString().trim().toLowerCase(),
          motherName: (row['Mother Name*'] || row['Mother Name'] || '').toString().trim(),
          motherOccupation: (row['Mother Occupation'] || '').toString().trim(),
          motherPhone: (row['Mother Phone'] || '').toString().trim(),
          motherEmail: (row['Mother Email'] || '').toString().trim().toLowerCase(),
          guardianName: (row['Guardian Name'] || '').toString().trim(),
          guardianPhone: (row['Guardian Phone'] || '').toString().trim(),
          guardianEmail: (row['Guardian Email'] || '').toString().trim().toLowerCase(),
          guardianRelationship: (row['Guardian Relationship'] || '').toString().trim(),

          // Legacy fields
          dateOfBirth: (row['Date of Birth'] || '').toString().trim(),
          gender: (row['Gender'] || '').toString().trim().toLowerCase(),
          address: (row['Address'] || '').toString().trim(),
          bloodGroup: (row['Blood Group'] || '').toString().trim(),
          rollNumber: parseInt(row['Roll Number'] || '0'),
          isActive: row['isActive'] === 'true' || row['isActive'] === true || row['isActive'] === '1' || row['isActive'] === 1
        };

        return studentData;
      });

      // Validate required fields
      const requiredFields = ['studentId', 'firstName', 'lastName', 'email', 'category', 'grade', 'section', 'fatherName', 'motherName'];
      const invalidRows: {row: number, missingFields: string[], studentId: string}[] = [];

      students.forEach((student: any, index: number) => {
        const missingFields = requiredFields.filter(field => !student[field]);
        if (missingFields.length > 0) {
          invalidRows.push({
            row: index + 2, // +2 because of 0-based index and header row
            missingFields,
            studentId: student.studentId || 'Unknown'
          });
        }
      });

      if (invalidRows.length > 0) {
        const errorMessage = `Some rows are missing required fields:\n${invalidRows
          .map(r => `Row ${r.row} (ID: ${r.studentId}): Missing ${r.missingFields.join(', ')}`)
          .join('\n')}`;
        throw new Error(errorMessage);
      }

      // Log the data being sent to the server for debugging
      console.log('Sending student data to server:', JSON.stringify(students, null, 2));

      // Upload to server
      setUploadProgress(50);

      const response = await fetch('/api/students/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ students }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload students');
      }

      const result = await response.json();
      setUploadProgress(100);

      // Show success message
      toast({
        title: "Success",
        description: `Successfully uploaded ${result.results?.successful?.length || 0} students`,
        variant: "default"
      });

      // Refresh the students list
      queryClient.invalidateQueries({ queryKey: ['/api/students'] });

      // Close the dialog after a short delay
      setTimeout(() => {
        setIsBulkUploadDialogOpen(false);
        setSelectedFile(null);
        setIsUploading(false);
        setUploadProgress(0);
      }, 1500);

    } catch (error) {
      console.error('Error uploading students:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to upload students',
        variant: "destructive"
      });
      setIsUploading(false);
    }
  };

  const downloadTemplate = async () => {
    // Import ExcelJS dynamically to handle server-side rendering
    const ExcelJS = (await import('exceljs')).default;

    // Sample data for the template
    const templateData = [
      {
        'Student ID*': 'S001',
        'First Name*': 'John',
        'Last Name*': 'Doe',
        'Email*': 'john.doe@example.com',
        'Phone': '1234567890',
        'Category*': 'Primary',
        'Grade*': '1',
        'Section*': 'A',
        'Father Name*': 'Robert Doe',
        'Father Occupation': 'Engineer',
        'Father Phone': '1234567890',
        'Father Email': 'robert.doe@example.com',
        'Mother Name*': 'Jane Doe',
        'Mother Occupation': 'Teacher',
        'Mother Phone': '9876543210',
        'Mother Email': 'jane.doe@example.com',
        'Nationality': 'Indian',
        'Place of Birth': 'Mumbai',
        'Mother Tongue': 'English',
        'Religion': 'Christian',
        'Caste': 'General',
        'Aadhar Number': '123456789012',
        'Previous School Name': 'ABC School',
        'Previous School Address': '123 Main St, Mumbai',
        'Reason for Transfer': 'Relocation',
        'Guardian Name': 'Robert Doe',
        'Guardian Phone': '1234567890',
        'Guardian Email': 'robert.doe@example.com',
        'Guardian Relationship': 'Father',
        'Date of Birth': '2015-01-15',
        'Gender': 'male',
        'Address': '456 Oak St, Mumbai',
        'Blood Group': 'A+',
        'Roll Number': '1',
        'isActive': 'true'
      },
      {
        'Student ID*': 'S002',
        'First Name*': 'Jane',
        'Last Name*': 'Smith',
        'Email*': 'jane.smith@example.com',
        'Phone': '9876543210',
        'Category*': 'Primary',
        'Grade*': '2',
        'Section*': 'B',
        'Father Name*': 'Michael Smith',
        'Father Occupation': 'Doctor',
        'Father Phone': '9876543210',
        'Father Email': 'michael.smith@example.com',
        'Mother Name*': 'Sarah Smith',
        'Mother Occupation': 'Nurse',
        'Mother Phone': '1234567890',
        'Mother Email': 'sarah.smith@example.com',
        'Nationality': 'Indian',
        'Place of Birth': 'Delhi',
        'Mother Tongue': 'Hindi',
        'Religion': 'Hindu',
        'Caste': 'OBC',
        'Aadhar Number': '987654321098',
        'Previous School Name': 'XYZ School',
        'Previous School Address': '789 Pine St, Delhi',
        'Reason for Transfer': 'Better facilities',
        'Guardian Name': 'Michael Smith',
        'Guardian Phone': '9876543210',
        'Guardian Email': 'michael.smith@example.com',
        'Guardian Relationship': 'Father',
        'Date of Birth': '2014-03-20',
        'Gender': 'female',
        'Address': '321 Elm St, Delhi',
        'Blood Group': 'B+',
        'Roll Number': '5',
        'isActive': 'true'
      }
    ];

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Students');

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
    } as ExcelJS.Column));

    // Define grade mappings for each category
    const gradeMappings = {
      'Nursery': ['pre-KG', 'LKG', 'UKG'],
      'Montessori': ['mont1', 'mont2'],
      'Primary': ['1', '2', '3', '4'],
      'Higher Primary': ['5', '6', '7'],
      'High School': ['8', '9', '10'],
      'PUC': ['11', '12']
    };

    // Create separate sheets for each category's grades
    Object.entries(gradeMappings).forEach(([category, grades]) => {
      const categorySheet = workbook.addWorksheet(`_${category}_grades`);
      categorySheet.getCell('A1').value = `${category} Grades`;
      grades.forEach((grade, index) => {
        categorySheet.getCell(`A${index + 2}`).value = grade;
      });
      // Hide the sheet
      categorySheet.state = 'hidden';
    });

    // Add data validation for Category column
    const categoryColIndex = headers.findIndex(h => h === 'Category*') + 1;
    if (categoryColIndex > 0) {
      const columnLetter = utils.encode_col(categoryColIndex - 1);

      // Create a named range for the category options
      const optionsSheet = workbook.addWorksheet('_category_options');
      const categoryOptions = ['Nursery', 'Montessori', 'Primary', 'Higher Primary', 'High School', 'PUC'];
      optionsSheet.getCell('A1').value = 'Category Options';
      categoryOptions.forEach((option, index) => {
        optionsSheet.getCell(`A${index + 2}`).value = option;
      });

      // Hide the options sheet
      optionsSheet.state = 'hidden';

      // Apply data validation to Category column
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

    // Add data validation for Grade column based on Category
    const gradeColIndex = headers.findIndex(h => h === 'Grade*') + 1;
    if (gradeColIndex > 0) {
      const gradeColumnLetter = utils.encode_col(gradeColIndex - 1);
      const categoryColumnLetter = utils.encode_col(categoryColIndex - 1);

      // Apply data validation to Grade column using VLOOKUP-like functionality
      for (let i = 2; i <= 2000; i++) {
        const gradeCell = worksheet.getCell(`${gradeColumnLetter}${i}`);
        const categoryCell = `${categoryColumnLetter}${i}`;

        // Use a formula that creates dynamic dropdown based on category
        // This uses Excel's INDEX+MATCH approach for dynamic validation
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
    link.download = 'students_import_template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (20MB for Excel files, 10MB for CSV)
    const maxSize = file.name.toLowerCase().endsWith('.csv') ? 10 * 1024 * 1024 : 20 * 1024 * 1024; // 10MB for CSV, 20MB for Excel
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: `File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the maximum limit of ${maxSize / (1024 * 1024)}MB for ${file.name.toLowerCase().endsWith('.csv') ? 'CSV' : 'Excel'} files.`,
        variant: "destructive"
      });
      return;
    }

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

  const { data: students = [], isLoading } = useQuery<StudentData[]>({
    queryKey: ["/api/students"],
    enabled: !!user,
  });

  // Get current teacher's information
  const { data: teacherData } = useQuery({
    queryKey: ["/alt-api/teachers"],
    enabled: !!user,
    select: (teachers: any[]) => {
      return teachers.find((teacher: any) => teacher.users.id === user?.id);
    }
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

  const updateStudentMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiRequest("PUT", `/api/students/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      setSelectedStudent(null);
      setViewMode(null);
      toast({ title: "Success", description: "Student updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update student", variant: "destructive" });
    },
  });

  // Reset grade and section when category changes
  useEffect(() => {
    setSelectedGrade(null);
    setSelectedSection(null);
  }, [selectedCategory]);

  // Reset section when grade changes
  useEffect(() => {
    setSelectedSection(null);
  }, [selectedGrade]);

  // Automatically select teacher's category when teacher data loads
  useEffect(() => {
    if (teacherData?.teachers.category && !selectedCategory) {
      setSelectedCategory(teacherData.teachers.category);
    }
  }, [teacherData, selectedCategory]);

  // Build grade -> section -> students map
  const gradeToSectionMap = students.reduce<Record<string, Record<string, StudentData[]>>>((acc, s) => {
    const grade = s.students.grade;
    const section = s.students.section;
    if (!acc[grade]) acc[grade] = {};
    if (!acc[grade][section]) acc[grade][section] = [];
    acc[grade][section].push(s);
    return acc;
  }, {});

  // Filter grades based on selected category and only include those with students
  const filteredGrades = Object.keys(gradeToSectionMap)
    .filter(grade => {
      // If no category is selected, show all grades with students
      if (!selectedCategory) return true;
      // Otherwise, only show grades that are in the selected category and have students
      const category = studentCategories.find(cat => cat.name === selectedCategory);
      return category?.grades.includes(grade);
    })
    .sort((a, b) => {
      // Special ordering for Nursery category
      if (selectedCategory === 'Nursery') {
        const nurseryOrder = ['pre-KG', 'LKG', 'UKG'];
        const aIndex = nurseryOrder.indexOf(a);
        const bIndex = nurseryOrder.indexOf(b);
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
      }

      // Default sorting for other categories
      const an = Number(a);
      const bn = Number(b);
      if (!Number.isNaN(an) && !Number.isNaN(bn)) return an - bn;
      return a.localeCompare(b);
    });

  const sectionsForSelectedGrade = selectedGrade ? Object.keys(gradeToSectionMap[selectedGrade] || {}).sort() : [];

  const filteredStudents: StudentData[] = selectedGrade && selectedSection
    ? (gradeToSectionMap[selectedGrade]?.[selectedSection] || [])
    : [];

  const columns: ColumnDef<StudentData>[] = [
    {
      id: "users.firstName",
      accessorKey: "users.firstName",
      header: "Student",
      size: 300,
      cell: ({ row }) => {
        const student = row.original;
        return (
          <div className="flex items-center space-x-3 w-[300px]">
            <div className="w-8 h-8 bg-chart-1/10 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-chart-1">
                {student.users.firstName.charAt(0)}{student.users.lastName.charAt(0)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-card-foreground whitespace-normal leading-tight">
                {student.users.firstName} {student.users.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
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
      size: 180,
      cell: ({ row }) => (
        <div className="text-sm w-[180px] truncate">{row.original.users.email}</div>
      ),
    },
    {
      accessorKey: "students.grade",
      header: "Grade",
      size: 100,
      cell: ({ row }) => (
        <div className="text-sm w-[100px]">
          Grade {row.original.students.grade}-{row.original.students.section}
        </div>
      ),
    },
    {
      accessorKey: "students.rollNumber",
      header: "Roll No",
      size: 80,
      cell: ({ row }) => (
        <div className="text-sm w-[80px]">{row.original.students.rollNumber}</div>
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
      accessorKey: "students.isActive",
      header: "Status",
      size: 80,
      cell: ({ row }) => (
        <div className="w-[80px]">
          <Badge variant={row.original.students.isActive ? "default" : "secondary"}>
            {row.original.students.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      size: 80,
      cell: ({ row }) => {
        const student = row.original;
        return (
          <div className="w-[80px]">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${student.students.id}`}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { setSelectedStudent(student); setViewMode("view"); }} data-testid={`action-view-${student.students.id}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSelectedStudent(student); setViewMode("edit"); }} data-testid={`action-edit-${student.students.id}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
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
          title={teacherData?.teachers.category ? `${teacherData.teachers.category} Students` : "Students"} 
          subtitle="Manage student information and enrollment"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">
                  {teacherData?.teachers.category ? `${teacherData.teachers.category} Students` : "Students"}
                </h2>
                <p className="text-muted-foreground">
                  Total: {students.length} students
                </p>
              </div>
              
              <div className="flex gap-3">
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-student">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Student
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-[95vw] max-h-[95vh] w-full h-full">
                    <DialogHeader>
                      <DialogTitle>Add New Student</DialogTitle>
                    </DialogHeader>
                    <StudentForm 
                      onSubmit={(data) => createStudentMutation.mutate(data)}
                      isLoading={createStudentMutation.isPending}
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
                      <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Upload Students</DialogTitle>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Upload a CSV or Excel file to import multiple students at once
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
                            Supported formats: .csv, .xlsx, .xls (Max 20MB for Excel, 10MB for CSV)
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
                                    <th className="pb-2 pr-3 text-gray-700 dark:text-gray-300 font-medium">Student ID*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">First Name*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Last Name*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Email*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Category*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Grade*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Section*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Father Name*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Mother Name*</th>
                                    <th className="pl-2 text-gray-700 dark:text-gray-300 font-medium">Status</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="py-3 pr-3 font-mono text-blue-600 dark:text-blue-400">S001</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">John</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">Doe</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">john@example.com</td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                                        Primary
                                      </span>
                                    </td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                        1
                                      </span>
                                    </td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                                        A
                                      </span>
                                    </td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">Robert Doe</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">Jane Doe</td>
                                    <td className="pl-2">
                                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                        Active
                                      </span>
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                          
                          {/* Instructions */}
                          <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                            <p><strong>Note:</strong> Fields marked with * are required. Category and Grade columns have dropdown validation in the Excel template.</p>
                            <p>The Grade dropdown will automatically filter based on your Category selection (e.g., Primary shows grades 1-4, PUC shows 11-12).</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            

            {/* Category Cards */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                {teacherData?.teachers.category ? `Your ${teacherData.teachers.category} Students` : "Select Category"}
              </h3>
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {studentCategories
                  .filter(category => !teacherData?.teachers.category || category.name === teacherData.teachers.category)
                  .map((category) => {
                  // Only count grades that have enrolled students
                  const gradesWithStudents = new Set(
                    students
                      .filter(s => category.grades.includes(s.students.grade))
                      .map(s => s.students.grade)
                  );
                  const gradeCount = gradesWithStudents.size;
                  const studentCount = students.filter(s => category.grades.includes(s.students.grade)).length;
                  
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
                            <span>{gradeCount} grades</span>
                            <span className="mx-2">•</span>
                            <span>{studentCount} students</span>
                          </div>
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Grades grid - Only show when category is selected */}
            {selectedCategory && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  {selectedCategory ? `${selectedCategory} Grades` : 'All Grades'}
                </h3>
                {filteredGrades.length > 0 ? (
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    {filteredGrades.map((grade) => {
                      const totalInGrade = Object.values(gradeToSectionMap[grade]).reduce((sum, arr) => sum + arr.length, 0);
                      const sectionCount = Object.keys(gradeToSectionMap[grade]).length;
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
                            setSelectedSection(null);
                          }}
                        >
                          <CardHeader className="p-4">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg font-semibold">Grade {grade}</CardTitle>
                              <div className="h-8 w-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-600 dark:text-blue-300">
                                  {grade === "pre-KG" ? "PK" :
                                   grade === "mont1" ? "M1" :
                                   grade === "mont2" ? "M2" :
                                   grade}
                                </span>
                              </div>
                            </div>
                            <CardDescription className="mt-2">
                              <div className="flex items-center text-sm text-muted-foreground">
                                <span>{totalInGrade} students</span>
                                <span className="mx-2">•</span>
                                <span>{sectionCount} {sectionCount === 1 ? 'section' : 'sections'}</span>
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
                      <Users className="h-10 w-10 text-muted-foreground/50" />
                      <p className="text-sm font-medium text-muted-foreground">
                        {selectedCategory 
                          ? 'No grades available for the selected category' 
                          : 'No grades found'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Sections under selected grade */}
            {selectedGrade && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Sections in Grade {selectedGrade}</h3>
                <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {sectionsForSelectedGrade.map((section) => {
                    const count = gradeToSectionMap[selectedGrade!][section]?.length || 0;
                    const isActive = selectedSection === section;
                    
                    return (
                      <Card 
                        key={section}
                        className={cn(
                          "cursor-pointer transition-all hover:shadow-md border",
                          isActive 
                            ? "border-primary shadow-md" 
                            : "border-border/50 hover:border-muted"
                        )}
                        onClick={() => setSelectedSection(section)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-muted-foreground">Section</p>
                              <p className="text-xl font-semibold">{section}</p>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center">
                              <span className="text-sm font-medium text-green-600 dark:text-green-300">{section}</span>
                            </div>
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            {count} {count === 1 ? 'student' : 'students'}
                          </p>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Students Table (filtered) */}
            {selectedCategory && selectedGrade && selectedSection ? (
              <div className="bg-card rounded-lg border">
                <div className="p-6">
                  <DataTable
                    columns={columns}
                    data={filteredStudents}
                    searchKey="users.firstName"
                    searchPlaceholder={`Search Grade ${selectedGrade}-${selectedSection} students...`}
                  />
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                {filteredGrades.length === 0 
                  ? selectedCategory 
                    ? "No students found in the selected category." 
                    : "No students found."
                  : "Select a category, grade, and section to view students."}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Student Details Dialog */}
      <Dialog open={!!selectedStudent} onOpenChange={(open) => { if (!open) { setSelectedStudent(null); setViewMode(null); } }}>
        <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border-0 shadow-2xl">
          <DialogHeader className="pb-6">
            <div className="relative">
              {/* Background decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-pink-400/20 to-orange-400/20 rounded-full blur-xl"></div>

              <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                Student Profile
              </DialogTitle>
            </div>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-8">
              {viewMode === "view" ? (
                <div className="space-y-8">
                  {/* Hero Section with Enhanced Avatar */}
                  <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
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
                          {selectedStudent.users.firstName.charAt(0)}{selectedStudent.users.lastName.charAt(0)}
                        </div>
                        {/* Status indicator with animation */}
                        <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-white shadow-lg animate-pulse ${
                          selectedStudent.students.isActive ? 'bg-gradient-to-br from-green-400 to-emerald-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                        }`}>
                          <div className="w-full h-full rounded-full bg-white/20 animate-ping"></div>
                        </div>
                        {/* Decorative ring */}
                        <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-spin" style={{animationDuration: '20s'}}></div>
                      </div>

                      {/* Student Info */}
                      <div className="flex-1 text-center md:text-left space-y-4">
                        <div>
                          <h2 className="text-4xl font-bold mb-2 drop-shadow-lg">
                            {selectedStudent.users.firstName} {selectedStudent.users.lastName}
                          </h2>
                          <div className="flex flex-wrap justify-center md:justify-start gap-4 text-blue-100">
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                              <span className="font-mono text-sm">ID: {selectedStudent.students.studentId}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                              <span className="text-sm">Grade {selectedStudent.students.grade}-{selectedStudent.students.section}</span>
                            </div>
                          </div>
                        </div>

                        {/* Enhanced Quick Stats */}
                        <div className="flex flex-wrap justify-center md:justify-start gap-3">
                          <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm border border-white/20 ${
                            selectedStudent.students.isActive
                              ? 'bg-gradient-to-r from-green-400/20 to-emerald-400/20 text-green-100'
                              : 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 text-gray-200'
                          }`}>
                            <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${selectedStudent.students.isActive ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                              {selectedStudent.students.isActive ? 'Active Student' : 'Inactive Student'}
                            </div>
                          </div>
                          <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-blue-100 border border-white/20 shadow-lg">
                            Roll No: {selectedStudent.students.rollNumber}
                          </div>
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

                  {/* Enhanced Information Cards Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Contact Information Card */}
                    <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 backdrop-blur-sm overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 to-indigo-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <CardHeader className="pb-6 relative">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                            <User className="w-7 h-7 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Contact Information</CardTitle>
                            <CardDescription className="text-base">Personal contact details</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6 relative">
                        <div className="group/item p-4 bg-gradient-to-r from-white to-blue-50/50 dark:from-gray-800/50 dark:to-blue-900/20 rounded-xl border border-blue-100/50 dark:border-blue-800/50 hover:shadow-lg transition-all duration-300">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-800 dark:to-blue-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                              <Mail className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1">
                              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">Email Address</div>
                              <div className="text-lg font-semibold text-gray-900 dark:text-white">{selectedStudent.users.email || <span className="text-gray-400 italic font-normal">Not provided</span>}</div>
                            </div>
                          </div>
                        </div>

                        <div className="group/item p-4 bg-gradient-to-r from-white to-indigo-50/50 dark:from-gray-800/50 dark:to-indigo-900/20 rounded-xl border border-indigo-100/50 dark:border-indigo-800/50 hover:shadow-lg transition-all duration-300">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-800 dark:to-indigo-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                              <Phone className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div className="flex-1">
                              <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">Phone Number</div>
                              <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                {selectedStudent.users.phone || <span className="text-gray-400 italic font-normal">Not provided</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Academic Information Card */}
                    <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50 backdrop-blur-sm overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/5 to-purple-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                      <CardHeader className="pb-6 relative">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                            <BookOpen className="w-7 h-7 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Academic Information</CardTitle>
                            <CardDescription className="text-base">Current academic details</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-6 relative">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="group/item p-5 bg-gradient-to-br from-indigo-100/50 to-indigo-200/50 dark:from-indigo-900/30 dark:to-indigo-800/30 rounded-xl border border-indigo-200/50 dark:border-indigo-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">Grade</div>
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">Grade {selectedStudent.students.grade}</div>
                          </div>

                          <div className="group/item p-5 bg-gradient-to-br from-green-100/50 to-green-200/50 dark:from-green-900/30 dark:to-green-800/30 rounded-xl border border-green-200/50 dark:border-green-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                            <div className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider mb-2">Section</div>
                            <div className="text-2xl font-bold text-gray-900 dark:text-white">Section {selectedStudent.students.section}</div>
                          </div>
                        </div>

                        <div className="group/item p-5 bg-gradient-to-br from-purple-100/50 to-purple-200/50 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl border border-purple-200/50 dark:border-purple-700/50 hover:shadow-xl transition-all duration-300">
                          <div className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Roll Number</div>
                          <div className="text-3xl font-bold text-gray-900 dark:text-white">{selectedStudent.students.rollNumber}</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Personal Information Section */}
                  <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-orange-50 to-pink-50 dark:from-orange-950/50 dark:to-pink-950/50 backdrop-blur-sm overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-400/5 to-pink-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <CardHeader className="pb-6 relative">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                          <User className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">Personal Information</CardTitle>
                          <CardDescription className="text-base">Personal and demographic details</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="relative">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Basic Info */}
                        <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-orange-50/50 dark:from-gray-800/50 dark:to-orange-900/20 rounded-xl border border-orange-100/50 dark:border-orange-800/50 hover:shadow-lg transition-all duration-300">
                          <h4 className="text-lg font-bold text-orange-600 dark:text-orange-400 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-sm font-bold">B</span>
                            </div>
                            Basic Information
                          </h4>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-orange-100/50 dark:border-orange-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Date of Birth</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).dateOfBirth || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-orange-100/50 dark:border-orange-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Gender</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).gender || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-orange-100/50 dark:border-orange-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Blood Group</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).bloodGroup || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Aadhar Number</span>
                              <span className="font-semibold text-gray-900 dark:text-white font-mono text-sm">{(selectedStudent.students as any).aadharNumber || "Not specified"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Place of Birth & Origin */}
                        <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-pink-50/50 dark:from-gray-800/50 dark:to-pink-900/20 rounded-xl border border-pink-100/50 dark:border-pink-800/50 hover:shadow-lg transition-all duration-300">
                          <h4 className="text-lg font-bold text-pink-600 dark:text-pink-400 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-pink-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-sm font-bold">O</span>
                            </div>
                            Place of Birth & Origin
                          </h4>
                          <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-pink-100/50 dark:border-pink-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Place of Birth</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).placeOfBirth || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-pink-100/50 dark:border-pink-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Nationality</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).nationality || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-pink-100/50 dark:border-pink-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Mother Tongue</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).motherTongue || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-pink-100/50 dark:border-pink-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Religion</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).religion || "Not specified"}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                              <span className="font-medium text-gray-600 dark:text-gray-400">Caste</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).caste || "Not specified"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Academic History */}
                        <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-yellow-50/50 dark:from-gray-800/50 dark:to-yellow-900/20 rounded-xl border border-yellow-100/50 dark:border-yellow-800/50 hover:shadow-lg transition-all duration-300">
                          <h4 className="text-lg font-bold text-yellow-600 dark:text-yellow-400 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-sm font-bold">A</span>
                            </div>
                            Previous Academic Details
                          </h4>
                          <div className="space-y-3">
                            <div className="py-2 border-b border-yellow-100/50 dark:border-yellow-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Previous School</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).previousSchoolName || "Not specified"}</span>
                            </div>
                            <div className="py-2 border-b border-yellow-100/50 dark:border-yellow-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">School Address</span>
                              <span className="font-semibold text-gray-900 dark:text-white text-sm">{(selectedStudent.students as any).previousSchoolAddress || "Not specified"}</span>
                            </div>
                            <div className="py-2">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Transfer Reason</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).reasonForTransfer || "Not specified"}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Parent/Guardian Information Section */}
                  <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-950/50 dark:to-teal-950/50 backdrop-blur-sm overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-400/5 to-teal-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <CardHeader className="pb-6 relative">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                          <Users className="w-7 h-7 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">Family Information</CardTitle>
                          <CardDescription className="text-base">Parent and guardian contact details</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="relative">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Father Details */}
                        <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-green-50/50 dark:from-gray-800/50 dark:to-green-900/20 rounded-xl border border-green-100/50 dark:border-green-800/50 hover:shadow-lg transition-all duration-300 hover:scale-105">
                          <h4 className="text-lg font-bold text-green-600 dark:text-green-400 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-sm font-bold">👨</span>
                            </div>
                            Father
                          </h4>
                          <div className="space-y-3">
                            <div className="py-2 border-b border-green-100/50 dark:border-green-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Name</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).fatherName}</span>
                            </div>
                            <div className="py-2 border-b border-green-100/50 dark:border-green-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Occupation</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).fatherOccupation || "Not specified"}</span>
                            </div>
                            <div className="py-2 border-b border-green-100/50 dark:border-green-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Phone</span>
                              <span className="font-semibold text-gray-900 dark:text-white font-mono">{(selectedStudent.students as any).fatherPhone || "Not specified"}</span>
                            </div>
                            <div className="py-2">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Email</span>
                              <span className="font-semibold text-gray-900 dark:text-white text-sm">{(selectedStudent.students as any).fatherEmail || "Not specified"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Mother Details */}
                        <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-teal-50/50 dark:from-gray-800/50 dark:to-teal-900/20 rounded-xl border border-teal-100/50 dark:border-teal-800/50 hover:shadow-lg transition-all duration-300 hover:scale-105">
                          <h4 className="text-lg font-bold text-teal-600 dark:text-teal-400 mb-4 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-teal-500 rounded-lg flex items-center justify-center">
                              <span className="text-white text-sm font-bold">👩</span>
                            </div>
                            Mother
                          </h4>
                          <div className="space-y-3">
                            <div className="py-2 border-b border-teal-100/50 dark:border-teal-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Name</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).motherName}</span>
                            </div>
                            <div className="py-2 border-b border-teal-100/50 dark:border-teal-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Occupation</span>
                              <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).motherOccupation || "Not specified"}</span>
                            </div>
                            <div className="py-2 border-b border-teal-100/50 dark:border-teal-800/50">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Phone</span>
                              <span className="font-semibold text-gray-900 dark:text-white font-mono">{(selectedStudent.students as any).motherPhone || "Not specified"}</span>
                            </div>
                            <div className="py-2">
                              <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Email</span>
                              <span className="font-semibold text-gray-900 dark:text-white text-sm">{(selectedStudent.students as any).motherEmail || "Not specified"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Guardian Details */}
                        {((selectedStudent.students as any).guardianName || (selectedStudent.students as any).guardianPhone || (selectedStudent.students as any).guardianEmail) && (
                          <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-cyan-50/50 dark:from-gray-800/50 dark:to-cyan-900/20 rounded-xl border border-cyan-100/50 dark:border-cyan-800/50 hover:shadow-lg transition-all duration-300 hover:scale-105">
                            <h4 className="text-lg font-bold text-cyan-600 dark:text-cyan-400 mb-4 flex items-center gap-2">
                              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-lg flex items-center justify-center">
                                <span className="text-white text-sm font-bold">👤</span>
                              </div>
                              Guardian
                            </h4>
                            <div className="space-y-3">
                              <div className="py-2 border-b border-cyan-100/50 dark:border-cyan-800/50">
                                <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Name</span>
                                <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).guardianName || "Not specified"}</span>
                              </div>
                              <div className="py-2 border-b border-cyan-100/50 dark:border-cyan-800/50">
                                <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Phone</span>
                                <span className="font-semibold text-gray-900 dark:text-white font-mono">{(selectedStudent.students as any).guardianPhone || "Not specified"}</span>
                              </div>
                              <div className="py-2 border-b border-cyan-100/50 dark:border-cyan-800/50">
                                <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Email</span>
                                <span className="font-semibold text-gray-900 dark:text-white text-sm">{(selectedStudent.students as any).guardianEmail || "Not specified"}</span>
                              </div>
                              <div className="py-2">
                                <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Relationship</span>
                                <span className="font-semibold text-gray-900 dark:text-white">{(selectedStudent.students as any).guardianRelationship || "Not specified"}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Enhanced Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                    <Button
                      variant="outline"
                      size="lg"
                      className="flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200/50 dark:border-blue-800/50 hover:shadow-lg transition-all duration-300"
                      onClick={() => {
                        setViewMode("edit");
                        setIsAddDialogOpen(true);
                      }}
                    >
                      <Edit className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      <span className="font-semibold">Edit Details</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="flex items-center gap-3 bg-gradient-to-r from-gray-50 to-slate-50 hover:from-gray-100 hover:to-slate-100 dark:from-gray-800/50 dark:to-slate-800/50 border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all duration-300 sm:ml-auto"
                      onClick={() => { setSelectedStudent(null); setViewMode(null); }}
                    >
                      <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      <span className="font-semibold">Close</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <StudentForm
                  readOnly={false}
                  initialData={{
                    firstName: selectedStudent.users.firstName,
                    lastName: selectedStudent.users.lastName,
                    email: selectedStudent.users.email,
                    phone: selectedStudent.users.phone,
                    category: (selectedStudent.students as any).category,
                    grade: selectedStudent.students.grade,
                    section: selectedStudent.students.section,
                    rollNumber: selectedStudent.students.rollNumber,
                    nationality: (selectedStudent.students as any).nationality,
                    placeOfBirth: (selectedStudent.students as any).placeOfBirth,
                    motherTongue: (selectedStudent.students as any).motherTongue,
                    religion: (selectedStudent.students as any).religion,
                    caste: (selectedStudent.students as any).caste,
                    aadharNumber: (selectedStudent.students as any).aadharNumber,
                    dateOfBirth: (selectedStudent.students as any).dateOfBirth,
                    gender: (selectedStudent.students as any).gender,
                    bloodGroup: (selectedStudent.students as any).bloodGroup,
                    address: (selectedStudent.students as any).address,
                    previousSchoolName: (selectedStudent.students as any).previousSchoolName,
                    previousSchoolAddress: (selectedStudent.students as any).previousSchoolAddress,
                    reasonForTransfer: (selectedStudent.students as any).reasonForTransfer,
                    fatherName: (selectedStudent.students as any).fatherName,
                    fatherOccupation: (selectedStudent.students as any).fatherOccupation,
                    fatherPhone: (selectedStudent.students as any).fatherPhone,
                    fatherEmail: (selectedStudent.students as any).fatherEmail,
                    motherName: (selectedStudent.students as any).motherName,
                    motherOccupation: (selectedStudent.students as any).motherOccupation,
                    motherPhone: (selectedStudent.students as any).motherPhone,
                    motherEmail: (selectedStudent.students as any).motherEmail,
                    guardianName: (selectedStudent.students as any).guardianName,
                    guardianPhone: (selectedStudent.students as any).guardianPhone,
                    guardianEmail: (selectedStudent.students as any).guardianEmail,
                    guardianRelationship: (selectedStudent.students as any).guardianRelationship,
                  } as any}
                  submitLabel="Save Changes"
                  onSubmit={(data) => updateStudentMutation.mutate({ id: selectedStudent.students.id, data })}
                  isLoading={updateStudentMutation.isPending}
                  onCancel={() => { setSelectedStudent(null); setViewMode(null); }}
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
