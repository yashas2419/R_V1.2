import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Layout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, Users, User, Calendar, TrendingUp } from "lucide-react";

interface Student {
  students: {
    id: string;
    studentId: string;
    grade: string;
    section: string;
    category: string;
    isActive: boolean;
  };
  users: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

interface AttendanceAnalytics {
  student: {
    id: string;
    name: string;
    class: string;
  };
  summary: {
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    excusedDays: number;
    attendancePercentage: number;
  };
  monthlyTrends?: Array<{
    month: string;
    present: number;
    absent: number;
    late: number;
    excused: number;
    percentage: number;
  }>;
  recentRecords?: Array<{
    date: string;
    status: string;
    remarks?: string;
  }>;
}

interface Course {
  id: string;
  name: string;
  description?: string;
  grade: string;
  category: string;
  isActive: boolean;
}

export default function Attendance() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedSession, setSelectedSession] = useState<'morning' | 'afternoon'>('morning');
  const [attendanceData, setAttendanceData] = useState<Record<string, { status: string; remarks: string }>>({});
  const [filters, setFilters] = useState({
    category: 'all',
    grade: 'all',
    section: 'all'
  });
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [attendanceDialogOpen, setAttendanceDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [screenSize, setScreenSize] = useState<'sm' | 'md' | 'lg'>('lg');

  // Check if user can mark attendance (admin or class teacher)
  const canMarkAttendance = user?.role === 'admin' || user?.role === 'teacher';

  // Fetch current teacher's complete information
  const { data: teacherData } = useQuery({
    queryKey: ["/alt-api/teachers"],
    enabled: !!user && user?.role === 'teacher',
    select: (teachers: any[]) => {
      return teachers.find((teacher: any) => teacher.users.id === user?.id);
    }
  });

  // Fetch students data
  const { data: studentsData = [] } = useQuery<Student[]>({
    queryKey: ["/alt-api/students"],
    enabled: !!user && canMarkAttendance,
  });

  // Get class students for class teachers, or all students for admin
  const getClassStudents = (): Student[] => {
    if (user?.role === 'admin') {
      return studentsData.filter((student: Student) => student.students.isActive);
    }
    
    if (user?.role === 'teacher' && teacherData?.teachers.classTeacherOf) {
      const [grade, section] = teacherData.teachers.classTeacherOf.split('-');
      return studentsData.filter((student: Student) => 
        student.students.grade === grade &&
        student.students.section === section &&
        student.students.isActive
      ).sort((a: Student, b: Student) => {
        const nameA = `${a.users.firstName} ${a.users.lastName}`.toLowerCase();
        const nameB = `${b.users.firstName} ${b.users.lastName}`.toLowerCase();
        return nameA.localeCompare(nameB);
      });
    }
    
    return [];
  };

  const classStudents = useMemo(() => getClassStudents(), [studentsData, user?.role, teacherData]);

  const getFilterOptions = () => {
    const categories = new Set<string>();
    const grades = new Set<string>();
    const sections = new Set<string>();

    classStudents.forEach(student => {
      categories.add(student.students.category);
      grades.add(student.students.grade);
      sections.add(student.students.section);
    });

    // Sort categories in educational hierarchy order
    const categoryOrder = ['Primary', 'Montessori', 'Nursery', 'Higher Primary', 'High School', 'PUC'];
    const sortedCategories = Array.from(categories).sort((a, b) => {
      const indexA = categoryOrder.indexOf(a);
      const indexB = categoryOrder.indexOf(b);

      // If both categories are in the predefined order, sort by that order
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }

      // If only one category is in the predefined order, prioritize it
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;

      // If neither is in the predefined order, sort alphabetically
      return a.localeCompare(b);
    });

    return {
      categories: sortedCategories,
      grades: Array.from(grades).sort(),
      sections: Array.from(sections).sort()
    };
  };

  const allFilterOptions = useMemo(() => getFilterOptions(), [classStudents]);

  // Get available grades for selected category
  const getAvailableGrades = () => {
    if (filters.category === 'all') {
      return allFilterOptions.grades;
    }
    return [...new Set(
      classStudents
        .filter(student => student.students.category === filters.category)
        .map(student => student.students.grade)
    )].sort();
  };

  // Get available sections for selected category and grade
  const getAvailableSections = () => {
    if (filters.category === 'all' && filters.grade === 'all') {
      return allFilterOptions.sections;
    }
    if (filters.category === 'all') {
      return [...new Set(
        classStudents
          .filter(student => student.students.grade === filters.grade)
          .map(student => student.students.section)
      )].sort();
    }
    if (filters.grade === 'all') {
      return [...new Set(
        classStudents
          .filter(student => student.students.category === filters.category)
          .map(student => student.students.section)
      )].sort();
    }
    return [...new Set(
      classStudents
        .filter(student =>
          student.students.category === filters.category &&
          student.students.grade === filters.grade
        )
        .map(student => student.students.section)
    )].sort();
  };

  const availableGrades = useMemo(() => getAvailableGrades(), [filters.category, allFilterOptions.grades, classStudents]);

  const availableSections = useMemo(() => getAvailableSections(), [filters, allFilterOptions.sections, classStudents]);

  const getFilteredStudents = () => {
    if (filters.category === 'all' && filters.grade === 'all' && filters.section === 'all') {
      return classStudents;
    }
    if (filters.category !== 'all' && filters.grade === 'all' && filters.section === 'all') {
      return classStudents.filter(student => student.students.category === filters.category);
    }
    if (filters.category === 'all' && filters.grade !== 'all' && filters.section === 'all') {
      return classStudents.filter(student => student.students.grade === filters.grade);
    }
    if (filters.category === 'all' && filters.grade === 'all' && filters.section !== 'all') {
      return classStudents.filter(student => student.students.section === filters.section);
    }
    if (filters.category !== 'all' && filters.grade !== 'all' && filters.section === 'all') {
      return classStudents.filter(student =>
        student.students.category === filters.category &&
        student.students.grade === filters.grade
      );
    }
    if (filters.category !== 'all' && filters.grade === 'all' && filters.section !== 'all') {
      return classStudents.filter(student =>
        student.students.category === filters.category &&
        student.students.section === filters.section
      );
    }
    if (filters.category === 'all' && filters.grade !== 'all' && filters.section !== 'all') {
      return classStudents.filter(student =>
        student.students.grade === filters.grade &&
        student.students.section === filters.section
      );
    }
    return classStudents.filter(student =>
      student.students.category === filters.category &&
      student.students.grade === filters.grade &&
      student.students.section === filters.section
    );
  };

  const filteredStudents = useMemo(() => getFilteredStudents(), [classStudents, filters]);

  // Pagination logic
  const paginationData = useMemo(() => {
    const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedStudents = filteredStudents.slice(startIndex, endIndex);
    return { totalPages, startIndex, endIndex, paginatedStudents };
  }, [filteredStudents, currentPage, itemsPerPage]);

  const { totalPages, startIndex, endIndex, paginatedStudents } = paginationData;

  // Reset to page 1 when filters change
  const handleFilterChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    setCurrentPage(1);
    setAttendanceData({}); // Clear attendance data when filters change
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const sessions = [
    { session: 'morning' as const, time: '9:00 AM' },
    { session: 'afternoon' as const, time: '1:30 PM' }
  ];

  const handleAttendanceChange = (studentId: string, status: string) => {
    setAttendanceData(prev => {
      const currentStatus = prev[studentId]?.status;
      // If clicking the same status, deselect it (clear the status)
      const newStatus = currentStatus === status ? "" : status;
      return {
        ...prev,
        [studentId]: { ...prev[studentId], status: newStatus }
      };
    });
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks }
    }));
  };

  // Fetch student attendance analytics
  const { data: studentAttendanceData, isLoading: attendanceLoading } = useQuery<AttendanceAnalytics>({
    queryKey: ["/alt-api/attendance/analytics/student", selectedStudent?.students.id],
    enabled: !!selectedStudent && attendanceDialogOpen,
  });

  const handleStudentClick = (student: Student) => {
    setSelectedStudent(student);
    setAttendanceDialogOpen(true);
  };

  // Fetch courses data for fallback courseId
  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/alt-api/courses"],
    enabled: !!user,
  });

  const getVisiblePages = useMemo(() => {
    const delta = 2; // pages to show on each side of current page
    const range = [];
    const rangeWithDots = [];

    // Responsive page limits: lg (8), md (6), sm (4) - reduced for mobile
    const maxVisible = screenSize === 'lg' ? 8 : screenSize === 'md' ? 5 : 4;

    // If total pages is small, show all pages without ellipsis
    if (totalPages <= maxVisible + 2) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    for (let i = Math.max(2, currentPage - delta);
         i <= Math.min(totalPages - 1, currentPage + delta);
         i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots.slice(0, maxVisible + 2); // +2 for first page and potential ellipsis
  }, [currentPage, totalPages, screenSize]);

  const handleSubmit = async () => {
    try {
      const today = new Date();
      
      // Get a valid courseId - use first available course or create fallback
      let courseId = courses.length > 0 ? courses[0].id : "general-attendance";
      
      const attendanceRecords: Array<{
        studentId: string;
        courseId: string;
        date: string;
        session: string;
        status: string;
        remarks?: string;
      }> = [];

      // Collect attendance data for each student who has been marked
      Object.entries(attendanceData).forEach(([studentId, data]) => {
        if (data.status && data.status.trim() !== "") {
          attendanceRecords.push({
            studentId,
            courseId,
            date: today.toISOString(), // Send as ISO string
            session: selectedSession,
            status: data.status,
            remarks: data.remarks || undefined,
          });
        }
      });

      if (attendanceRecords.length === 0) {
        toast({
          title: "No Attendance Marked",
          description: "Please mark attendance for at least one student.",
          variant: "destructive",
        });
        return;
      }

      // Submit all attendance records
      const submitPromises = attendanceRecords.map(record =>
        apiRequest("POST", "/api/attendance", record)
      );

      await Promise.all(submitPromises);

      // Invalidate queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["/api/attendance"] });

      toast({
        title: "Attendance Submitted",
        description: `${selectedSession.charAt(0).toUpperCase() + selectedSession.slice(1)} attendance marked successfully for ${attendanceRecords.length} student(s).`,
      });

      // Clear attendance data
      setAttendanceData({});
    } catch (error: any) {
      console.error("Attendance submission error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit attendance. Please try again.",
        variant: "destructive",
      });
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });

  // If user cannot mark attendance, show access denied
  if (!canMarkAttendance) {
    return (
      <Layout title="Attendance" subtitle="Access Denied">
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="w-full max-w-md">
            <CardContent className="p-6 text-center">
              <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Access Denied</h3>
              <p className="text-muted-foreground">
                Only administrators and class teachers can mark attendance.
              </p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  // If teacher is not a class teacher, show message
  if (user?.role === 'teacher' && !teacherData?.teachers.classTeacherOf) {
    return (
      <Layout title="Attendance" subtitle="Class Teacher Required">
        <div className="flex items-center justify-center min-h-[400px]">
          <Card className="w-full max-w-md">
            <CardContent className="p-6 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Class Teacher Required</h3>
              <p className="text-muted-foreground">
                Only class teachers can mark attendance. You are not assigned as a class teacher.
              </p>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Attendance" subtitle="Mark student attendance">
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
        <div className="space-y-8 animate-in fade-in-0 slide-in-from-bottom-4 duration-500 p-4 sm:p-6 lg:p-8">
        {/* Student Filter - Only for Admin */}
        {user?.role === 'admin' && (
        <Card className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white border-0 shadow-2xl animate-in fade-in-0 slide-in-from-left-4 duration-700 delay-100">
          <div className="absolute inset-0 bg-black/10 backdrop-blur-sm"></div>
          <div className="relative z-10">
            <CardContent className="p-8">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="flex items-center space-x-6">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
                    <Users className="w-8 h-8 text-white drop-shadow-lg" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2 drop-shadow-sm">Smart Student Filter</h2>
                    <p className="text-blue-100 text-base font-medium">Category → Grade → Section • Instant Results</p>
                  </div>
                </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white drop-shadow-sm">{filteredStudents.length}</div>
                    <p className="text-blue-100 text-sm font-medium">Total Students</p>
                  </div>
                </div>
              </div>

              {/* Filter Dropdowns */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20">
                  <Label htmlFor="category-filter" className="text-white font-semibold mb-3 block text-base">📚 Category</Label>
                  <Select
                    value={filters.category}
                    onValueChange={(value) => handleFilterChange({
                      category: value,
                      grade: 'all',
                      section: 'all'
                    })}
                  >
                    <SelectTrigger className="bg-white/95 text-gray-900 border-white/30 rounded-lg h-12 font-medium shadow-sm hover:bg-white transition-colors">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 backdrop-blur-sm border-white/30">
                      <SelectItem value="all" className="font-medium">🌟 All Categories</SelectItem>
                      {allFilterOptions.categories.map(category => (
                        <SelectItem key={category} value={category} className="font-medium">
                          {category === 'Nursery' && '🌱'}
                          {category === 'Montessori' && '🏫'}
                          {category === 'Primary' && '📖'}
                          {category === 'Higher Primary' && '🎓'}
                          {category === 'High School' && '🏛️'}
                          {category === 'PUC' && '🎯'}
                          {' '}{category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20">
                  <Label htmlFor="grade-filter" className="text-white font-semibold mb-3 block text-base">🎓 Grade</Label>
                  <Select
                    value={filters.grade}
                    onValueChange={(value) => handleFilterChange({
                      ...filters,
                      grade: value,
                      section: 'all'
                    })}
                    disabled={filters.category === 'all' && allFilterOptions.grades.length === 0}
                  >
                    <SelectTrigger className="bg-white/95 text-gray-900 border-white/30 rounded-lg h-12 font-medium shadow-sm hover:bg-white transition-colors disabled:opacity-60">
                      <SelectValue placeholder="All Grades" />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 backdrop-blur-sm border-white/30">
                      <SelectItem value="all" className="font-medium">📊 All Grades</SelectItem>
                      {availableGrades.map(grade => (
                        <SelectItem key={grade} value={grade} className="font-medium">Grade {grade}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-white/20">
                  <Label htmlFor="section-filter" className="text-white font-semibold mb-3 block text-base">🏷️ Section</Label>
                  <Select
                    value={filters.section}
                    onValueChange={(value) => handleFilterChange({ ...filters, section: value })}
                    disabled={(filters.category === 'all' && filters.grade === 'all') && allFilterOptions.sections.length === 0}
                  >
                    <SelectTrigger className="bg-white/95 text-gray-900 border-white/30 rounded-lg h-12 font-medium shadow-sm hover:bg-white transition-colors disabled:opacity-60">
                      <SelectValue placeholder="All Sections" />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 backdrop-blur-sm border-white/30">
                      <SelectItem value="all" className="font-medium">📋 All Sections</SelectItem>
                      {availableSections.map(section => (
                        <SelectItem key={section} value={section} className="font-medium">Section {section}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>
        )}

        {/* Session Selection */}
        <Card className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0 shadow-xl animate-in fade-in-0 slide-in-from-right-4 duration-700 delay-200 hover:shadow-2xl transition-shadow duration-300">
          <CardHeader className="pb-3 pt-4">
            <CardTitle className="text-lg font-bold flex items-center gap-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
              Choose Your Session
            </CardTitle>
            <p className="text-emerald-100 text-sm font-medium">Select the time period for attendance marking</p>
          </CardHeader>
          <CardContent className="pt-1 pb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sessions.map((session, index) => (
                <Button
                  key={session.session}
                  variant={selectedSession === session.session ? "secondary" : "outline"}
                  onClick={() => setSelectedSession(session.session)}
                  className={`
                    h-16 flex flex-col items-center justify-center gap-1 transition-all duration-300 transform hover:scale-105
                    ${selectedSession === session.session
                      ? 'bg-white text-emerald-600 border-2 border-white shadow-lg hover:bg-white'
                      : 'bg-white/10 border-white/30 text-white'
                    }
                  `}
                  style={{ animationDelay: `${300 + index * 100}ms` }}
                >
                  <span className="font-bold text-base capitalize">{session.session}</span>
                  <span className={`text-xs font-medium ${selectedSession === session.session ? 'text-emerald-700' : 'text-emerald-100'}`}>
                    {session.time}
                  </span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Students List */}
        {filteredStudents.length > 0 ? (
          <div className="w-full animate-in fade-in-0 slide-in-from-bottom-4 duration-700 delay-300">
            <Card className="bg-gradient-to-r from-slate-50 to-gray-100 border-0 shadow-lg mb-4">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">
                        {user?.role === 'teacher'
                          ? `📚 ${teacherData?.teachers.classTeacherOf} Class`
                          : `🎯 ${selectedSession.charAt(0).toUpperCase() + selectedSession.slice(1)} Attendance`
                        }
                      </h2>
                      <p className="text-gray-600 text-sm font-medium">
                        Showing {startIndex + 1}-{Math.min(endIndex, filteredStudents.length)} of {filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleSubmit}
                    disabled={Object.keys(attendanceData).length === 0}
                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 disabled:transform-none"
                  >
                    <CheckCircle className="w-5 h-5 mr-2" />
                    Submit Attendance ({Object.keys(attendanceData).filter(id => attendanceData[id]?.status && attendanceData[id].status.trim() !== "").length})
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="w-full bg-white rounded-2xl shadow-xl border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-4 border-b border-gray-200">
                <div className="grid grid-cols-12 gap-4 text-sm font-bold text-gray-700">
                  <div className="col-span-4 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Student Details
                  </div>
                  <div className="col-span-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Attendance Status
                  </div>
                  <div className="col-span-5 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Remarks
                  </div>
                </div>
              </div>

              <div className="max-h-screen overflow-y-auto">
                {/* Flat view for all users */}
                <div className="divide-y divide-gray-100">
                  {paginatedStudents.map((student, index) => (
                    <div
                      key={student.users.id}
                      className="px-4 sm:px-6 py-4 sm:py-5 hover:bg-gray-50/50 transition-all duration-200 animate-in fade-in-0 slide-in-from-left-2"
                      style={{ animationDelay: `${100 + index * 50}ms` }}
                    >
                      <div className="grid grid-cols-12 gap-3 sm:gap-4 items-start sm:items-center">
                        {/* Student Name */}
                        <div className="col-span-12 lg:col-span-4">
                          <Button
                            variant="ghost"
                            className="h-auto p-0 text-left justify-start w-full hover:bg-blue-50 rounded-lg transition-all duration-200 group active:scale-95"
                            onClick={() => handleStudentClick(student)}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center group-hover:from-blue-200 group-hover:to-purple-200 transition-all duration-200 group-active:scale-95">
                                <User className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <div className="font-bold text-base lg:text-lg text-gray-900 group-hover:text-blue-700 transition-colors">
                                  {student.users.firstName} {student.users.lastName}
                                </div>
                                <div className="text-xs lg:text-sm text-gray-500 font-medium">
                                  ID: {student.students.studentId} | {student.students.category} - Grade {student.students.grade} - Section {student.students.section}
                                </div>
                              </div>
                            </div>
                          </Button>
                        </div>

                        {/* Attendance Status */}
                        <div className="col-span-7 sm:col-span-4 lg:col-span-3">
                          <div className="flex gap-2 sm:gap-3">
                            <div
                              className={`flex items-center space-x-1 sm:space-x-2 p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                attendanceData[student.students.id]?.status === "present"
                                  ? 'bg-green-100 border-2 border-green-300'
                                  : 'bg-gray-50 border-2 border-gray-200 hover:bg-gray-100'
                              }`}
                              onClick={() => handleAttendanceChange(student.students.id, "present")}
                            >
                              <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center ${
                                attendanceData[student.students.id]?.status === "present"
                                  ? 'border-green-600 bg-green-600'
                                  : 'border-green-300'
                              }`}>
                                {attendanceData[student.students.id]?.status === "present" && (
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                              </div>
                              <Label className="flex items-center gap-1 text-xs sm:text-sm font-medium text-green-700 cursor-pointer">
                                <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span className="hidden xs:inline">Present</span>
                                <span className="xs:hidden text-xs font-bold opacity-60">P</span>
                              </Label>
                            </div>

                            <div
                              className={`flex items-center space-x-1 sm:space-x-2 p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                attendanceData[student.students.id]?.status === "absent"
                                  ? 'bg-red-100 border-2 border-red-300'
                                  : 'bg-gray-50 border-2 border-gray-200 hover:bg-gray-100'
                              }`}
                              onClick={() => handleAttendanceChange(student.students.id, "absent")}
                            >
                              <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center ${
                                attendanceData[student.students.id]?.status === "absent"
                                  ? 'border-red-600 bg-red-600'
                                  : 'border-red-300'
                              }`}>
                                {attendanceData[student.students.id]?.status === "absent" && (
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                              </div>
                              <Label className="flex items-center gap-1 text-xs sm:text-sm font-medium text-red-700 cursor-pointer">
                                <XCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span className="hidden xs:inline">Absent</span>
                                <span className="xs:hidden text-xs font-bold opacity-60">A</span>
                              </Label>
                            </div>

                            <div
                              className={`flex items-center space-x-1 sm:space-x-2 p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                                attendanceData[student.students.id]?.status === "late"
                                  ? 'bg-yellow-100 border-2 border-yellow-300'
                                  : 'bg-gray-50 border-2 border-gray-200 hover:bg-gray-100'
                              }`}
                              onClick={() => handleAttendanceChange(student.students.id, "late")}
                            >
                              <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center ${
                                attendanceData[student.students.id]?.status === "late"
                                  ? 'border-yellow-600 bg-yellow-600'
                                  : 'border-yellow-300'
                              }`}>
                                {attendanceData[student.students.id]?.status === "late" && (
                                  <div className="w-2 h-2 bg-white rounded-full"></div>
                                )}
                              </div>
                              <Label className="flex items-center gap-1 text-xs sm:text-sm font-medium text-yellow-700 cursor-pointer">
                                <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span className="hidden xs:inline">Late</span>
                                <span className="xs:hidden text-xs font-bold opacity-60">L</span>
                              </Label>
                            </div>
                          </div>
                        </div>

                        {/* Remarks */}
                        <div className="col-span-5 sm:col-span-8 lg:col-span-5">
                          <Input
                            placeholder="Remarks (optional)"
                            value={attendanceData[student.students.id]?.remarks || ""}
                            onChange={(e) => handleRemarksChange(student.students.id, e.target.value)}
                            className="w-full border-2 border-gray-200 rounded-lg focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all duration-200 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-4 py-4 bg-gray-50 border-t border-gray-200">
                  <div className="text-sm text-gray-600 order-2 sm:order-1">
                    Showing {startIndex + 1}-{Math.min(endIndex, filteredStudents.length)} of {filteredStudents.length} students
                  </div>
                  <div className="flex items-center justify-center gap-1 sm:gap-2 order-1 sm:order-2 flex-wrap overflow-x-auto max-w-full scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm min-w-[60px] sm:min-w-[80px]"
                    >
                      Previous
                    </Button>

                    {/* Responsive Pagination */}
                    <div className="flex items-center gap-0.5 sm:gap-1">
                      {getVisiblePages.map((page, index) => (
                        <Button
                          key={index}
                          variant={typeof page === 'number' && currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => typeof page === 'number' && setCurrentPage(page)}
                          disabled={typeof page !== 'number'}
                          className={`w-6 h-6 sm:w-8 sm:h-8 p-0 text-xs sm:text-sm ${
                            typeof page !== 'number'
                              ? 'cursor-default hover:bg-gray-100 text-gray-400'
                              : ''
                          }`}
                        >
                          {page}
                        </Button>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className="px-2 py-1 sm:px-3 sm:py-2 text-xs sm:text-sm min-w-[50px] sm:min-w-[70px]"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <Card className="bg-gradient-to-br from-gray-50 to-blue-50 border-2 border-dashed border-gray-300">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Users className="w-10 h-10 text-blue-500" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-gray-800">No Students Found</h3>
              <p className="text-gray-600 text-lg font-medium max-w-md mx-auto">
                {user?.role === 'teacher'
                  ? "No students are currently assigned to your class. Please contact your administrator."
                  : "No active students found in the system. Try adjusting your filters or contact support."
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Attendance Details Dialog */}
      <Dialog open={attendanceDialogOpen} onOpenChange={setAttendanceDialogOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white to-gray-50 border-0 shadow-2xl">
          <DialogHeader className="pb-4">
            <DialogTitle className="text-2xl font-bold flex items-center gap-3 text-gray-800">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              Student Attendance Analytics
            </DialogTitle>
          </DialogHeader>

          {selectedStudent && (
            <div className="space-y-6 animate-in fade-in-0 zoom-in-95 duration-300">
              {/* Student Info Card */}
              <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white border-0 shadow-xl">
                <CardContent className="p-6">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shadow-lg">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-2xl mb-2">
                        {selectedStudent.users.firstName} {selectedStudent.users.lastName}
                      </h3>
                      <p className="text-blue-100 text-lg font-medium">
                        ID: {selectedStudent.students.studentId} | {selectedStudent.students.category} - Grade {selectedStudent.students.grade} - Section {selectedStudent.students.section}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold">
                        {studentAttendanceData?.summary?.attendancePercentage || 0}%
                      </div>
                      <div className="text-blue-100 text-sm font-medium">Attendance Rate</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {attendanceLoading ? (
                <Card className="bg-white/50 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-12">
                    <div className="flex items-center justify-center">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                        <p className="text-gray-600 text-lg font-medium">Loading attendance analytics...</p>
                        <p className="text-gray-500 text-sm mt-1">Please wait while we fetch the data</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : studentAttendanceData ? (
                <>
                  {/* Attendance Summary */}
                  <Card className="bg-white border-0 shadow-xl">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-xl font-bold flex items-center gap-3 text-gray-800">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        Attendance Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200">
                          <div className="text-3xl font-bold text-blue-600 mb-2">{studentAttendanceData.summary.totalDays}</div>
                          <div className="text-sm font-semibold text-blue-700">Total Days</div>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200">
                          <div className="text-3xl font-bold text-green-600 mb-2">{studentAttendanceData.summary.presentDays}</div>
                          <div className="text-sm font-semibold text-green-700">Present</div>
                        </div>
                        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl border border-red-200">
                          <div className="text-3xl font-bold text-red-600 mb-2">{studentAttendanceData.summary.absentDays}</div>
                          <div className="text-sm font-semibold text-red-700">Absent</div>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-xl border border-yellow-200">
                          <div className="text-3xl font-bold text-yellow-600 mb-2">{studentAttendanceData.summary.attendancePercentage}%</div>
                          <div className="text-sm font-semibold text-yellow-700">Attendance Rate</div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm font-medium text-gray-600">
                          <span>Overall Attendance</span>
                          <span className="font-bold">{studentAttendanceData.summary.attendancePercentage}%</span>
                        </div>
                        <Progress value={studentAttendanceData.summary.attendancePercentage} className="h-3 bg-gray-200" />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Monthly Trends */}
                  {studentAttendanceData.monthlyTrends && studentAttendanceData.monthlyTrends.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="w-5 h-5" />
                          Monthly Trends
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {studentAttendanceData.monthlyTrends.slice(0, 6).map((trend: any) => (
                            <div key={trend.month} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                              <div className="font-medium">{trend.month}</div>
                              <div className="flex items-center gap-4 text-sm">
                                <span className="text-green-600">Present: {trend.present}</span>
                                <span className="text-red-600">Absent: {trend.absent}</span>
                                <Badge variant={trend.percentage >= 80 ? "default" : trend.percentage >= 60 ? "secondary" : "destructive"}>
                                  {trend.percentage}%
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Recent Records */}
                  {studentAttendanceData.recentRecords && studentAttendanceData.recentRecords.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Recent Attendance Records</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {studentAttendanceData.recentRecords.map((record: any, index: number) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                              <div className="font-medium">{record.date}</div>
                              <div className="flex items-center gap-2">
                                {record.status === 'present' && <CheckCircle className="w-4 h-4 text-green-600" />}
                                {record.status === 'absent' && <XCircle className="w-4 h-4 text-red-600" />}
                                {record.status === 'late' && <Clock className="w-4 h-4 text-yellow-600" />}
                                {record.status === 'excused' && <Clock className="w-4 h-4 text-blue-600" />}
                                <Badge variant={
                                  record.status === 'present' ? 'default' :
                                  record.status === 'absent' ? 'destructive' :
                                  record.status === 'late' ? 'secondary' : 'outline'
                                }>
                                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                </Badge>
                                {record.remarks && (
                                  <span className="text-sm text-muted-foreground ml-2">({record.remarks})</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No attendance data available for this student.
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </Layout>
  );
}
