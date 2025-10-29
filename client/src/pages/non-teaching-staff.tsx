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
import { Edit, Eye, MoreHorizontal, Phone, Plus, ToggleLeft, ToggleRight, Upload, FileDown, Mail, X } from "lucide-react";
import { User } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { NonTeachingStaffForm } from "@/components/forms/non-teaching-staff-form";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import * as ExcelJS from 'exceljs';
import {
  Users,
  BookOpen,
  UserCog,
  Library,
  FileText,
  Dumbbell,
  Wrench,
  Trash2,
} from "lucide-react"

interface StaffData {
  staff: {
    id: string;
    staffId: string;
    category: string;
    department?: string;
    designation?: string;
    // Personal Information
    aadharNumber?: string;
    dateOfBirth?: string;
    gender?: string;
    bloodGroup?: string;
    address?: string;
    // Professional Information
    qualification?: string;
    experience?: number;
    previouslyWorkingInformation?: string;
    // Emergency Contact
    emergencyContactName?: string;
    emergencyContactRelationship?: string;
    emergencyContactNumber?: string;
    // System fields
    joinDate?: string;
    isActive: boolean;
  };
  users: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
  };
  // Allow for flexible API response structure
  id?: string;
  staffId?: string;
  category?: string;
  department?: string;
  designation?: string;
  aadharNumber?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  qualification?: string;
  experience?: number;
  previouslyWorkingInformation?: string;
  emergencyContactName?: string;
  emergencyContactRelationship?: string;
  emergencyContactNumber?: string;
  isActive?: boolean;
}

export default function NonTeachingStaff() {
  const { user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isBulkUploadDialogOpen, setIsBulkUploadDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<StaffData | null>(null);
  const [viewMode, setViewMode] = useState<"view" | "edit" | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  // Fetch non-teaching staff data
  const { data: staff = [], isLoading, error } = useQuery<StaffData[]>({
    queryKey: ["/alt-api/non-teaching-staff"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/alt-api/non-teaching-staff");
      const data = await res.json();
      return data as StaffData[];
    },
  });

  // Non-teaching staff categories with icons and colors
  const staffCategories = [
    { name: 'Admin Staff', icon: UserCog, color: 'text-red-600' },
    { name: 'Other Faculty', icon: Users, color: 'text-blue-600' },
    { name: 'Physical Education Teachers', icon: Dumbbell, color: 'text-green-600' },
    { name: 'Coaches', icon: Dumbbell, color: 'text-orange-600' },
    { name: 'Office Staff', icon: FileText, color: 'text-cyan-600' },
    { name: 'IT Library', icon: Library, color: 'text-teal-600' },
    { name: 'Helpers', icon: Wrench, color: 'text-yellow-600' },
    { name: 'Janitors', icon: Trash2, color: 'text-gray-600' },
  ] as const;

  const createStaffMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/alt-api/non-teaching-staff", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/alt-api/non-teaching-staff"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Staff member created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create staff member",
        variant: "destructive",
      });
    },
  });

  const updateStaffMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const payload = { ...data };
      if (typeof payload.salary === 'number') {
        payload.salary = String(payload.salary);
      }
      const res = await apiRequest("PUT", `/alt-api/non-teaching-staff/${id}`, payload);
      return res.json();
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ["/alt-api/non-teaching-staff"] });
      const prev = queryClient.getQueryData<StaffData[]>(["/alt-api/non-teaching-staff"]);
      if (prev) {
        const next = prev.map(s => s.staff.id === id ? {
          ...s,
          staff: {
            ...s.staff,
            designation: data.designation ?? s.staff.designation,
            experience: data.experience ?? s.staff.experience,
            category: data.category ?? s.staff.category,
            department: data.department ?? s.staff.department,
          },
          users: {
            ...s.users,
            firstName: data.firstName ?? s.users.firstName,
            lastName: data.lastName ?? s.users.lastName,
            email: data.email ?? s.users.email,
            phone: data.phone ?? s.users.phone,
          }
        } : s);
        queryClient.setQueryData(["/alt-api/non-teaching-staff"], next);
      }
      if (selectedStaff && selectedStaff.staff.id === id) {
        setSelectedStaff({
          ...selectedStaff,
          staff: {
            ...selectedStaff.staff,
            designation: data.designation ?? selectedStaff.staff.designation,
            experience: data.experience ?? selectedStaff.staff.experience,
            category: data.category ?? selectedStaff.staff.category,
            department: data.department ?? selectedStaff.staff.department,
          },
          users: {
            ...selectedStaff.users,
            firstName: data.firstName ?? selectedStaff.users.firstName,
            lastName: data.lastName ?? selectedStaff.users.lastName,
            email: data.email ?? selectedStaff.users.email,
            phone: data.phone ?? selectedStaff.users.phone,
          }
        });
      }
      return { prev } as any;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/alt-api/non-teaching-staff"] });
      setSelectedStaff(null);
      toast({ title: "Success", description: "Staff member updated successfully" });
    },
    onError: (error: any) => {
      const ctx: any = undefined;
      if (ctx?.prev) {
        queryClient.setQueryData(["/alt-api/non-teaching-staff"], ctx.prev);
      }
      toast({ title: "Error", description: error.message || "Failed to update staff member", variant: "destructive" });
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const res = await apiRequest("PUT", `/alt-api/non-teaching-staff/${id}`, { isActive });
      return res.json();
    },
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ["/alt-api/non-teaching-staff"] });
      const prev = queryClient.getQueryData<StaffData[]>(["/alt-api/non-teaching-staff"]);
      if (prev) {
        const next = prev.map(s => s.staff.id === id ? { ...s, staff: { ...s.staff, isActive } } : s);
        queryClient.setQueryData(["/alt-api/non-teaching-staff"], next);
      }
      if (selectedStaff && selectedStaff.staff.id === id) {
        setSelectedStaff({ ...selectedStaff, staff: { ...selectedStaff.staff, isActive } });
      }
      return { prev } as any;
    },
    onError: (error: any, _vars, context: any) => {
      if (context?.prev) {
        queryClient.setQueryData(["/alt-api/non-teaching-staff"], context.prev);
      }
      toast({ title: "Error", description: error.message || "Failed to update staff status", variant: "destructive" });
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Staff status updated successfully" });
    },
  });

  // Bulk upload functions
  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "File size must be less than 5MB",
        variant: "destructive",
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

      // Define valid categories
      const validCategories = ['Admin Staff', 'Other Faculty', 'Physical Education Teachers', 'Coaches', 'Office Staff', 'IT Library', 'Helpers', 'Janitors'];
      
      // Convert to JSON
      const jsonData = utils.sheet_to_json(firstSheet);
      setUploadProgress(25);
      
      // Process Excel data
      const staffMembers = jsonData.map((row: any, index: number) => {
        // Debug: Log the first few rows to see column names and data
        if (index < 3) {
          console.log(`Row ${index + 1} column names:`, Object.keys(row));
          console.log(`Row ${index + 1} data:`, row);
        }
        
        const categoryValue = (row['Category*'] || row['Category'] || '').trim();
        
        // Validate category
        if (!categoryValue || !validCategories.includes(categoryValue)) {
          throw new Error(
            `Invalid category in row ${index + 2}: "${categoryValue}". ` +
            `Must be one of: ${validCategories.join(', ')}`
          );
        }
        
        // Map Excel column names to database field names with multiple variations
        const staffData: any = {
          // User fields
          role: 'staff', // Assign staff role instead of admin
          staffId: (
            row['Staff ID'] || 
            row['Staff ID*'] || 
            row['StaffID'] || 
            row['Staff_ID'] || 
            row['ID'] || 
            ''
          ).toString().trim(),
          firstName: (
            row['First Name'] || 
            row['First Name*'] || 
            row['FirstName'] || 
            row['First_Name'] || 
            row['Name'] || 
            ''
          ).toString().trim(),
          lastName: (
            row['Last Name'] || 
            row['LastName'] || 
            row['Last_Name'] || 
            row['Surname'] || 
            ''
          ).toString().trim(),
          email: (
            row['Email'] || 
            row['Email*'] || 
            row['Email Address'] || 
            row['E-mail'] || 
            ''
          ).toString().trim().toLowerCase(),
          phone: (
            row['Phone'] || 
            row['Phone*'] || 
            row['Phone Number'] || 
            row['Mobile'] || 
            row['Contact'] || 
            row['Mobile Number'] || 
            ''
          ).toString().trim(),
          aadharNumber: (
            row['Aadhar Number'] || 
            row['Aadhaar Number'] || 
            row['Aadhar'] || 
            row['Aadhaar'] || 
            ''
          ).toString().trim(),
          dateOfBirth: (
            row['Date of Birth'] || 
            row['DOB'] || 
            row['Birth Date'] || 
            ''
          ).toString().trim(),
          gender: (
            row['Gender'] || 
            row['Sex'] || 
            ''
          ).toString().trim().toLowerCase(),
          bloodGroup: (
            row['Blood Group'] || 
            row['Blood Type'] || 
            ''
          ).toString().trim(),
          category: categoryValue,
          address: (
            row['Address'] || 
            row['Full Address'] || 
            ''
          ).toString().trim(),
          qualification: (
            row['Qualification'] || 
            row['Education'] || 
            row['Qualifications'] || 
            ''
          ).toString().trim(),
          experience: parseInt(
            row['Experience (Years)'] || 
            row['Experience'] || 
            row['Years of Experience'] || 
            '0'
          ) || 0,
          previouslyWorkingInformation: (
            row['Previously Working Information'] || 
            row['Previous Work'] || 
            row['Work History'] || 
            ''
          ).toString().trim(),
          emergencyContactName: (
            row['Emergency Contact Name'] || 
            row['Emergency Contact'] || 
            row['Contact Person'] || 
            ''
          ).toString().trim(),
          emergencyContactRelationship: (
            row['Relationship'] || 
            row['Relation'] || 
            row['Emergency Contact Relationship'] || 
            ''
          ).toString().trim(),
          emergencyContactNumber: (
            row['Emergency Contact Number'] || 
            row['Emergency Phone'] || 
            row['Emergency Mobile'] || 
            ''
          ).toString().trim(),
        };
        
        // Debug logging to see what data is being processed
        console.log(`Row ${index + 2} data:`, {
          staffId: staffData.staffId,
          phone: staffData.phone,
          firstName: staffData.firstName,
          email: staffData.email,
          rawRow: row
        });
        
        return staffData;
      });

      // Validate required fields - phone is optional
      const requiredFields = ['staffId', 'firstName', 'email', 'category'];
      const invalidRows: {row: number, missingFields: string[], name: string}[] = [];
      
      staffMembers.forEach((staff: any, index: number) => {
        const missingFields = requiredFields.filter(field => !staff[field]);
        if (missingFields.length > 0) {
          invalidRows.push({
            row: index + 2,
            missingFields,
            name: staff.firstName || 'Unknown'
          });
        }
      });

      if (invalidRows.length > 0) {
        const errorMessage = `Some rows are missing required fields:\n${invalidRows
          .map(r => `Row ${r.row} (${r.name}): Missing ${r.missingFields.join(', ')}`)
          .join('\n')}`;
        throw new Error(errorMessage);
      }

      // Upload to server
      setUploadProgress(50);
      
      // Debug: Log the final data being sent to API
      console.log('Sending staff data to API:', staffMembers);
      
      const response = await fetch('/alt-api/non-teaching-staff/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ staff: staffMembers }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload staff');
      }

      const result = await response.json();
      setUploadProgress(100);
      
      toast({
        title: "Success",
        description: `Successfully uploaded ${result.success || 0} staff members`,
        variant: "default"
      });
      
      queryClient.invalidateQueries({ queryKey: ["/alt-api/non-teaching-staff"] });
      
      setTimeout(() => {
        setIsBulkUploadDialogOpen(false);
        setSelectedFile(null);
        setIsUploading(false);
        setUploadProgress(0);
      }, 1500);
      
    } catch (error) {
      console.error('Error uploading staff:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to upload staff',
        variant: "destructive"
      });
      setIsUploading(false);
    }
  };

  const downloadTemplate = async () => {
    const ExcelJS = (await import('exceljs')).default;
    
    // Define category options
    const categoryOptions = ['Admin Staff', 'Other Faculty', 'Physical Education Teachers', 'Coaches', 'Office Staff', 'IT Library', 'Helpers', 'Janitors'];
    
    const templateData = [
      {
        'Staff ID*': 'ST001',
        'First Name*': 'John',
        'Last Name': 'Doe',
        'Email*': 'john.doe@school.edu',
        'Phone': '+91-9876543210',
        'Aadhar Number': '123456789012',
        'Date of Birth': '1985-01-15',
        'Gender': 'male',
        'Blood Group': 'O+',
        'Category*': 'Admin Staff',
        'Address': '123 Main Street, City, State',
        'Qualification': 'MBA, B.Com',
        'Experience (Years)': '5',
        'Previously Working Information': 'Previously worked at XYZ School for 3 years',
        'Emergency Contact Name': 'Jane Doe',
        'Relationship': 'Wife',
        'Emergency Contact Number': '+91-9876543211'
      }
    ];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Staff');

    type TemplateRow = { [key: string]: string | number | boolean | undefined };
    const headers = Object.keys(templateData[0] as TemplateRow);
    
    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    
    (templateData as TemplateRow[]).forEach(rowData => {
      const rowValues = headers.map(header => rowData[header]);
      worksheet.addRow(rowValues);
    });

    worksheet.columns = headers.map(header => ({
      header,
      key: header,
      width: header === 'Category*' ? 25 : Math.max(header.length, 15)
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
      for (let i = 2; i <= 1000; i++) {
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
      fgColor: { argb: 'FFE6F3FF' } // Light blue background
    };

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'non_teaching_staff_template.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Group staff by category - handle both API response and empty state
  const staffByCategory = staff.reduce<Record<string, StaffData[]>>((acc, s) => {
    // Handle different possible API response structures
    const category = s?.staff?.category || s?.category;
    if (category && typeof category === 'string') {
      if (!acc[category]) acc[category] = [];
      acc[category].push(s);
    }
    return acc;
  }, {});

  const filteredStaff = selectedCategory ? staffByCategory[selectedCategory] || [] : staff;

  const columns: ColumnDef<StaffData>[] = [
    {
      accessorKey: "users.firstName",
      header: "Staff Member",
      size: 280,
      cell: ({ row }) => {
        const staffMember = row.original;
        return (
          <div className="flex items-center space-x-3 w-[280px]">
            <div className="w-8 h-8 bg-chart-3/10 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-medium text-chart-3">
                {staffMember.users.firstName.charAt(0)}{staffMember.users.lastName.charAt(0)}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-card-foreground whitespace-normal leading-tight">
                {staffMember.users.firstName} {staffMember.users.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                ID: {staffMember?.staff?.staffId || staffMember?.staffId || 'N/A'}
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
      accessorKey: "staff.category",
      header: "Category",
      size: 140,
      cell: ({ row }) => {
        const category = row.original?.staff?.category || row.original?.category || 'N/A';
        return (
          <div className="text-sm w-[140px]">{category}</div>
        );
      },
    },
    {
      accessorKey: "staff.experience",
      header: "Experience",
      size: 100,
      cell: ({ row }) => {
        const experience = row.original?.staff?.experience || row.original?.experience;
        return (
          <div className="text-sm w-[100px]">
            {experience ? `${experience} years` : "N/A"}
          </div>
        );
      },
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
      accessorKey: "staff.isActive",
      header: "Status",
      size: 80,
      cell: ({ row }) => {
        const isActive = row.original?.staff?.isActive ?? row.original?.isActive ?? true;
        return (
          <div className="w-[80px]">
            <Badge variant={isActive ? "default" : "secondary"}>
              {isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      size: 80,
      cell: ({ row }) => {
        const staffMember = row.original;
        const staffId = staffMember?.staff?.id || staffMember?.id || 'unknown';
        return (
          <div className="w-[80px]">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0" data-testid={`button-actions-${staffId}`}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { setSelectedStaff(staffMember); setViewMode("view"); }} data-testid={`action-view-${staffId}`}>
                  <Eye className="mr-2 h-4 w-4" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => { setSelectedStaff(staffMember); setViewMode("edit"); }} data-testid={`action-edit-${staffId}`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => toggleStatusMutation.mutate({
                    id: staffId,
                    isActive: !(staffMember?.staff?.isActive ?? staffMember?.isActive ?? true)
                  })}
                  data-testid={`action-toggle-${staffId}`}
                >
                  {(staffMember?.staff?.isActive ?? staffMember?.isActive ?? true) ? (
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
          title="Non-Teaching Staff"
          subtitle="Manage administrative and support staff"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading staff members...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <p className="text-destructive mb-2">Failed to load staff members</p>
                <p className="text-sm text-muted-foreground">Please try refreshing the page</p>
              </div>
            </div>
          ) : (
          <div className="space-y-4 sm:space-y-6">
            {/* Header Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">Non-Teaching Staff</h2>
                <p className="text-sm text-muted-foreground">
                  Total: {staff.length} staff members
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button data-testid="button-add-staff" className="w-full sm:w-auto">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Staff
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Staff Member</DialogTitle>
                    </DialogHeader>
                    <NonTeachingStaffForm
                      onSubmit={(data) => createStaffMutation.mutate({ ...data, role: 'staff' })}
                      isLoading={createStaffMutation.isPending}
                      onCancel={() => setIsAddDialogOpen(false)}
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
                      <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">Bulk Upload Staff</DialogTitle>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Upload a CSV or Excel file to import multiple staff members at once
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
                                    <th className="pb-2 pr-3 text-gray-700 dark:text-gray-300 font-medium">Staff ID*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">First Name*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Email*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Phone</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Category*</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Qualification</th>
                                    <th className="pb-2 px-2 text-gray-700 dark:text-gray-300 font-medium">Experience</th>
                                    <th className="pl-2 text-gray-700 dark:text-gray-300 font-medium">Emergency Contact</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr className="border-b border-gray-100 dark:border-gray-700">
                                    <td className="py-3 pr-3 font-mono text-blue-600 dark:text-blue-400">ST001</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">John</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">john@school.edu</td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">+91-9876543210</td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                        Admin Staff
                                      </span>
                                    </td>
                                    <td className="px-2 text-gray-900 dark:text-gray-100">MBA, B.Com</td>
                                    <td className="px-2">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                        5 years
                                      </span>
                                    </td>
                                    <td className="pl-2 text-gray-900 dark:text-gray-100">Jane Doe</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                          
                          {/* Instructions */}
                          <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                            <p><strong>Note:</strong> Fields marked with * are required. Category column has dropdown validation in the Excel template.</p>
                            <p>Required fields: Staff ID, First Name, Email, Category. Valid categories: Admin Staff, Other Faculty, Physical Education Teachers, Coaches, Office Staff, IT Library, Helpers, Janitors.</p>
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
              <h3 className="text-lg font-semibold">Select Category</h3>
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {staffCategories.map((category) => {
                  const staffInCategory = staffByCategory[category.name] || [];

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
                      <CardHeader className="p-3 sm:p-4">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm sm:text-base font-bold">{category.name}</CardTitle>
                          <div className="h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <category.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${category.color}`} />
                          </div>
                        </div>
                        <CardDescription className="mt-2">
                          <div className="flex items-center text-xs sm:text-sm text-muted-foreground">
                            <span>{staffInCategory.length} staff</span>
                          </div>
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Staff Table */}
            <div className="bg-card rounded-lg border">
              <div className="p-6">
                <DataTable
                  columns={columns}
                  data={filteredStaff}
                  searchKey="users.firstName"
                  searchPlaceholder={`Search ${selectedCategory || 'all'} staff...`}
                />
              </div>
            </div>
          </div>
          )}

          {/* View and Edit Dialogs */}
          <Dialog open={!!selectedStaff} onOpenChange={(open) => { if (!open) { setSelectedStaff(null); setViewMode(null); } }}>
            <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 border-0 shadow-2xl">
              <DialogHeader className="pb-6">
                <div className="relative">
                  {/* Background decorative elements */}
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-xl"></div>
                  <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-xl"></div>

                  <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
                    Staff Profile
                  </DialogTitle>
                </div>
              </DialogHeader>
              {selectedStaff && (
                <div className="space-y-8">
                  {viewMode === "view" ? (
                    <div className="space-y-8">
                      {/* Hero Section with Enhanced Avatar */}
                      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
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
                              {selectedStaff.users.firstName.charAt(0)}{selectedStaff.users.lastName.charAt(0)}
                            </div>
                            {/* Status indicator with animation */}
                            <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full border-4 border-white shadow-lg animate-pulse ${
                              (selectedStaff?.staff?.isActive ?? selectedStaff?.isActive ?? true) ? 'bg-gradient-to-br from-green-400 to-emerald-500' : 'bg-gradient-to-br from-gray-400 to-gray-500'
                            }`}>
                              <div className="w-full h-full rounded-full bg-white/20 animate-ping"></div>
                            </div>
                            {/* Decorative ring */}
                            <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-spin" style={{animationDuration: '20s'}}></div>
                          </div>

                          {/* Staff Info */}
                          <div className="flex-1 text-center md:text-left space-y-4">
                            <div>
                              <h2 className="text-4xl font-bold mb-2 drop-shadow-lg">
                                {selectedStaff.users.firstName} {selectedStaff.users.lastName}
                              </h2>
                              <div className="flex flex-wrap justify-center md:justify-start gap-4 text-purple-100">
                                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                                  <span className="font-mono text-sm">ID: {selectedStaff?.staff?.staffId || selectedStaff?.staffId || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
                                  <span className="text-sm">{selectedStaff?.staff?.category || selectedStaff?.category || 'N/A'}</span>
                                </div>
                              </div>
                            </div>

                            {/* Enhanced Quick Stats */}
                            <div className="flex flex-wrap justify-center md:justify-start gap-3">
                              <div className={`px-4 py-2 rounded-full text-sm font-semibold shadow-lg backdrop-blur-sm border border-white/20 ${
                                (selectedStaff?.staff?.isActive ?? selectedStaff?.isActive ?? true)
                                  ? 'bg-gradient-to-r from-green-400/20 to-emerald-400/20 text-green-100'
                                  : 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 text-gray-200'
                              }`}>
                                <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${(selectedStaff?.staff?.isActive ?? selectedStaff?.isActive ?? true) ? 'bg-green-400' : 'bg-gray-400'}`}></div>
                                  {(selectedStaff?.staff?.isActive ?? selectedStaff?.isActive ?? true) ? 'Active Staff' : 'Inactive Staff'}
                                </div>
                              </div>
                              {(selectedStaff?.staff?.experience || selectedStaff?.experience) && (
                                <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-purple-100 border border-white/20 shadow-lg">
                                  {(selectedStaff?.staff?.experience || selectedStaff?.experience)} years experience
                                </div>
                              )}
                              {(selectedStaff?.staff?.designation || selectedStaff?.designation) && (
                                <div className="px-4 py-2 rounded-full text-sm font-semibold bg-white/10 backdrop-blur-sm text-pink-100 border border-white/20 shadow-lg">
                                  {selectedStaff?.staff?.designation || selectedStaff?.designation}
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

                      {/* Enhanced Information Cards Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Contact Information Card */}
                        <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/50 dark:to-pink-950/50 backdrop-blur-sm overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-br from-purple-400/5 to-pink-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <CardHeader className="pb-6 relative">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                <Mail className="w-7 h-7 text-white" />
                              </div>
                              <div>
                                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Contact Information</CardTitle>
                                <CardDescription className="text-base">Personal contact details</CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-6 relative">
                            <div className="group/item p-4 bg-gradient-to-r from-white to-purple-50/50 dark:from-gray-800/50 dark:to-purple-900/20 rounded-xl border border-purple-100/50 dark:border-purple-800/50 hover:shadow-lg transition-all duration-300">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-800 dark:to-purple-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                                  <Mail className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                                </div>
                                <div className="flex-1">
                                  <div className="text-xs font-semibold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-1">Email Address</div>
                                  <div className="text-lg font-semibold text-gray-900 dark:text-white">{selectedStaff.users.email}</div>
                                </div>
                              </div>
                            </div>

                            <div className="group/item p-4 bg-gradient-to-r from-white to-pink-50/50 dark:from-gray-800/50 dark:to-pink-900/20 rounded-xl border border-pink-100/50 dark:border-pink-800/50 hover:shadow-lg transition-all duration-300">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-800 dark:to-pink-700 rounded-xl flex items-center justify-center group-hover/item:scale-110 transition-transform duration-300">
                                  <Phone className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                                </div>
                                <div className="flex-1">
                                  <div className="text-xs font-semibold text-pink-600 dark:text-pink-400 uppercase tracking-wider mb-1">Phone Number</div>
                                  <div className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {selectedStaff.users.phone || <span className="text-gray-400 italic font-normal">Not provided</span>}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        {/* Professional Information Card */}
                        <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-pink-50 to-indigo-50 dark:from-pink-950/50 dark:to-indigo-950/50 backdrop-blur-sm overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-br from-pink-400/5 to-indigo-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <CardHeader className="pb-6 relative">
                            <div className="flex items-center gap-4">
                              <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                                <UserCog className="w-7 h-7 text-white" />
                              </div>
                              <div>
                                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">Professional Details</CardTitle>
                                <CardDescription className="text-base">Role and qualifications</CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-6 relative">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="group/item p-5 bg-gradient-to-br from-pink-100/50 to-pink-200/50 dark:from-pink-900/30 dark:to-pink-800/30 rounded-xl border border-pink-200/50 dark:border-pink-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                                <div className="text-xs font-bold text-pink-600 dark:text-pink-400 uppercase tracking-wider mb-2">Category</div>
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{selectedStaff?.staff?.category || selectedStaff?.category || 'N/A'}</div>
                              </div>

                              <div className="group/item p-5 bg-gradient-to-br from-indigo-100/50 to-indigo-200/50 dark:from-indigo-900/30 dark:to-indigo-800/30 rounded-xl border border-indigo-200/50 dark:border-indigo-700/50 hover:shadow-xl transition-all duration-300 hover:scale-105">
                                <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">Experience</div>
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                  {(selectedStaff?.staff?.experience || selectedStaff?.experience) ? `${(selectedStaff?.staff?.experience || selectedStaff?.experience)} years` : <span className="text-gray-400 italic font-normal">N/A</span>}
                                </div>
                              </div>
                            </div>

                            <div className="group/item p-5 bg-gradient-to-br from-purple-100/50 to-purple-200/50 dark:from-purple-900/30 dark:to-purple-800/30 rounded-xl border border-purple-200/50 dark:border-purple-700/50 hover:shadow-xl transition-all duration-300">
                              <div className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Qualification</div>
                              <div className="text-xl font-bold text-gray-900 dark:text-white">
                                {(selectedStaff?.staff?.qualification || selectedStaff?.qualification) || <span className="text-gray-400 italic font-normal">Not specified</span>}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>

                      {/* Personal Information Section */}
                      <Card className="group hover:shadow-2xl transition-all duration-500 border-0 bg-gradient-to-br from-indigo-50 to-cyan-50 dark:from-indigo-950/50 dark:to-cyan-950/50 backdrop-blur-sm overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/5 to-cyan-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardHeader className="pb-6 relative">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                              <User className="w-7 h-7 text-white" />
                            </div>
                            <div>
                              <CardTitle className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-cyan-600 bg-clip-text text-transparent">Personal Information</CardTitle>
                              <CardDescription className="text-base">Personal and demographic details</CardDescription>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="relative">
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {/* Basic Info */}
                            <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-indigo-50/50 dark:from-gray-800/50 dark:to-indigo-900/20 rounded-xl border border-indigo-100/50 dark:border-indigo-800/50 hover:shadow-lg transition-all duration-300">
                              <h4 className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mb-4 flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 to-indigo-500 rounded-lg flex items-center justify-center">
                                  <span className="text-white text-sm font-bold">B</span>
                                </div>
                                Basic Information
                              </h4>
                              <div className="space-y-3">
                                <div className="flex justify-between items-center py-2 border-b border-indigo-100/50 dark:border-indigo-800/50">
                                  <span className="font-medium text-gray-600 dark:text-gray-400">Date of Birth</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{(selectedStaff?.staff?.dateOfBirth || selectedStaff?.dateOfBirth) || "Not specified"}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-indigo-100/50 dark:border-indigo-800/50">
                                  <span className="font-medium text-gray-600 dark:text-gray-400">Gender</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{(selectedStaff?.staff?.gender || selectedStaff?.gender) || "Not specified"}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-indigo-100/50 dark:border-indigo-800/50">
                                  <span className="font-medium text-gray-600 dark:text-gray-400">Blood Group</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{(selectedStaff?.staff?.bloodGroup || selectedStaff?.bloodGroup) || "Not specified"}</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                  <span className="font-medium text-gray-600 dark:text-gray-400">Aadhar Number</span>
                                  <span className="font-semibold text-gray-900 dark:text-white font-mono text-sm">{(selectedStaff?.staff?.aadharNumber || selectedStaff?.aadharNumber) || "Not specified"}</span>
                                </div>
                              </div>
                            </div>

                            {/* Emergency Contact */}
                            <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-cyan-50/50 dark:from-gray-800/50 dark:to-cyan-900/20 rounded-xl border border-cyan-100/50 dark:border-cyan-800/50 hover:shadow-lg transition-all duration-300">
                              <h4 className="text-lg font-bold text-cyan-600 dark:text-cyan-400 mb-4 flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-lg flex items-center justify-center">
                                  <span className="text-white text-sm font-bold">E</span>
                                </div>
                                Emergency Contact
                              </h4>
                              <div className="space-y-3">
                                <div className="py-2 border-b border-cyan-100/50 dark:border-cyan-800/50">
                                  <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Contact Name</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{(selectedStaff?.staff?.emergencyContactName || selectedStaff?.emergencyContactName) || "Not specified"}</span>
                                </div>
                                <div className="py-2 border-b border-cyan-100/50 dark:border-cyan-800/50">
                                  <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Relationship</span>
                                  <span className="font-semibold text-gray-900 dark:text-white">{(selectedStaff?.staff?.emergencyContactRelationship || selectedStaff?.emergencyContactRelationship) || "Not specified"}</span>
                                </div>
                                <div className="py-2">
                                  <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Phone Number</span>
                                  <span className="font-semibold text-gray-900 dark:text-white font-mono">{(selectedStaff?.staff?.emergencyContactNumber || selectedStaff?.emergencyContactNumber) || "Not specified"}</span>
                                </div>
                              </div>
                            </div>

                            {/* Address & History */}
                            <div className="space-y-4 p-6 bg-gradient-to-br from-white/80 to-teal-50/50 dark:from-gray-800/50 dark:to-teal-900/20 rounded-xl border border-teal-100/50 dark:border-teal-800/50 hover:shadow-lg transition-all duration-300">
                              <h4 className="text-lg font-bold text-teal-600 dark:text-teal-400 mb-4 flex items-center gap-2">
                                <div className="w-8 h-8 bg-gradient-to-br from-teal-400 to-teal-500 rounded-lg flex items-center justify-center">
                                  <span className="text-white text-sm font-bold">A</span>
                                </div>
                                Address & History
                              </h4>
                              <div className="space-y-3">
                                <div className="py-2 border-b border-teal-100/50 dark:border-teal-800/50">
                                  <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Address</span>
                                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{(selectedStaff?.staff?.address || selectedStaff?.address) || "Not specified"}</span>
                                </div>
                                <div className="py-2">
                                  <span className="font-medium text-gray-600 dark:text-gray-400 block mb-1">Previous Work</span>
                                  <span className="font-semibold text-gray-900 dark:text-white text-sm">{(selectedStaff?.staff?.previouslyWorkingInformation || selectedStaff?.previouslyWorkingInformation) || "Not specified"}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>

                      {/* Enhanced Action Buttons */}
                      <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                        <Button
                          variant="outline"
                          size="lg"
                          className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 dark:from-purple-950/50 dark:to-pink-950/50 border-purple-200/50 dark:border-purple-800/50 hover:shadow-lg transition-all duration-300"
                          onClick={() => {
                            setViewMode("edit");
                            setIsAddDialogOpen(true);
                          }}
                        >
                          <Edit className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                          <span className="font-semibold">Edit Details</span>
                        </Button>
                        <Button
                          variant="outline"
                          className="flex items-center gap-3 bg-gradient-to-r from-gray-50 to-slate-50 hover:from-gray-100 hover:to-slate-100 dark:from-gray-800/50 dark:to-slate-800/50 border-gray-200/50 dark:border-gray-700/50 hover:shadow-lg transition-all duration-300 sm:ml-auto"
                          onClick={() => { setSelectedStaff(null); setViewMode(null); }}
                        >
                          <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                          <span className="font-semibold">Close</span>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <NonTeachingStaffForm
                      initialData={{
                        staffId: selectedStaff?.staff?.staffId || selectedStaff?.staffId || '',
                        firstName: selectedStaff.users.firstName,
                        lastName: selectedStaff.users.lastName,
                        email: selectedStaff.users.email,
                        phone: selectedStaff.users.phone || '',
                        aadharNumber: selectedStaff?.staff?.aadharNumber || '',
                        dateOfBirth: selectedStaff?.staff?.dateOfBirth || '',
                        gender: selectedStaff?.staff?.gender || '',
                        bloodGroup: selectedStaff?.staff?.bloodGroup || '',
                        category: selectedStaff?.staff?.category || selectedStaff?.category || '',
                        address: selectedStaff?.staff?.address || '',
                        qualification: selectedStaff?.staff?.qualification || '',
                        experience: selectedStaff?.staff?.experience || 0,
                        previouslyWorkingInformation: selectedStaff?.staff?.previouslyWorkingInformation || '',
                        emergencyContactName: selectedStaff?.staff?.emergencyContactName || '',
                        emergencyContactRelationship: selectedStaff?.staff?.emergencyContactRelationship || '',
                        emergencyContactNumber: selectedStaff?.staff?.emergencyContactNumber || '',
                      }}
                      onSubmit={(viewMode as "view" | "edit" | null) === "edit" ? (data) => {
                        const staffId = selectedStaff?.staff?.id || selectedStaff?.id;
                        if (staffId) {
                          updateStaffMutation.mutate({ id: staffId, data });
                        }
                      } : undefined}
                      isLoading={updateStaffMutation.isPending}
                      readOnly={(viewMode as "view" | "edit" | null) === "view"}
                      submitLabel={(viewMode as "view" | "edit" | null) === "edit" ? "Update Staff" : undefined}
                      onCancel={() => {
                        setSelectedStaff(null);
                        setViewMode(null);
                      }}
                    />
                  )}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
