import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChevronLeft, ChevronRight, Sun, Moon, Zap, Star, Flame, Cloud, Heart, CalendarDays } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";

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

interface PeriodData {
  subject: string;
  teacher: string;
  time: string;
}

interface WeeklyTimetableProps {
  className?: string;
  todayOnly?: boolean;
  studentData?: {
    students: {
      category: string;
      grade: string;
      section: string;
    };
    users: {
      id: string;
      firstName: string;
      lastName: string;
    };
  };
}

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const periods = [
  { id: 1, name: "Period 1", time: "9:00-9:55", isPreLunch: true },
  { id: 2, name: "Period 2", time: "9:55-10:50", isPreLunch: true },
  { id: "break", name: "Break", time: "10:50-11:10", isPreLunch: true },
  { id: 3, name: "Period 3", time: "11:10-12:05", isPreLunch: true },
  { id: 4, name: "Period 4", time: "12:05-1:00", isPreLunch: true },
  { id: "lunch", name: "Lunch Break", time: "1:00-1:40", isPreLunch: false },
  { id: 5, name: "Period 5", time: "1:40-2:30", isPreLunch: false },
  { id: 6, name: "Period 6", time: "2:30-3:20", isPreLunch: false },
  { id: 7, name: "Period 7", time: "3:20-4:10", isPreLunch: false },
];

// Day icons and colors mapping
const dayConfig = {
  Monday: { icon: Sun, color: "text-yellow-600", bgColor: "bg-yellow-50 dark:bg-yellow-900/20" },
  Tuesday: { icon: Zap, color: "text-orange-600", bgColor: "bg-orange-50 dark:bg-orange-900/20" },
  Wednesday: { icon: Star, color: "text-purple-600", bgColor: "bg-purple-50 dark:bg-purple-900/20" },
  Thursday: { icon: Flame, color: "text-red-600", bgColor: "bg-red-50 dark:bg-red-900/20" },
  Friday: { icon: Heart, color: "text-pink-600", bgColor: "bg-pink-50 dark:bg-pink-900/20" },
  Saturday: { icon: Cloud, color: "text-blue-600", bgColor: "bg-blue-50 dark:bg-blue-900/20" },
};

// Subject category icons
const subjectIcons: Record<string, string> = {
  "Mathematics": "🧮",
  "Physics": "⚛️",
  "Chemistry": "🧪",
  "Biology": "🧬",
  "English": "📚",
  "History": "🏛️",
  "Geography": "🌍",
  "Computer Science": "💻",
  "Physical Education": "⚽",
  "Art": "🎨",
  "Music": "🎵",
  "Library": "📖",
  "Play Time": "🎪",
  "Story Telling": "📖",
  "Art & Craft": "🎨",
  "Practical Life": "🧩",
  "Sensorial": "👁️",
  "Language": "💬",
  "Cultural Studies": "🌍",
  "Science": "🔬",
  "Social Studies": "🌍",
  "Hindi": "🔤",
  "Sanskrit": "🕉️",
  "Economics": "💰",
  "Business Studies": "📈",
  "Accountancy": "📊",
  "Nap Time": "😴",
  "Physical Activity": "🏃",
  "Electromagnetic Induction": "⚡",
  "Integration": "🔗",
  "Differentiation": "📐",
  "Modern Literature": "📚",
  "American Literature": "🇺🇸",
  "Lab Report": "🧪",
  "Research Paper": "📝",
  "Problem Set": "🧮",
  "Modern American Literature Analysis": "🇺🇸"
};

export default function WeeklyTimetable({ className, todayOnly = false, studentData }: WeeklyTimetableProps) {
  const { user } = useAuth();

  // Get today's day name
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
  const todayIndex = days.findIndex(day => day.toLowerCase() === today);
  const [selectedDayIndex, setSelectedDayIndex] = useState(todayIndex >= 0 ? todayIndex : 0);
  const [currentTime, setCurrentTime] = useState(new Date());

  const selectedDay = days[selectedDayIndex];
  const dayInfo = dayConfig[selectedDay as keyof typeof dayConfig];

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch current student's complete information if not provided
  const { data: fetchedStudentData } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user && !studentData,
    select: (students: any[]) => {
      return students.find((student: any) => student.users.id === user?.id);
    }
  });

  const currentStudentData = studentData || fetchedStudentData;

  // Fetch timetable data for the student's class
  const { data: timetableData = [], isLoading, error } = useQuery<TimetableEntry[]>({
    queryKey: ["timetables", currentStudentData?.students.category, currentStudentData?.students.grade, currentStudentData?.students.section],
    queryFn: async () => {
      if (!currentStudentData?.students.category || !currentStudentData?.students.grade || !currentStudentData?.students.section) return [];

      const response = await fetch(`/alt-api/timetables/class/${currentStudentData.students.category}/${currentStudentData.students.grade}/${currentStudentData.students.section}`);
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
    enabled: !!(currentStudentData?.students.category && currentStudentData?.students.grade && currentStudentData?.students.section),
    retry: 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Show loading state if student data is not available
  if (!currentStudentData && !studentData) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-700">Loading student information...</p>
              <p className="text-sm text-gray-500">Please wait while we fetch your details</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show message if student data is not available
  if (!currentStudentData) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="text-center">
              <p className="text-lg font-medium text-gray-700">Student information not available</p>
              <p className="text-sm text-gray-500">Please log in to view your timetable</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Check if student data has the expected structure
  if (!currentStudentData.students) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="text-center">
              <p className="text-lg font-medium text-gray-700">Student profile incomplete</p>
              <p className="text-sm text-gray-500">Your student profile needs to be completed. Please contact your administrator.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show loading state while fetching timetable
  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-700">Loading timetable...</p>
              <p className="text-sm text-gray-500">Please wait while we fetch your schedule</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state if timetable fetch failed
  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="text-center">
              <p className="text-lg font-medium text-red-700">Failed to load timetable</p>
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
        </CardContent>
      </Card>
    );
  }

  // Convert timetable data to the format expected by the component
  const daySchedule: Record<number | string, PeriodData | null> = {};
  
  timetableData.forEach((entry: TimetableEntry) => {
    if (entry.day === selectedDay) {
      const periodNumber = periods.find(p => p.time === entry.timeSlot)?.id;
      if (periodNumber && typeof periodNumber === 'number') {
        daySchedule[periodNumber] = {
          subject: entry.subject,
          teacher: entry.teachers ? `${entry.teachers.firstName} ${entry.teachers.lastName}` : 'No teacher assigned',
          time: entry.timeSlot
        };
      }
    }
  });

  // Show empty state when no timetable data is available
  if (timetableData.length === 0 && !isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-6">
          <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <div className="text-center">
              <CalendarDays className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p className="text-lg font-medium text-gray-700">No timetable available</p>
              <p className="text-sm text-gray-500">
                Your class schedule hasn't been set up yet. Please contact your administrator.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  const getCurrentPeriod = () => {
    if (selectedDay.toLowerCase() !== today) return null;

    const now = currentTime;
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    const periodTimes = [
      { id: 1, start: 8 * 60 + 30, end: 9 * 60 + 30 },
      { id: 2, start: 9 * 60 + 45, end: 10 * 60 + 45 },
      { id: 3, start: 11 * 60, end: 12 * 60 },
      { id: 4, start: 12 * 60 + 15, end: 13 * 60 + 15 },
      { id: 5, start: 14 * 60 + 15, end: 15 * 60 + 15 },
      { id: 6, start: 15 * 60 + 30, end: 16 * 60 + 30 },
      { id: 7, start: 16 * 60 + 45, end: 17 * 60 + 45 },
    ];

    return periodTimes.find(period =>
      currentTimeInMinutes >= period.start && currentTimeInMinutes <= period.end
    )?.id || null;
  };

  const currentPeriod = getCurrentPeriod();

  const navigateDay = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setSelectedDayIndex(prev => prev > 0 ? prev - 1 : days.length - 1);
    } else {
      setSelectedDayIndex(prev => prev < days.length - 1 ? prev + 1 : 0);
    }
  };

  const isToday = selectedDay.toLowerCase() === today;

  return (
    <Card className={className}>
      {!todayOnly && (
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Weekly Timetable</span>
            </CardTitle>
            <div className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateDay('prev')}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className={`flex items-center space-x-3 px-4 py-2 rounded-lg ${dayInfo.bgColor} border`}>
              <dayInfo.icon className={`h-5 w-5 ${dayInfo.color}`} />
              <span className="text-sm font-medium min-w-[100px] text-center">
                {selectedDay}
                {isToday && <span className="text-primary ml-1">(Today)</span>}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateDay('next')}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
      )}

      {todayOnly && (
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Today's Schedule</span>
            </div>
            <Link href="/student/timetable">
              <Button variant="outline" size="sm" className="flex items-center space-x-2">
                <CalendarDays className="h-4 w-4" />
                <span>View Full Timetable</span>
              </Button>
            </Link>
          </CardTitle>
          <CardDescription className="flex items-center space-x-2">
            <span>{selectedDay}, {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            {isToday && <span className="text-primary font-medium">(Today)</span>}
          </CardDescription>
        </CardHeader>
      )}

      <CardContent className={todayOnly ? "p-3" : "p-6"}>
        {!todayOnly && (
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
        )}

        {/* Timetable for selected day */}
        <div className="space-y-1.5">
        {todayOnly ? (
            // Compact vertical card layout for dashboard (like full timetable but shorter)
            <div className="space-y-0.5">
              {periods.map((period, index) => {
                const periodData = daySchedule?.[period.id];
                const isCurrentPeriod = currentPeriod === period.id;
                const isPastPeriod = !isCurrentPeriod && index < periods.findIndex(p => p.id === currentPeriod);
                const isBreakSlot = period.id === "break" || period.id === "lunch";
                const isLunchSlot = period.id === "lunch";

                // Render break periods
                if (isBreakSlot) {
                  return (
                    <div
                      key={period.id}
                      className={`flex items-center justify-between p-1.5 rounded-md border ${
                        isCurrentPeriod
                          ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary shadow-md ring-1 ring-primary/20"
                          : isLunchSlot
                          ? "bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-orange-200 dark:border-orange-800"
                          : "bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-blue-200 dark:border-blue-800"
                      }`}
                    >
                      {isCurrentPeriod && (
                        <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                      )}
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm ${
                          isCurrentPeriod
                            ? "bg-gradient-to-br from-primary to-primary/80"
                            : isLunchSlot
                            ? "bg-orange-100 dark:bg-orange-900/30"
                            : "bg-blue-100 dark:bg-blue-900/30"
                        }`}>
                          {isLunchSlot ? "🍽️" : "☕"}
                        </div>
                        <div>
                          <div className={`text-sm font-medium ${
                            isCurrentPeriod
                              ? "text-primary"
                              : isLunchSlot
                              ? "text-orange-900 dark:text-orange-100"
                              : "text-blue-900 dark:text-blue-100"
                          }`}>
                            {period.name}
                          </div>
                          <div className={`text-xs ${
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

                if (!periodData) {
                  return (
                    <div
                      key={period.id}
                      className="flex items-center justify-between p-1.5 rounded-md border bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800"
                    >
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 text-xs">
                          {period.id}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-400">Free Period</div>
                          <div className="text-xs text-gray-500">{period.time}</div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={period.id}
                    className={`relative flex items-center justify-between p-1.5 rounded-md border transition-all duration-200 ${
                      isCurrentPeriod
                        ? "bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-600 shadow-md ring-1 ring-blue/20"
                        : isPastPeriod
                        ? "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-600 opacity-75"
                        : index === 0
                        ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700"
                        : index === 1
                        ? "bg-cyan-50 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-700"
                        : index === 2
                        ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-700"
                        : index === 3
                        ? "bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-700"
                        : index === 5
                        ? "bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-700"
                        : index === 6
                        ? "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700"
                        : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-600"
                    }`}
                  >
                    {isCurrentPeriod && (
                      <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                    )}

                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                        isCurrentPeriod
                          ? "bg-blue-500"
                          : index === 0
                          ? "bg-emerald-500"
                          : index === 1
                          ? "bg-cyan-500"
                          : index === 2
                          ? "bg-indigo-500"
                          : index === 3
                          ? "bg-violet-500"
                          : index === 5
                          ? "bg-rose-500"
                          : index === 6
                          ? "bg-amber-500"
                          : "bg-slate-500"
                      }`}>
                        {period.id}
                      </div>
                      <div className="flex-1">
                        <div className={`text-sm font-medium ${
                          isCurrentPeriod ? 'text-blue-700 dark:text-blue-300' : 'text-gray-900 dark:text-gray-100'
                        }`}>
                          {periodData.subject}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {periodData.teacher}
                        </div>
                      </div>
                    </div>
                    <div className={`text-right ${
                      isCurrentPeriod ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'
                    }`}>
                      <div className="text-xs font-medium">{period.time}</div>
                      {isCurrentPeriod && (
                        <div className="text-xs text-blue-500 font-medium">Live</div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Progress bar */}
              <div className="mt-2 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-300"
                     style={{ width: `${Math.min(100, (new Date().getHours() - 8) / 10 * 100)}%` }}>
                </div>
              </div>
            </div>
          ) : (
            // Original vertical layout for full timetable page
            <div className={`space-y-${todayOnly ? "1.5" : "3"}`}>
              {periods.map((period, index) => {
                const periodData = daySchedule?.[period.id];
                const isCurrentPeriod = currentPeriod === period.id;
                const isBreakSlot = period.id === "break" || period.id === "lunch";
                const isLunchSlot = period.id === "lunch";

                // Render break periods
                if (isBreakSlot) {
                  return (
                    <div
                      key={period.id}
                      className={`relative flex items-center justify-between ${todayOnly ? "p-2.5" : "p-4"} rounded-lg border transition-all duration-300 ${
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
                        <div className={`w-${todayOnly ? "8" : "12"} h-${todayOnly ? "8" : "12"} rounded-full flex items-center justify-center text-${todayOnly ? "xl" : "2xl"} ${
                          isCurrentPeriod
                            ? "bg-gradient-to-br from-primary to-primary/80 shadow-primary/30"
                            : isLunchSlot
                            ? "bg-orange-100 dark:bg-orange-900/30"
                            : "bg-blue-100 dark:bg-blue-900/30"
                        }`}>
                          {isLunchSlot ? "🍽️" : "☕"}
                        </div>
                        <div>
                          <div className={`font-medium flex items-center space-x-${todayOnly ? "1" : "2"} ${
                            isCurrentPeriod
                              ? "text-primary"
                              : isLunchSlot
                              ? "text-orange-900 dark:text-orange-100"
                              : "text-blue-900 dark:text-blue-100"
                          }`}>
                            <span className={todayOnly ? "text-sm" : ""}>{period.name}</span>
                            {isCurrentPeriod && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                Now
                              </span>
                            )}
                            {!todayOnly && !isCurrentPeriod && (
                              <span className="text-sm">{isLunchSlot ? "🌟 Time to recharge!" : "☕ Take a break!"}</span>
                            )}
                          </div>
                          <div className={`text-${todayOnly ? "xs" : "sm"} ${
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

                if (!periodData) {
                  return (
                    <div
                      key={period.id}
                      className={`flex items-center justify-between ${todayOnly ? "p-2" : "p-4"} rounded-lg border bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-${todayOnly ? "6" : "10"} h-${todayOnly ? "6" : "10"} rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 text-${todayOnly ? "xs" : "sm"}`}>
                          {period.id}
                        </div>
                        <div>
                          <div className={`font-medium text-gray-500 text-${todayOnly ? "sm" : "base"}`}>Free period</div>
                          <div className={`text-${todayOnly ? "xs" : "sm"} text-gray-400`}>{period.time}</div>
                        </div>
                      </div>
                    </div>
                  );
                }

                const subjectIcon = subjectIcons[periodData.subject] || "📚";

                return (
                  <div
                    key={period.id}
                    className={`relative flex items-center justify-between ${todayOnly ? "p-3" : "p-4"} rounded-lg border transition-all duration-300 ${
                      isCurrentPeriod
                        ? "bg-gradient-to-r from-primary/10 to-primary/5 border-primary shadow-lg ring-2 ring-primary/20"
                        : period.isPreLunch
                        ? "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                        : "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/30"
                    }`}
                  >
                    {isCurrentPeriod && (
                      <div className="absolute -left-2 top-1/2 transform -translate-y-1/2">
                        <div className="w-4 h-4 bg-primary rounded-full"></div>
                      </div>
                    )}
                    <div className="flex items-center space-x-3">
                      <div className={`w-${todayOnly ? "8" : "12"} h-${todayOnly ? "8" : "12"} rounded-full flex items-center justify-center text-white font-semibold shadow-lg ${
                        isCurrentPeriod
                          ? "bg-gradient-to-br from-primary to-primary/80 shadow-primary/30"
                          : period.isPreLunch
                          ? "bg-gradient-to-br from-blue-500 to-blue-600"
                          : "bg-gradient-to-br from-green-500 to-green-600"
                      }`}>
                        <span className="relative z-10 text-sm">{period.id}</span>
                      </div>
                      <div className="flex-1">
                        <div className={`font-medium flex items-center space-x-${todayOnly ? "1" : "2"}`}>
                          <span className={`text-${todayOnly ? "sm" : "lg"}`}>{subjectIcon}</span>
                          <span className={`text-${todayOnly ? "sm" : "base"}`}>{periodData.subject}</span>
                          {isCurrentPeriod && (
                            <span className={`text-${todayOnly ? "xs" : "xs"} bg-primary text-primary-foreground px-2 py-1 rounded-full`}>
                              🔴 LIVE
                            </span>
                          )}
                        </div>
                        <div className={`text-${todayOnly ? "xs" : "sm"} text-muted-foreground`}>
                          {periodData.teacher}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-${todayOnly ? "xs" : "sm"} font-medium ${
                        isCurrentPeriod ? "text-primary font-bold" : ""
                      }`}>
                        {period.time}
                      </div>
                      {isCurrentPeriod && !todayOnly && (
                        <div className="text-xs text-primary/70 mt-1">
                          Current class
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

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
            <span>Lunch break</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gradient-to-r from-primary to-primary/80 rounded"></div>
            <span>Current class</span>
          </div>
        </div>

        {/* Fun fact or tip */}
        {isToday && (
          <div className="mt-4 p-3 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-lg">💡</span>
              <span className="text-primary font-medium">
                {currentPeriod
                  ? `You're in period ${currentPeriod} right now!`
                  : "No classes scheduled at the current time."
                }
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}