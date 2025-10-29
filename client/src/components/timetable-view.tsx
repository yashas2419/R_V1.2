import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Plus, Edit, Trash2, Clock, MapPin, Calendar, BookOpen, Users, AlertCircle, CheckCircle2, Loader2, ChevronLeft, ChevronRight, Sun, Zap, Star, Flame, Heart, Cloud } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Day icons and colors mapping (inspired by weekly-timetable)
const dayConfig = {
  Monday: { icon: Sun, color: "text-yellow-600", bgColor: "bg-yellow-50 dark:bg-yellow-900/20" },
  Tuesday: { icon: Zap, color: "text-orange-600", bgColor: "bg-orange-50 dark:bg-orange-900/20" },
  Wednesday: { icon: Star, color: "text-purple-600", bgColor: "bg-purple-50 dark:bg-purple-900/20" },
  Thursday: { icon: Flame, color: "text-red-600", bgColor: "bg-red-50 dark:bg-red-900/20" },
  Friday: { icon: Heart, color: "text-pink-600", bgColor: "bg-pink-50 dark:bg-pink-900/20" },
  Saturday: { icon: Cloud, color: "text-blue-600", bgColor: "bg-blue-50 dark:bg-blue-900/20" },
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Subject icons mapping
const subjectIcons: Record<string, string> = {
  "Mathematics": "🧮", "Physics": "⚛️", "Chemistry": "🧪", "Biology": "🧬",
  "English": "📚", "History": "🏛️", "Geography": "🌍", "Computer Science": "💻",
  "Physical Education": "⚽", "Art": "🎨", "Music": "🎵", "Library": "📖",
  "Play Time": "🎪", "Story Telling": "📖", "Art & Craft": "🎨",
  "Practical Life": "🧩", "Sensorial": "👁️", "Language": "💬", "Cultural Studies": "🌍",
  "Science": "🔬", "Social Studies": "🌍", "Hindi": "🔤", "Sanskrit": "🕉️"
};

interface TimetableEntry {
  id: string;
  category: string;
  grade: string;
  section: string;
  day: string;
  timeSlot: string;
  subject: string;
  academicYear: string;
  isActive: boolean;
  teachers?: {
    teacherId: string;
    firstName: string;
    lastName: string;
  };
  users?: {
    firstName: string;
    lastName: string;
  };
}

interface ScheduleSelection {
  [day: string]: {
    [timeSlot: string]: {
      subject: string;
    };
  };
}

const timeSlots = [
  "9:00-9:55",
  "9:55-10:50",
  "10:50-11:10(Break)",
  "11:10-12:05",
  "12:05-1:00",
  "1:00-1:40(Lunch)",
  "1:40-2:30",
  "2:30-3:20",
  "3:20-4:10"
];

// Create periods array like weekly-timetable component
const periods = [
  { id: 1, name: "Period 1", time: "9:00-9:55", isPreLunch: true },
  { id: 2, name: "Period 2", time: "9:55-10:50", isPreLunch: true },
  { id: "break", name: "Break", time: "10:50-11:10", isPreLunch: false },
  { id: 3, name: "Period 3", time: "11:10-12:05", isPreLunch: true },
  { id: 4, name: "Period 4", time: "12:05-1:00", isPreLunch: true },
  { id: "lunch", name: "Lunch Break", time: "1:00-1:40", isPreLunch: false },
  { id: 5, name: "Period 5", time: "1:40-2:30", isPreLunch: false },
  { id: 6, name: "Period 6", time: "2:30-3:20", isPreLunch: false },
  { id: 7, name: "Period 7", time: "3:20-4:10", isPreLunch: false },
];

const categories = ["Nursery", "Montessori", "Primary", "Higher Primary", "High School", "PUC"];

const categoryGrades: Record<string, string[]> = {
  "Nursery": ["pre-KG", "LKG", "UKG"],
  "Montessori": ["mont1", "mont2"],
  "Primary": ["1", "2", "3", "4"],
  "Higher Primary": ["5", "6", "7"],
  "High School": ["8", "9", "10"],
  "PUC": ["11", "12"]
};

export default function TimetableView() {
  // Get today's day (moved before state initialization)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const todayIndex = days.findIndex(day => day.toLowerCase() === today);

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedGrade, setSelectedGrade] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [selectedDayIndex, setSelectedDayIndex] = useState(todayIndex >= 0 ? todayIndex : 0);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimetableEntry | null>(null);
  const [scheduleSelections, setScheduleSelections] = useState<ScheduleSelection>({});
  const [formData, setFormData] = useState({
    category: "",
    grade: "",
    section: "",
    day: "",
    timeSlot: "",
    subject: "",
    academicYear: ""
  });

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const selectedDay = days[selectedDayIndex];
  const dayInfo = dayConfig[selectedDay as keyof typeof dayConfig];
  const isToday = selectedDay.toLowerCase() === today;

  const navigateDay = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setSelectedDayIndex(prev => prev > 0 ? prev - 1 : days.length - 1);
    } else {
      setSelectedDayIndex(prev => prev < days.length - 1 ? prev + 1 : 0);
    }
  };

  // Function to get current active period
  const getCurrentPeriod = () => {
    if (selectedDay.toLowerCase() !== today) return null;

    const now = currentTime;
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    // Simplified time parsing - using hardcoded minute values like weekly-timetable
    const periodTimes = periods.map((period, index) => {
      if (typeof period.id === 'string') {
        // Handle break periods with hardcoded times
        if (period.id === 'break') {
          return { index, id: period.id, start: 10 * 60 + 50, end: 11 * 60 + 10 };
        } else if (period.id === 'lunch') {
          return { index, id: period.id, start: 13 * 60, end: 13 * 60 + 40 };
        }
        return { index, id: period.id, start: 0, end: 0 };
      }

      // Handle regular periods with hardcoded times
      const timeMap: Record<number, { start: number, end: number }> = {
        1: { start: 9 * 60, end: 9 * 60 + 55 },
        2: { start: 9 * 60 + 55, end: 10 * 60 + 50 },
        3: { start: 11 * 60 + 10, end: 12 * 60 + 5 },
        4: { start: 12 * 60 + 5, end: 13 * 60 },
        5: { start: 13 * 60 + 40, end: 14 * 60 + 30 },
        6: { start: 14 * 60 + 30, end: 15 * 60 + 20 },
        7: { start: 15 * 60 + 20, end: 16 * 60 + 10 },
      };

      const periodTime = timeMap[period.id as number];
      return {
        index,
        id: period.id,
        start: periodTime?.start || 0,
        end: periodTime?.end || 0
      };
    });

    const activePeriod = periodTimes.find(period =>
      currentTimeInMinutes >= period.start && currentTimeInMinutes <= period.end
    );

    return activePeriod?.index || null;
  };

  const currentPeriodIndex = getCurrentPeriod();

  // Fetch sections based on actual student enrollment
  const { data: sectionsData, isLoading: sectionsLoading } = useQuery<{
    sections: string[];
    count: number;
    category: string;
    grade: string;
  }>({
    queryKey: ["sections", selectedCategory, selectedGrade],
    queryFn: async () => {
      if (!selectedCategory || !selectedGrade) return { sections: [], count: 0, category: "", grade: "" };

      const response = await fetch(`/alt-api/sections/${selectedCategory}/${selectedGrade}`);
      if (!response.ok) {
        throw new Error("Failed to fetch sections");
      }
      return response.json();
    },
    enabled: !!(selectedCategory && selectedGrade),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch timetable data
  const { data: timetableData = [], isLoading, error } = useQuery<TimetableEntry[]>({
    queryKey: ["timetables", selectedCategory, selectedGrade, selectedSection],
    queryFn: async () => {
      if (!selectedCategory || !selectedGrade || !selectedSection) return [];
      const response = await fetch(`/alt-api/timetables/class/${selectedCategory}/${selectedGrade}/${selectedSection}`);
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to fetch timetable data" }));
        throw new Error(error.message || "Failed to fetch timetable data");
      }
      const data = await response.json();
      return data.map((item: any) => ({
        ...item.timetables,
        teachers: item.teachers,
        users: item.users
      }));
    },
    enabled: !!(selectedCategory && selectedGrade && selectedSection),
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create timetable entry mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/alt-api/timetables", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to create timetable entry" }));
        throw new Error(error.message || "Failed to create timetable entry");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timetables"] });
      setIsCreateDialogOpen(false);
      resetForm();
      toast({
        title: "Schedule Created Successfully",
        description: "The timetable entries have been added to the schedule.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Create Schedule",
        description: error.message || "An unexpected error occurred while creating the schedule.",
        variant: "destructive",
      });
    }
  });

  // Update timetable entry mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await fetch(`/alt-api/timetables/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to update timetable entry" }));
        throw new Error(error.message || "Failed to update timetable entry");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timetables"] });
      setEditingEntry(null);
      resetForm();
      toast({
        title: "Schedule Updated Successfully",
        description: "The timetable entry has been updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Update Schedule",
        description: error.message || "An unexpected error occurred while updating the schedule.",
        variant: "destructive",
      });
    }
  });

  // Delete timetable entry mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/alt-api/timetables/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to delete timetable entry" }));
        throw new Error(error.message || "Failed to delete timetable entry");
      }
      // Handle 204 No Content response
      if (response.status === 204) {
        return { success: true };
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timetables"] });
      toast({
        title: "Schedule Entry Deleted",
        description: "The timetable entry has been removed from the schedule.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Delete Schedule Entry",
        description: error.message || "An unexpected error occurred while deleting the schedule entry.",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setFormData({
      category: selectedCategory,
      grade: selectedGrade,
      section: selectedSection,
      day: "",
      timeSlot: "",
      subject: "",
      academicYear: new Date().getFullYear().toString()
    });
    setScheduleSelections({});
  };

  const getFilteredSubjects = () => {
    const subjects: Record<string, string[]> = {
      "Nursery": ["Play Time", "Story Telling", "Art & Craft", "Music", "Physical Activity", "Nap Time"],
      "Montessori": ["Practical Life", "Sensorial", "Mathematics", "Language", "Cultural Studies", "Art"],
      "Primary": ["Mathematics", "English", "Science", "Social Studies", "Hindi", "Computer Science", "Physical Education", "Art", "Music", "Library"],
      "Higher Primary": ["Mathematics", "English", "Science", "Social Studies", "Hindi", "Sanskrit", "Computer Science", "Physical Education", "Art", "Music", "Library"],
      "High School": ["Mathematics", "English", "Physics", "Chemistry", "Biology", "History", "Geography", "Hindi", "Computer Science", "Physical Education", "Art", "Music"],
      "PUC": ["Mathematics", "English", "Physics", "Chemistry", "Biology", "Computer Science", "Economics", "Business Studies", "Accountancy", "Physical Education"]
    };

    return subjects[selectedCategory] || subjects["Primary"];
  };

  const handleCreate = () => {
    if (!selectedCategory || !selectedGrade || !selectedSection) {
      toast({
        title: "Selection Required",
        description: "Please select category, grade, and section first.",
        variant: "destructive",
      });
      return;
    }
    setFormData({
      category: selectedCategory,
      grade: selectedGrade,
      section: selectedSection,
      day: "",
      timeSlot: "",
      subject: "",
      academicYear: new Date().getFullYear().toString()
    });

    // Initialize schedule selections with empty values for periods
    const initialSelections = {} as ScheduleSelection;
    days.forEach(day => {
      initialSelections[day] = {};
      periods.forEach(period => {
        if (typeof period.id === 'number') { // Only create entries for actual class periods, not breaks
          initialSelections[day][period.time] = {
            subject: ""
          };
        }
      });
    });
    setScheduleSelections(initialSelections);
    setIsCreateDialogOpen(true);
  };

  const handleEdit = (entry: TimetableEntry) => {
    setEditingEntry(entry);
    setFormData({
      category: entry.category,
      grade: entry.grade,
      section: entry.section,
      day: entry.day,
      timeSlot: entry.timeSlot,
      subject: entry.subject,
      academicYear: entry.academicYear
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...formData };

    if (editingEntry) {
      updateMutation.mutate({ id: editingEntry.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getTimetableEntry = (day: string, periodTime: string) => {
    return timetableData.find((entry: TimetableEntry) => entry.day === day && entry.timeSlot === periodTime);
  };

  const updateScheduleSelection = (day: string, periodTime: string, field: string, value: string) => {
    setScheduleSelections((prev: ScheduleSelection) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [periodTime]: {
          ...prev[day]?.[periodTime],
          [field]: value
        }
      }
    }));
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <div className="text-center">
          <p className="text-lg font-medium text-gray-700">Loading timetable...</p>
          <p className="text-sm text-gray-500">Please wait while we fetch the schedule data</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-64 space-y-4">
        <AlertCircle className="w-12 h-12 text-red-500" />
        <div className="text-center">
          <p className="text-lg font-medium text-gray-700">Failed to load timetable</p>
          <p className="text-sm text-gray-500 mb-4">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
          <Button
            onClick={() => window.location.reload()}
            variant="outline"
            className="border-red-300 text-red-600 hover:bg-red-50"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Filters with Day Navigation */}
      <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
                  Weekly Timetable Management
                </CardTitle>
                <CardDescription className="text-blue-600/80 font-medium flex items-center space-x-2">
                  <span>Create and manage schedules for all classes</span>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">Admin View</Badge>
                </CardDescription>
              </div>
            </div>

            {/* Beautiful Day Navigation */}
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Category *
              </Label>
              <Select value={selectedCategory} onValueChange={(value) => {
                setSelectedCategory(value);
                setSelectedGrade(""); // Clear grade when category changes
                setSelectedSection(""); // Clear section when category changes
              }}>
                <SelectTrigger className="h-10 border-2 border-blue-200 hover:border-blue-300 focus:border-blue-500 transition-colors">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category} className="hover:bg-blue-50">
                      <div className="flex items-center space-x-2">
                        <BookOpen className="w-4 h-4 text-blue-500" />
                        <span>{category}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="grade" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Grade *
              </Label>
              <Select
                value={selectedGrade}
                onValueChange={(value) => {
                  setSelectedGrade(value);
                  setSelectedSection(""); // Clear section when grade changes
                }}
                disabled={!selectedCategory}
              >
                <SelectTrigger className={cn(
                  "h-10 border-2 transition-colors",
                  selectedCategory
                    ? "border-blue-200 hover:border-blue-300 focus:border-blue-500"
                    : "border-gray-200 bg-gray-50"
                )}>
                  <SelectValue placeholder="Select grade" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCategory && categoryGrades[selectedCategory]?.map(grade => (
                    <SelectItem key={grade} value={grade} className="hover:bg-blue-50">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-green-500" />
                        <span>{grade === "pre-KG" ? "Pre-KG" :
                               grade === "mont1" ? "Montessori 1" :
                               grade === "mont2" ? "Montessori 2" :
                               `Grade ${grade}`}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="section" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Section *
              </Label>
              <Select
                value={selectedSection}
                onValueChange={setSelectedSection}
                disabled={!selectedGrade || sectionsLoading}
              >
                <SelectTrigger className={cn(
                  "h-10 border-2 transition-colors",
                  selectedGrade && !sectionsLoading
                    ? "border-blue-200 hover:border-blue-300 focus:border-blue-500"
                    : "border-gray-200 bg-gray-50"
                )}>
                  <SelectValue placeholder={
                    sectionsLoading
                      ? "Loading sections..."
                      : !selectedGrade
                      ? "Select grade first"
                      : sectionsData?.sections.length === 0
                      ? "No sections available (no students enrolled)"
                      : "Select section"
                  } />
                  {sectionsLoading && <Loader2 className="w-4 h-4 ml-2 animate-spin text-gray-400" />}
                </SelectTrigger>
                <SelectContent>
                  {sectionsData?.sections.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      <Users className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-sm">No students enrolled in this grade</p>
                      <p className="text-xs text-gray-400">Sections will appear when students are enrolled</p>
                    </div>
                  ) : (
                    sectionsData?.sections.map(section => (
                      <SelectItem key={section} value={section} className="hover:bg-blue-50">
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4 text-purple-500" />
                          <span>Section {section}</span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={handleCreate}
                disabled={!selectedCategory || !selectedGrade || !selectedSection || sectionsLoading}
                className={`w-full h-10 font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 ${
                  !selectedCategory || !selectedGrade || !selectedSection || sectionsLoading
                    ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white'
                }`}
              >
                <Plus className="w-5 h-5 mr-2" />
                {!selectedCategory || !selectedGrade || !selectedSection
                  ? 'Select Category, Grade & Section'
                  : sectionsLoading
                  ? 'Loading...'
                  : 'Add Schedule'
                }
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timetable Grid */}
      {selectedCategory && selectedGrade && selectedSection && (
        <Card className="border-0 shadow-xl bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between mb-2">
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Weekly Timetable</span>
              </CardTitle>
              <div className="text-sm text-muted-foreground">
                {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {/* Day Navigation Buttons */}
            <div className="flex flex-wrap gap-2 mb-6">
              {days.map((day, index) => {
                const dayConfigItem = dayConfig[day as keyof typeof dayConfig];
                const DayIcon = dayConfigItem.icon;
                return (
                  <Button
                    key={day}
                    variant={selectedDayIndex === index ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedDayIndex(index)}
                    className={`relative flex items-center space-x-1 ${
                      day.toLowerCase() === today
                        ? "ring-2 ring-primary ring-offset-1"
                        : ""
                    }`}
                  >
                    <DayIcon className="h-3 w-3" />
                    <span>{day}</span>
                    {day.toLowerCase() === today && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
                    )}
                  </Button>
                );
              })}
            </div>

            {/* Class Information */}
            <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-blue-900 dark:text-blue-100">
                      {selectedCategory} - {selectedGrade === "pre-KG" ? "Pre-KG" :
                       selectedGrade === "mont1" ? "Montessori 1" :
                       selectedGrade === "mont2" ? "Montessori 2" :
                       `Grade ${selectedGrade}`} Section {selectedSection}
                    </div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      {timetableData.length} classes scheduled
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-xs">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span>Scheduled</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-blue-200 rounded-full"></div>
                    <span>Break</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Timetable for selected day - Vertical Cards Layout */}
            <div className="space-y-3">
              {periods.map((period, index) => {
                const entry = getTimetableEntry(selectedDay, period.time);
                const isCurrentPeriod = currentPeriodIndex === index;
                const isBreakSlot = period.id === "break" || period.id === "lunch";
                const isLunchSlot = period.id === "lunch";

                if (isBreakSlot) {
                  return (
                    <div
                      key={period.id}
                      className={`relative flex items-center justify-between p-4 rounded-lg border transition-all duration-300 ${
                        isCurrentPeriod
                          ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary shadow-lg ring-2 ring-primary/20"
                          : isLunchSlot
                          ? "bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-800"
                          : "bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-200 dark:border-blue-800"
                      }`}
                    >
                      {isCurrentPeriod && (
                        <div className="absolute -left-2 top-1/2 transform -translate-y-1/2">
                          <div className="w-4 h-4 bg-primary rounded-full animate-pulse"></div>
                        </div>
                      )}
                      <div className="flex items-center space-x-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl ${
                          isCurrentPeriod
                            ? "bg-gradient-to-br from-primary to-primary/80 shadow-primary/30"
                            : isLunchSlot
                            ? "bg-orange-100 dark:bg-orange-900/30"
                            : "bg-blue-100 dark:bg-blue-900/30"
                        }`}>
                          {isLunchSlot ? "🍽️" : "☕"}
                        </div>
                        <div>
                          <div className={`font-medium flex items-center space-x-2 ${
                            isCurrentPeriod
                              ? "text-primary"
                              : isLunchSlot
                              ? "text-orange-900 dark:text-orange-100"
                              : "text-blue-900 dark:text-blue-100"
                          }`}>
                            <span>{period.name}</span>
                            {isCurrentPeriod && (
                              <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                                🔴 LIVE
                              </span>
                            )}
                            {!isCurrentPeriod && <span className="text-sm">🌟 Time to recharge!</span>}
                          </div>
                          <div className={`text-sm ${
                            isCurrentPeriod
                              ? "text-primary/70"
                              : isLunchSlot
                              ? "text-orange-700 dark:text-orange-300"
                              : "text-blue-700 dark:text-blue-300"
                          }`}>
                            {period.time}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                if (!entry) {
                  return (
                    <div
                      key={period.id}
                      className="flex items-center justify-between p-4 rounded-lg border bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800/50"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 font-semibold">
                          {period.id}
                        </div>
                        <div>
                          <div className="font-medium text-gray-500">Free period</div>
                          <div className="text-sm text-gray-400">{period.time}</div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              day: selectedDay,
                              timeSlot: period.time,
                              subject: ""
                            });
                            handleCreate();
                          }}
                          className="text-xs bg-white/80 hover:bg-white border-gray-300 hover:border-blue-400 transition-colors"
                        >
                          <Plus className="w-3 h-3 mr-1" />
                          Schedule
                        </Button>
                      </div>
                    </div>
                  );
                }

                // Color scheme for different subjects
                const getSubjectColor = (subject: string) => {
                  const colorMap: Record<string, string> = {
                    'Mathematics': 'from-purple-500 to-purple-600',
                    'English': 'from-blue-500 to-blue-600',
                    'Science': 'from-green-500 to-green-600',
                    'Physics': 'from-teal-500 to-teal-600',
                    'Chemistry': 'from-orange-500 to-orange-600',
                    'Biology': 'from-emerald-500 to-emerald-600',
                    'Social Studies': 'from-amber-500 to-amber-600',
                    'History': 'from-red-500 to-red-600',
                    'Geography': 'from-cyan-500 to-cyan-600',
                    'Hindi': 'from-pink-500 to-pink-600',
                    'Computer Science': 'from-indigo-500 to-indigo-600',
                    'Physical Education': 'from-lime-500 to-lime-600',
                    'Art': 'from-rose-500 to-rose-600',
                    'Music': 'from-violet-500 to-violet-600',
                    'Play Time': 'from-yellow-500 to-yellow-600',
                    'Story Telling': 'from-sky-500 to-sky-600',
                    'Art & Craft': 'from-fuchsia-500 to-fuchsia-600',
                    'Practical Life': 'from-emerald-500 to-emerald-600',
                    'Sensorial': 'from-cyan-500 to-cyan-600',
                    'Language': 'from-blue-500 to-blue-600',
                    'Cultural Studies': 'from-amber-500 to-amber-600',
                    'Nap Time': 'from-gray-500 to-gray-600'
                  };
                  return colorMap[subject] || 'from-gray-500 to-gray-600';
                };

                return (
                  <div
                    key={period.id}
                    className={`relative flex items-center justify-between p-4 rounded-lg border transition-all duration-300 ${
                      isCurrentPeriod
                        ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary shadow-lg ring-2 ring-primary/20"
                        : period.isPreLunch
                        ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30"
                    }`}
                  >
                    {isCurrentPeriod && (
                      <div className="absolute -left-2 top-1/2 transform -translate-y-1/2">
                        <div className="w-4 h-4 bg-primary rounded-full animate-pulse"></div>
                      </div>
                    )}
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold shadow-lg ${
                        isCurrentPeriod
                          ? "bg-gradient-to-br from-primary to-primary/80 shadow-primary/30"
                          : period.isPreLunch
                          ? "bg-gradient-to-br from-blue-500 to-blue-600"
                          : "bg-gradient-to-br from-green-500 to-green-600"
                      }`}>
                        <span className="relative z-10 text-sm">{period.id}</span>
                      </div>
                      <div className="flex-1">
                        <div className={`font-medium flex items-center space-x-2`}>
                          <span className="text-lg">{subjectIcons[entry.subject] || "📚"}</span>
                          <span className="text-base">{entry.subject}</span>
                          {isCurrentPeriod && (
                            <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full">
                              🔴 LIVE
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {entry.teachers ? `${entry.teachers.firstName} ${entry.teachers.lastName}` : 'No teacher assigned'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${
                        isCurrentPeriod ? "text-primary font-bold" : ""
                      }`}>
                        {period.time}
                      </div>
                      {isCurrentPeriod && (
                        <div className="text-xs text-primary/70 mt-1">
                          Current class
                        </div>
                      )}
                      <div className="flex space-x-1 mt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(entry)}
                          className="h-7 px-2 bg-white/80 hover:bg-white border-gray-300 hover:border-blue-400 transition-colors"
                        >
                          <Edit className="w-3 h-3 text-blue-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => deleteMutation.mutate(entry.id)}
                          className="h-7 px-2 bg-white/80 hover:bg-white border-gray-300 hover:border-red-400 transition-colors"
                        >
                          <Trash2 className="w-3 h-3 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded"></div>
                <span>Pre-lunch periods</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-green-500 to-green-600 rounded"></div>
                <span>Post-lunch periods</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-orange-400 to-yellow-400 rounded"></div>
                <span>Break/Lunch</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-primary to-primary/80 rounded"></div>
                <span>Current period</span>
              </div>
            </div>

            {/* Live indicator */}
            {isToday && (
              <div className="mt-4 p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center space-x-2 text-sm">
                  <span className="text-lg">💡</span>
                  <span className="text-primary font-medium">
                    {currentPeriodIndex !== null
                      ? (() => {
                          const currentPeriodData = periods[currentPeriodIndex];
                          if (currentPeriodData && (currentPeriodData.id === "break" || currentPeriodData.id === "lunch")) {
                            return `You're on ${currentPeriodData.name.toLowerCase()} right now!`;
                          }
                          return `You're in period ${currentPeriodIndex + 1} right now!`;
                        })()
                      : "No classes scheduled at the current time."
                    }
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={isCreateDialogOpen || !!editingEntry} onOpenChange={(open) => {
        if (!open) {
          setIsCreateDialogOpen(false);
          setEditingEntry(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-none w-[95vw] h-[95vh] p-0 overflow-auto bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
          <div className="flex flex-col h-full">
            <DialogHeader className="p-4 pb-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  {editingEntry ? (
                    <Edit className="w-5 h-5 text-white" />
                  ) : (
                    <Plus className="w-5 h-5 text-white" />
                  )}
                </div>
                <div>
                  <DialogTitle className="text-xl font-bold text-gray-800 dark:text-gray-200">
                    {editingEntry ? 'Edit Schedule Entry' : 'Create Weekly Schedule'}
                  </DialogTitle>
                  <DialogDescription className="text-gray-600 dark:text-gray-400">
                    {editingEntry
                      ? 'Update the schedule entry details below.'
                      : `Create new schedule entries for ${selectedCategory} - ${selectedGrade === "pre-KG" ? "Pre-KG" :
                         selectedGrade === "mont1" ? "Montessori 1" :
                         selectedGrade === "mont2" ? "Montessori 2" :
                         `Grade ${selectedGrade}`} Section ${selectedSection}. Select subjects for each day and time slot.`
                    }
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="flex-1 overflow-hidden">
              {!editingEntry && (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-auto p-4">
                    <div className="mb-3">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertCircle className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                          Interactive Schedule Builder
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Use the dropdowns below to select subjects for each day and time slot. Only class periods are shown (break and lunch periods are excluded).
                      </p>
                    </div>

                    {/* Traditional timetable grid with rows and columns */}
                    <div className="space-y-3">

                      {/* Grid header with days */}
                      <div className="grid grid-cols-7 gap-2">
                        <div className="p-2 font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg text-center">
                          Time Slot
                        </div>
                        {days.map(day => (
                          <div key={day} className="p-2 font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-lg text-center">
                            {day}
                          </div>
                        ))}
                      </div>

                      {/* Grid rows for each time slot */}
                      {periods
                        .filter(period => period.id !== "break" && period.id !== "lunch")
                        .map((period, index) => (
                          <div key={period.id} className="grid grid-cols-7 gap-2">
                            <div className="p-2 rounded-lg border bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 font-medium text-gray-700 dark:text-gray-300 text-center">
                              <div>Period {period.id}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{period.time}</div>
                            </div>
                            {days.map(day => {
                              const selection = scheduleSelections[day]?.[period.time];
                              return (
                                <div
                                  key={day}
                                  className={`p-2 rounded-lg border transition-all duration-200 ${
                                    selection?.subject
                                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border-green-200 dark:border-green-800'
                                      : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700'
                                  }`}
                                >
                                  {selection?.subject ? (
                                    <div className="relative text-center">
                                      <div className="flex items-center justify-center space-x-1 mb-0.5">
                                        <span className="text-xs">{subjectIcons[selection.subject] || "📚"}</span>
                                        <span className="text-xs font-medium">{selection.subject}</span>
                                      </div>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          updateScheduleSelection(day, period.time, 'subject', '');
                                        }}
                                        className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110"
                                        title="Clear selection"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="space-y-0.5">
                                      <Select
                                        value={selection?.subject || ""}
                                        onValueChange={(value) => updateScheduleSelection(day, period.time, 'subject', value)}
                                      >
                                        <SelectTrigger className="h-6 text-xs bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600">
                                          <SelectValue placeholder="Subject" />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {getFilteredSubjects().map(subject => (
                                            <SelectItem key={subject} value={subject} className="text-xs">
                                              <div className="flex items-center space-x-1">
                                                <span className="text-xs">{subjectIcons[subject] || "📚"}</span>
                                                <span className="text-xs">{subject}</span>
                                              </div>
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ))
                      }
                    </div>
                  </div>

                  <div className="flex justify-between items-center p-4 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span>
                          {Object.values(scheduleSelections as ScheduleSelection).reduce((total, daySlots) =>
                            total + Object.values(daySlots).filter(slot => slot.subject).length, 0
                          )} classes selected
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                        <Users className="w-4 h-4 text-blue-500" />
                        <span>{selectedCategory} - {selectedGrade === "pre-KG" ? "Pre-KG" :
                               selectedGrade === "mont1" ? "Montessori 1" :
                               selectedGrade === "mont2" ? "Montessori 2" :
                               `Grade ${selectedGrade}`} Section {selectedSection}</span>
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setScheduleSelections({});
                        }}
                        className="px-4 py-2 border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear All
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsCreateDialogOpen(false);
                          resetForm();
                        }}
                        className="px-6 py-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() => {
                          // Create schedule entries for all non-empty selections
                          const entriesToCreate: Array<{
                            category: string;
                            grade: string;
                            section: string;
                            day: string;
                            timeSlot: string;
                            subject: string;
                            academicYear: string;
                            isActive: boolean;
                          }> = [];

                          Object.entries(scheduleSelections as ScheduleSelection).forEach(([day, periodSlots]) => {
                            Object.entries(periodSlots as Record<string, {subject: string}>).forEach(([timeSlot, selection]) => {
                              if (selection.subject) {
                                entriesToCreate.push({
                                  category: selectedCategory,
                                  grade: selectedGrade,
                                  section: selectedSection,
                                  day,
                                  timeSlot,
                                  subject: selection.subject,
                                  academicYear: new Date().getFullYear().toString(),
                                  isActive: true
                                });
                              }
                            });
                          });

                          if (entriesToCreate.length === 0) {
                            toast({
                              title: "No Subjects Selected",
                              description: "Please select at least one subject for the schedule.",
                              variant: "destructive",
                            });
                            return;
                          }

                          // Create entries one by one
                          entriesToCreate.forEach(entry => {
                            createMutation.mutate(entry);
                          });
                        }}
                        disabled={createMutation.isPending}
                        className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                      >
                        {createMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Create {Object.values(scheduleSelections as ScheduleSelection).reduce((total, daySlots) => total + Object.keys(daySlots).length, 0)} Schedule{Object.values(scheduleSelections as ScheduleSelection).reduce((total, daySlots) => total + Object.keys(daySlots).length, 0) !== 1 ? 's' : ''}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {editingEntry && (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4">
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="day" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Day *
                          </Label>
                          <Select value={formData.day} onValueChange={(value) => setFormData({...formData, day: value})}>
                            <SelectTrigger className="h-10 border-2 border-blue-200 hover:border-blue-300 focus:border-blue-500 transition-colors">
                              <SelectValue placeholder="Select day" />
                            </SelectTrigger>
                            <SelectContent>
                              {days.map(day => (
                                <SelectItem key={day} value={day} className="hover:bg-blue-50">
                                  <div className="flex items-center space-x-2">
                                    <Calendar className="w-4 h-4 text-blue-500" />
                                    <span>{day}</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="timeSlot" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Time Slot *
                          </Label>
                          <Select value={formData.timeSlot} onValueChange={(value) => setFormData({...formData, timeSlot: value})}>
                            <SelectTrigger className="h-10 border-2 border-blue-200 hover:border-blue-300 focus:border-blue-500 transition-colors">
                              <SelectValue placeholder="Select time" />
                            </SelectTrigger>
                            <SelectContent>
                              {periods.filter(p => typeof p.id === 'number').map(period => (
                                <SelectItem key={period.time} value={period.time} className="hover:bg-blue-50">
                                  <div className="flex items-center space-x-2">
                                    <Clock className="w-4 h-4 text-green-500" />
                                    <span>{period.name} ({period.time})</span>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="subject" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Subject *
                        </Label>
                        <Select value={formData.subject} onValueChange={(value) => setFormData({...formData, subject: value})}>
                          <SelectTrigger className="h-10 border-2 border-blue-200 hover:border-blue-300 focus:border-blue-500 transition-colors">
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                          <SelectContent>
                            {getFilteredSubjects().map(subject => (
                              <SelectItem key={subject} value={subject} className="hover:bg-blue-50">
                                <div className="flex items-center space-x-2">
                                  <BookOpen className="w-4 h-4 text-purple-500" />
                                  <span>{subjectIcons[subject] || "📚"} {subject}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                    </form>
                  </div>

                  <div className="flex justify-end space-x-3 p-4 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreateDialogOpen(false);
                        setEditingEntry(null);
                        resetForm();
                      }}
                      className="px-6 py-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending || updateMutation.isPending}
                      onClick={handleSubmit}
                      className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                    >
                      {createMutation.isPending || updateMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4 mr-2" />
                          {editingEntry ? 'Update Schedule' : 'Create Schedule'}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
        </div>
        </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
