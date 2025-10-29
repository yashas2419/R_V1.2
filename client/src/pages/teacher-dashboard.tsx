import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, Calendar, CheckSquare, MessageSquare, TrendingUp, GraduationCap, User, Mail, Phone, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface AttendanceFormProps {
  teacherData: any;
  studentsData: any[];
  onClose: () => void;
}

function AttendanceForm({ teacherData, studentsData, onClose }: AttendanceFormProps) {
  const { toast } = useToast();
  const [selectedGrade, setSelectedGrade] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [attendanceData, setAttendanceData] = useState<Record<string, { status: string; remarks: string }>>({});
  const [showStudentList, setShowStudentList] = useState(false);

  // Time slots as specified
  const timeSlots = [
    { value: "9-9:55", label: "9:00 AM - 9:55 AM" },
    { value: "9:55-10:50", label: "9:55 AM - 10:50 AM" },
    { value: "11:10-12:05", label: "11:10 AM - 12:05 PM" },
    { value: "12:05-1:00", label: "12:05 PM - 1:00 PM" },
    { value: "1:40-2:30", label: "1:40 PM - 2:30 PM" },
    { value: "2:30-3:20", label: "2:30 PM - 3:20 PM" },
    { value: "3:20-4:10", label: "3:20 PM - 4:10 PM" },
  ];

  // Get grades for teacher's category
  const categoryGrades = {
    "Nursery": ["pre-KG", "LKG", "UKG"],
    "Montessori": ["mont1", "mont2"],
    "Primary": ["1", "2", "3", "4"],
    "Higher Primary": ["5", "6", "7"],
    "High School": ["8", "9", "10"],
    "PUC": ["11", "12"],
  };

  const availableGrades = teacherData?.teachers.category ? categoryGrades[teacherData.teachers.category as keyof typeof categoryGrades] || [] : [];

  // Get sections for selected grade
  const availableSections = studentsData
    .filter(student => student.students.grade === selectedGrade && student.students.category === teacherData?.teachers.category)
    .map(student => student.students.section)
    .filter((section, index, arr) => arr.indexOf(section) === index)
    .sort();

  // Get courses for selected grade
  const availableCourses = [
    "Mathematics", "English", "Science", "Social Studies", "Hindi", "Physics", "Chemistry", "Biology", "Computer Science"
  ];

  // Filter students for selected criteria
  const filteredStudents = studentsData.filter(student => 
    student.students.category === teacherData?.teachers.category &&
    student.students.grade === selectedGrade &&
    student.students.section === selectedSection &&
    student.students.isActive
  ).sort((a, b) => {
    const nameA = `${a.users.firstName} ${a.users.lastName}`.toLowerCase();
    const nameB = `${b.users.firstName} ${b.users.lastName}`.toLowerCase();
    return nameA.localeCompare(nameB);
  });

  const handleShowStudents = () => {
    if (!selectedGrade || !selectedSection || !selectedCourse || !selectedTimeSlot) {
      toast({
        title: "Incomplete Selection",
        description: "Please select all required fields before proceeding.",
        variant: "destructive",
      });
      return;
    }
    setShowStudentList(true);
  };

  const handleAttendanceChange = (studentId: string, status: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], status }
    }));
  };

  const handleRemarksChange = (studentId: string, remarks: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks }
    }));
  };

  const handleSubmit = async () => {
    try {
      // Here you would typically send the attendance data to your API
      toast({
        title: "Attendance Submitted",
        description: "Attendance has been successfully marked.",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit attendance. Please try again.",
        variant: "destructive",
      });
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });

  return (
    <div className="space-y-6">
      {/* Selection Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
        {/* Category (Fixed) */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Category</Label>
          <div className="flex items-center gap-2">
            <Input 
              value={teacherData?.teachers.category || ""} 
              disabled 
              className="bg-muted"
            />
            <Badge variant="secondary">Fixed</Badge>
          </div>
        </div>

        {/* Grade */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Grade *</Label>
          <Select value={selectedGrade} onValueChange={setSelectedGrade}>
            <SelectTrigger>
              <SelectValue placeholder="Select grade" />
            </SelectTrigger>
            <SelectContent>
              {availableGrades.map(grade => (
                <SelectItem key={grade} value={grade}>
                  {grade === "pre-KG" ? "Pre-KG" : 
                   grade === "mont1" ? "Montessori 1" : 
                   grade === "mont2" ? "Montessori 2" : 
                   `Grade ${grade}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Section */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Section *</Label>
          <Select 
            value={selectedSection} 
            onValueChange={setSelectedSection}
            disabled={!selectedGrade}
          >
            <SelectTrigger>
              <SelectValue placeholder={selectedGrade ? "Select section" : "Select grade first"} />
            </SelectTrigger>
            <SelectContent>
              {availableSections.map(section => (
                <SelectItem key={section} value={section}>
                  Section {section}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Course */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Course *</Label>
          <Select value={selectedCourse} onValueChange={setSelectedCourse}>
            <SelectTrigger>
              <SelectValue placeholder="Select course" />
            </SelectTrigger>
            <SelectContent>
              {availableCourses.map(course => (
                <SelectItem key={course} value={course}>
                  {course}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date (Fixed) */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Date</Label>
          <div className="flex items-center gap-2">
            <Input value={today} disabled className="bg-muted" />
            <Badge variant="secondary">Today</Badge>
          </div>
        </div>

        {/* Time Slot */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Time Slot *</Label>
          <Select value={selectedTimeSlot} onValueChange={setSelectedTimeSlot}>
            <SelectTrigger>
              <SelectValue placeholder="Select time slot" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map(slot => (
                <SelectItem key={slot.value} value={slot.value}>
                  {slot.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Action Button */}
      {!showStudentList && (
        <div className="flex justify-center">
          <Button onClick={handleShowStudents} size="lg">
            Show Students ({filteredStudents.length})
          </Button>
        </div>
      )}

      {/* Student List */}
      {showStudentList && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Grade {selectedGrade} - Section {selectedSection} ({filteredStudents.length} students)
            </h3>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowStudentList(false)}>
                Back to Selection
              </Button>
              <Button onClick={handleSubmit}>
                Submit Attendance
              </Button>
            </div>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <div className="bg-muted/50 px-4 py-3 border-b">
              <div className="grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground">
                <div className="col-span-4">Student Name</div>
                <div className="col-span-3">Attendance Status</div>
                <div className="col-span-5">Remarks</div>
              </div>
            </div>
            
            <div className="divide-y">
              {filteredStudents.map((student) => (
                <div key={student.users.id} className="px-4 py-4">
                  <div className="grid grid-cols-12 gap-4 items-center">
                    {/* Student Name */}
                    <div className="col-span-4">
                      <div className="font-medium">
                        {student.users.firstName} {student.users.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        ID: {student.students.studentId}
                      </div>
                    </div>

                    {/* Attendance Status */}
                    <div className="col-span-3">
                      <RadioGroup
                        value={attendanceData[student.users.id]?.status || ""}
                        onValueChange={(value) => handleAttendanceChange(student.users.id, value)}
                        className="flex gap-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="present" id={`present-${student.users.id}`} />
                          <Label htmlFor={`present-${student.users.id}`} className="text-sm">Present</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="absent" id={`absent-${student.users.id}`} />
                          <Label htmlFor={`absent-${student.users.id}`} className="text-sm">Absent</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="late" id={`late-${student.users.id}`} />
                          <Label htmlFor={`late-${student.users.id}`} className="text-sm">Late</Label>
                        </div>
                      </RadioGroup>
                    </div>

                    {/* Remarks */}
                    <div className="col-span-5">
                      <Input
                        placeholder="Add remarks (optional)"
                        value={attendanceData[student.users.id]?.remarks || ""}
                        onChange={(e) => handleRemarksChange(student.users.id, e.target.value)}
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isAttendanceDialogOpen, setIsAttendanceDialogOpen] = useState(false);
  const [selectedGrade, setSelectedGrade] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [isStudentsDialogOpen, setIsStudentsDialogOpen] = useState(false);

  const { data: studentsData = [] } = useQuery<any[]>({
    queryKey: ["/alt-api/students"],
    enabled: !!user,
  });

  // Fetch current teacher's complete information
  const { data: teacherData } = useQuery({
    queryKey: ["/alt-api/teachers"],
    enabled: !!user,
    select: (teachers: any[]) => {
      return teachers.find((teacher: any) => teacher.users.id === user?.id);
    }
  });

  // Calculate student count for teacher's category
  const studentCount = teacherData?.teachers.category 
    ? studentsData.filter((student: any) => 
        student.students.category === teacherData.teachers.category && 
        student.students.isActive
      ).length 
    : 0;

  // Calculate classes count for teacher's category
  const classesCount = teacherData?.teachers.category
    ? new Set(
        studentsData
          .filter((student: any) => 
            student.students.category === teacherData.teachers.category && 
            student.students.isActive
          )
          .map((student: any) => `${student.students.grade}-${student.students.section}`)
      ).size
    : 0;

  const stats = [
    {
      title: "My Students",
      value: studentCount.toString(),
      description: `Across ${classesCount} ${classesCount === 1 ? 'class' : 'classes'}`,
      icon: Users,
    },
    {
      title: "Active Courses", 
      value: "4",
      description: "This semester",
      icon: BookOpen,
    },
    {
      title: "Today's Classes",
      value: "6",
      description: "2 completed, 4 remaining",
      icon: Calendar,
    },
    {
      title: "Pending Grades",
      value: "23",
      description: "Assignments to grade",
      icon: CheckSquare,
    },
  ];

  const recentActivities = [
    "Grade 10 Math - Assignment submitted by John Doe",
    "Grade 9 Physics - New quiz created for next week",
    "Grade 11 Chemistry - Lab report graded for Sarah Smith",
    "Grade 10 Math - Parent meeting scheduled with Jane Wilson",
  ];

  const handleClassTeacherClick = () => {
    if (teacherData?.teachers.classTeacherOf) {
      // Parse classTeacherOf like "10-A" to get grade "10" and section "A"
      const [grade, section] = teacherData.teachers.classTeacherOf.split('-');
      setSelectedGrade(grade);
      setSelectedSection(section);
      setIsStudentsDialogOpen(true);
    }
  }

  // Filter students by selected grade and section
  const classStudents = studentsData.filter(student => 
    student.students.grade === selectedGrade && 
    student.students.section === selectedSection &&
    student.students.category === teacherData?.teachers.category &&
    student.students.isActive
  ).sort((a, b) => {
    const nameA = `${a.users.firstName} ${a.users.lastName}`.toLowerCase();
    const nameB = `${b.users.firstName} ${b.users.lastName}`.toLowerCase();
    return nameA.localeCompare(nameB);
  });

  return (
    <Layout
      title="Teacher Dashboard"
      subtitle="Manage your classes, track student progress, and stay organized"
      onProfileClick={() => setIsProfileDialogOpen(true)}
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-teacher-dashboard">Teacher Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your classes, track student progress, and stay organized.
          </p>
        </div>
                {/* Class Teacher Banner */}
                {teacherData?.teachers.classTeacherOf && (
          <Card 
            className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-0 shadow-lg cursor-pointer hover:shadow-xl transition-shadow duration-200"
            onClick={handleClassTeacherClick}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <GraduationCap className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-1">Class Teacher</h2>
                    <p className="text-purple-100 text-lg">You are the class teacher for</p>
                    <p className="text-3xl font-bold text-yellow-300">{teacherData.teachers.classTeacherOf}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-6xl">👨‍🏫</div>
                  <p className="text-purple-100 text-sm">Leading the class</p>
                  <p className="text-purple-100 text-xs mt-1">Click to view students</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} data-testid={`card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid={`value-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Attendance Blocks */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Student Attendance for Teacher's Subject */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Student Attendance - Your Subject</span>
              </CardTitle>
            </CardHeader>
            <CardDescription className="ml-7">
              Attendance overview for students in your subject classes
            </CardDescription>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div>
                    <div className="text-sm font-medium text-green-800 dark:text-green-400">Present Today</div>
                    <div className="text-2xl font-bold text-green-900 dark:text-green-300">87</div>
                    <div className="text-xs text-green-600 dark:text-green-500">out of 95 students</div>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <CheckSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div>
                    <div className="text-sm font-medium text-blue-800 dark:text-blue-400">Monthly Average</div>
                    <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">91.5%</div>
                    <div className="text-xs text-blue-600 dark:text-blue-500">this month</div>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Teacher's Own Attendance */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5" />
                <span>Your Attendance</span>
              </CardTitle>
            </CardHeader>
            <CardDescription className="ml-7">
              Your personal attendance record
            </CardDescription>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div>
                    <div className="text-sm font-medium text-green-800 dark:text-green-400">Present Days</div>
                    <div className="text-2xl font-bold text-green-900 dark:text-green-300">22</div>
                    <div className="text-xs text-green-600 dark:text-green-500">this month</div>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                    <CheckSquare className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div>
                    <div className="text-sm font-medium text-blue-800 dark:text-blue-400">Attendance Rate</div>
                    <div className="text-2xl font-bold text-blue-900 dark:text-blue-300">95.7%</div>
                    <div className="text-xs text-blue-600 dark:text-blue-500">this month</div>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timetable Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Today's Timetable</span>
            </CardTitle>
            <CardDescription>
              Your class schedule for today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Morning Classes */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-blue-800 dark:text-blue-200">9:00 AM - 10:00 AM</span>
                    <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-1 rounded">Mathematics</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">Grade 10 Mathematics</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Room 201 • Class 10-A</div>
                  </div>
                </div>

                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-green-800 dark:text-green-200">10:15 AM - 11:15 AM</span>
                    <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 px-2 py-1 rounded">Physics</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">Grade 9 Physics</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Room 105 • Class 9-B</div>
                  </div>
                </div>

                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-purple-800 dark:text-purple-200">11:30 AM - 12:30 PM</span>
                    <span className="text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 px-2 py-1 rounded">Chemistry</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">Grade 11 Chemistry</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Lab 301 • Class 11-C</div>
                  </div>
                </div>

                {/* Afternoon Classes */}
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-orange-800 dark:text-orange-200">2:00 PM - 3:00 PM</span>
                    <span className="text-xs bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 px-2 py-1 rounded">Biology</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">Grade 10 Biology</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Lab 205 • Class 10-A</div>
                  </div>
                </div>

                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-red-800 dark:text-red-200">3:15 PM - 4:15 PM</span>
                    <span className="text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 px-2 py-1 rounded">English</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">Grade 9 English</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Room 103 • Class 9-B</div>
                  </div>
                </div>

                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-indigo-800 dark:text-indigo-200">4:30 PM - 5:30 PM</span>
                    <span className="text-xs bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 px-2 py-1 rounded">Computer Science</span>
                  </div>
                  <div className="text-sm text-gray-700 dark:text-gray-300">
                    <div className="font-medium">Grade 10 Computer Science</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Lab 401 • Class 10-A</div>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Total classes today:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">6 classes</span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-gray-600 dark:text-gray-400">Teaching hours:</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">7.5 hours</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {/* Recent Activity */}
          <Card data-testid="card-recent-activity">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Recent Activity</span>
              </CardTitle>
              <CardDescription>
                Latest updates from your classes
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentActivities.map((activity, index) => (
                <div key={index} className="text-sm p-2 bg-muted/30 rounded">
                  {activity}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card data-testid="card-attendance" className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setIsAttendanceDialogOpen(true)}>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckSquare className="h-5 w-5" />
                <span>Attendance</span>
              </CardTitle>
              <CardDescription>
                Mark attendance for your classes
              </CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="card-assignments">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5" />
                <span>Assignments</span>
              </CardTitle>
              <CardDescription>
                Create and grade assignments
              </CardDescription>
            </CardHeader>
          </Card>

          <Card data-testid="card-communication">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>Communication</span>
              </CardTitle>
              <CardDescription>
                Message students and parents
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>

      {/* Attendance Dialog */}
      <Dialog open={isAttendanceDialogOpen} onOpenChange={setIsAttendanceDialogOpen}>
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              Mark Attendance
            </DialogTitle>
          </DialogHeader>
          <AttendanceForm 
            teacherData={teacherData}
            studentsData={studentsData}
            onClose={() => setIsAttendanceDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>My Profile</DialogTitle>
          </DialogHeader>
          {teacherData && (
            <div className="space-y-6 pr-1">
              {/* Header Section with Avatar and Quick Actions */}
              <div className="flex items-center justify-between">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  {/* Avatar Section */}
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                      {teacherData.users.firstName.charAt(0)}{teacherData.users.lastName.charAt(0)}
                    </div>
                    <div className={cn(
                      "absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white",
                      teacherData.teachers.isActive ? 'bg-green-500' : 'bg-gray-400'
                    )}></div>
                  </div>

                  {/* Teacher Info */}
                  <div className="flex-1 space-y-2">
                    <div>
                      <h4 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {teacherData.users.firstName} {teacherData.users.lastName}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                        ID: {teacherData.teachers.teacherId}
                      </p>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex flex-wrap gap-2">
                      <Badge
                        variant={teacherData.teachers.isActive ? "default" : "secondary"}
                        className={teacherData.teachers.isActive ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" : ""}
                      >
                        {teacherData.teachers.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50">
                        {teacherData.teachers.category || "Not assigned"}
                      </Badge>
                      {teacherData.teachers.experience && (
                        <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50">
                          {teacherData.teachers.experience} years exp.
                        </Badge>
                      )}
                    </div>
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
                        <div className="font-medium text-gray-900 dark:text-white">{teacherData.users.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                      <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <Phone className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Phone</div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {teacherData.users.phone || <span className="text-gray-400 italic">Not provided</span>}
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
                        <div className="font-semibold text-gray-900 dark:text-white">{teacherData.teachers.category || <span className="text-gray-400 italic">Not assigned</span>}</div>
                      </div>

                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="text-xs text-green-600 dark:text-green-400 uppercase tracking-wide font-medium">Experience</div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {teacherData.teachers.experience ? `${teacherData.teachers.experience} years` : <span className="text-gray-400 italic">—</span>}
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-xs text-purple-600 dark:text-purple-400 uppercase tracking-wide font-medium">Qualification</div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {teacherData.teachers.qualification || <span className="text-gray-400 italic">Not specified</span>}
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
                        {teacherData.teachers.classTeacherOf ? (
                          <div className="text-center">
                            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                              {teacherData.teachers.classTeacherOf}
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
                        {teacherData.teachers.subjectTeacherOf ? (
                          <div className="text-center">
                            <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                              {teacherData.teachers.subjectTeacherOf}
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
                  className="flex items-center gap-2 sm:ml-auto"
                  onClick={() => setIsProfileDialogOpen(false)}
                >
                  <X className="w-4 h-4" />
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={isStudentsDialogOpen} onOpenChange={setIsStudentsDialogOpen}>
        <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto w-[95vw]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Students in Class {selectedGrade}-{selectedSection}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {classStudents.length} student{classStudents.length !== 1 ? 's' : ''} in your class
            </div>
            {classStudents.length > 0 ? (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted/50 px-4 py-3 border-b">
                  <div className="grid grid-cols-12 gap-4 text-sm font-medium text-muted-foreground">
                    <div className="col-span-4">Student Name</div>
                    <div className="col-span-3">Student ID</div>
                    <div className="col-span-2">Section</div>
                    <div className="col-span-3">Category</div>
                  </div>
                </div>
                <div className="divide-y max-h-96 overflow-y-auto">
                  {classStudents.map((student) => (
                    <div key={student.users.id} className="px-4 py-4">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-4">
                          <div className="font-medium">
                            {student.users.firstName} {student.users.lastName}
                          </div>
                        </div>
                        <div className="col-span-3">
                          <div className="text-sm text-muted-foreground">
                            {student.students.studentId}
                          </div>
                        </div>
                        <div className="col-span-2">
                          <Badge variant="outline">{student.students.section}</Badge>
                        </div>
                        <div className="col-span-3">
                          <Badge variant="secondary">{student.students.category}</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No students found in class {selectedGrade}-{selectedSection}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
