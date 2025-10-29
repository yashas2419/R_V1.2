import { useState, useMemo } from "react";
import Layout from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Check, X, Clock, TrendingUp, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, subMonths, addMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO, isToday, isSameMonth, isWeekend } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface AttendanceRecord {
  id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  remarks?: string;
  courseId: string;
  studentId: string;
  course?: {
    name: string;
  };
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'present': return 'bg-green-100 text-green-800 border-green-200';
    case 'absent': return 'bg-red-100 text-red-800 border-red-200';
    case 'late': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'excused': return 'bg-blue-100 text-blue-800 border-blue-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'present': return <Check className="w-4 h-4 text-green-500" />;
    case 'absent': return <X className="w-4 h-4 text-red-500" />;
    case 'late': return <Clock className="w-4 h-4 text-yellow-500" />;
    case 'excused': return <Calendar className="w-4 h-4 text-blue-500" />;
    default: return null;
  }
};

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function StudentAttendance() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const currentMonth = selectedDate.getMonth();
  const currentYear = selectedDate.getFullYear();
  
  // Format for API: YYYY-MM
  const monthYear = format(selectedDate, 'yyyy-MM');

  // Fetch current student's information
  const { data: studentData, isLoading: isLoadingStudent } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user,
    select: (students: any[]) => students.find((student: any) => student.users.id === user?.id)
  });

  // Fetch attendance data
  const { data: attendanceData = [], isLoading: isLoadingAttendance } = useQuery<AttendanceRecord[]>({
    queryKey: ['/alt-api/attendance', studentData?.students?.id, monthYear],
    queryFn: async () => {
      const response = await fetch(`/alt-api/attendance?studentId=${studentData?.students?.id}&monthYear=${monthYear}`);
      if (!response.ok) {
        throw new Error('Failed to fetch attendance data');
      }
      return response.json();
    },
    enabled: !!studentData?.students?.id
  });

  // Group attendance by date
  const attendanceByDate = useMemo(() => {
    return attendanceData.reduce((acc: Record<string, AttendanceRecord[]>, record) => {
      const date = record.date.split('T')[0]; // Get YYYY-MM-DD part
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(record);
      return acc;
    }, {});
  }, [attendanceData]);

  // Calculate statistics
  const totalDays = Object.keys(attendanceByDate).length;
  const presentDays = Object.values(attendanceByDate).filter(records => 
    records.some(r => r.status === 'present' || r.status === 'late')
  ).length;
  const absentDays = totalDays - presentDays;
  const attendancePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

  // Recent attendance records (last 7 days)
  const recentAttendance = useMemo(() => {
    const sortedDates = Object.keys(attendanceByDate).sort((a, b) => 
      new Date(b).getTime() - new Date(a).getTime()
    );
    
    return sortedDates.slice(0, 7).map(date => ({
      date,
      records: attendanceByDate[date]
    }));
  }, [attendanceByDate]);

  // Calendar view data
  const calendarDays = useMemo(() => {
    const start = startOfMonth(selectedDate);
    const end = endOfMonth(selectedDate);
    return eachDayOfInterval({ start, end });
  }, [selectedDate]);

  const handlePrevMonth = () => {
    setSelectedDate(subMonths(selectedDate, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate(addMonths(selectedDate, 1));
  };

  const handleMonthChange = (monthOffset: number) => {
    const newDate = new Date(currentYear, monthOffset, 1);
    setSelectedDate(newDate);
    setIsMonthPickerOpen(false);
  };

  const handleYearChange = (year: number) => {
    const newDate = new Date(year, currentMonth, 1);
    setSelectedDate(newDate);
  };

  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const isLoading = isLoadingStudent || isLoadingAttendance;

  if (isLoading) {
    return (
      <Layout title="My Attendance" subtitle="Loading your attendance records...">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-lg font-medium">Loading your attendance data</p>
            <p className="text-muted-foreground">Please wait while we fetch your records</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="My Attendance"
      subtitle={`Track your attendance for Grade ${studentData?.students.grade} • Section ${studentData?.students.section}`}
    >
      <div className="space-y-8">
        <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">My Attendance</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Monitor your attendance records and stay on track
            </p>
          </div>

          {/* Month Selector */}
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handlePrevMonth}
              className="h-9 w-9 p-0"
            >
              <span className="sr-only">Previous month</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <Popover open={isMonthPickerOpen} onOpenChange={setIsMonthPickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "w-[200px] justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  {format(selectedDate, "MMMM yyyy")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="p-3">
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    {months.map((month, index) => (
                      <Button
                        key={month}
                        variant={currentMonth === index ? "default" : "ghost"}
                        size="sm"
                        onClick={() => handleMonthChange(index)}
                        className="text-xs"
                      >
                        {month.slice(0, 3)}
                      </Button>
                    ))}
                  </div>
                  <div className="flex justify-between items-center">
                    <Select
                      value={currentYear.toString()}
                      onValueChange={(value) => handleYearChange(parseInt(value))}
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue placeholder="Year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleNextMonth}
              disabled={isLoading || format(addMonths(selectedDate, 1), 'yyyy-MM') > format(new Date(), 'yyyy-MM')}
              className="h-9 w-9 p-0"
            >
              <span className="sr-only">Next month</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Attendance Overview Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-800">Attendance Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-900">{attendancePercentage}%</div>
              <div className="mt-2 w-full bg-blue-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${attendancePercentage}%` }}
                ></div>
              </div>
              <p className="text-xs text-blue-700 mt-2">
                {presentDays} of {totalDays} days
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-800">Present</CardTitle>
              <Check className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-900">{presentDays}</div>
              <p className="text-xs text-green-700 mt-2">
                {presentDays > 0 ? 'Great job!' : 'No attendance marked yet'}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-800">Absent</CardTitle>
              <X className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-900">{absentDays}</div>
              <p className="text-xs text-red-700 mt-2">
                {absentDays > 0 ? 'Try to improve!' : 'Perfect attendance!'}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-amber-800">Current Streak</CardTitle>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600">
                <path d="M12 2v4" />
                <path d="m16.24 7.76 2.83-2.83" />
                <path d="M18 12h4" />
                <path d="m18 16-2.12 2.12" />
                <path d="M12 18v4" />
                <path d="M4.93 19.07 7.76 16.24" />
                <path d="M2 12h4" />
                <path d="M7.05 7.05 4.22 4.22" />
              </svg>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-amber-900">
                {recentAttendance.filter(day => 
                  day.records.some(r => r.status === 'present' || r.status === 'late')
                ).length}
              </div>
              <p className="text-xs text-amber-700 mt-2">
                Days in a row
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Calendar View */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  <span>Monthly View</span>
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handlePrevMonth} 
                    disabled={isLoading}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  <Popover open={isMonthPickerOpen} onOpenChange={setIsMonthPickerOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                          "w-[200px] justify-start text-left font-normal",
                          !selectedDate && "text-muted-foreground"
                        )}
                      >
                        {format(selectedDate, "MMMM yyyy")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <div className="p-3">
                        <div className="grid grid-cols-4 gap-2 mb-4">
                          {months.map((month, index) => (
                            <Button
                              key={month}
                              variant={currentMonth === index ? "default" : "ghost"}
                              size="sm"
                              onClick={() => handleMonthChange(index)}
                              className="text-xs"
                            >
                              {month.slice(0, 3)}
                            </Button>
                          ))}
                        </div>
                        <div className="flex justify-between items-center">
                          <Select
                            value={currentYear.toString()}
                            onValueChange={(value) => handleYearChange(parseInt(value))}
                          >
                            <SelectTrigger className="w-[100px]">
                              <SelectValue placeholder="Year" />
                            </SelectTrigger>
                            <SelectContent>
                              {years.map((year) => (
                                <SelectItem key={year} value={year.toString()}>
                                  {year}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleNextMonth} 
                    disabled={isLoading || format(addMonths(selectedDate, 1), 'yyyy-MM') > format(new Date(), 'yyyy-MM')}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-2 sm:p-4">
              <div className="grid grid-cols-7 gap-1 text-center">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                  <div key={day} className="text-xs font-medium text-muted-foreground py-2">
                    {day}
                  </div>
                ))}
                
                {calendarDays.map((day, i) => {
                  const dateStr = format(day, 'yyyy-MM-dd');
                  const dayAttendance = attendanceByDate[dateStr] || [];
                  const isToday = isSameDay(day, new Date());
                  const isCurrentMonth = day.getMonth() === selectedDate.getMonth();
                  
                  return (
                    <div 
                      key={day.toISOString()}
                      className={cn(
                        'p-2 text-center relative rounded-md transition-colors',
                        !isSameMonth(day, selectedDate) ? 'text-gray-300' : 'hover:bg-accent hover:text-accent-foreground',
                        isToday && 'bg-blue-50 dark:bg-blue-900/20',
                        isWeekend(day) && !isSameMonth(day, selectedDate) && 'text-gray-200',
                        isWeekend(day) && isSameMonth(day, selectedDate) && 'text-blue-600 dark:text-blue-400'
                      )}
                    >
                      <div className={cn(
                        'text-sm mb-1',
                        isSameDay(day, new Date()) && 'font-bold text-blue-600 dark:text-blue-400'
                      )}>
                        {format(day, 'd')}
                      </div>
                      {attendanceByDate[format(day, 'yyyy-MM-dd')] ? (
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex gap-1">
                            {attendanceByDate[format(day, 'yyyy-MM-dd')].map((record, idx) => (
                              <div 
                                key={idx}
                                className={cn(
                                  'w-2 h-2 rounded-full',
                                  record.status === 'present' && 'bg-green-500',
                                  record.status === 'absent' && 'bg-red-500',
                                  record.status === 'late' && 'bg-yellow-500',
                                  record.status === 'excused' && 'bg-purple-500'
                                )}
                                title={`${record.course?.name || 'Class'}: ${record.status.charAt(0).toUpperCase() + record.status.slice(1)}`}
                              />
                            ))}
                          </div>
                          {attendanceByDate[format(day, 'yyyy-MM-dd')].length > 1 && (
                            <span className="text-[10px] text-muted-foreground">
                              {attendanceByDate[format(day, 'yyyy-MM-dd')].filter(r => r.status === 'present' || r.status === 'late').length}/
                              {attendanceByDate[format(day, 'yyyy-MM-dd')].length}
                            </span>
                          )}
                        </div>
                      ) : isSameMonth(day, selectedDate) && (
                        <div className="w-2 h-2 mx-auto opacity-20">•</div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span>Present</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span>Absent</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                  <span>Partial</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Attendance Records */}
          <Card className="overflow-hidden">
            <CardHeader className="border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                <span>Recent Attendance</span>
              </CardTitle>
              <CardDescription>
                Your attendance for the last 7 days
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {recentAttendance.length > 0 ? (
                <div className="divide-y">
                  {recentAttendance.map(({ date, records }, index) => {
                    const dateObj = new Date(date);
                    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                    const dateStr = dateObj.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    });
                    
                    const presentCount = records.filter(r => 
                      r.status === 'present' || r.status === 'late'
                    ).length;
                    const totalCount = records.length;
                    const percentage = Math.round((presentCount / totalCount) * 100);
                    
                    return (
                      <div key={index} className="p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <div className="font-medium">{dayName}</div>
                            <div className="text-sm text-muted-foreground">{dateStr}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{percentage}%</div>
                            <div className="text-sm text-muted-foreground">
                              {presentCount} of {totalCount} classes
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex flex-wrap gap-1">
                          {records.slice(0, 4).map((record, idx) => (
                            <div 
                              key={idx}
                              className={`px-2 py-1 text-xs rounded-full border ${getStatusColor(record.status)}`}
                            >
                              {record.course?.name || 'General'}
                            </div>
                          ))}
                          {records.length > 4 && (
                            <div className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground">
                              +{records.length - 4} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No Records Found</h3>
                  <p className="text-muted-foreground max-w-xs mx-auto">
                    No attendance records available for the selected period.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Daily Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>Daily Breakdown</span>
            </CardTitle>
            <CardDescription>
              Detailed view of your attendance records
            </CardDescription>
          </CardHeader>
          <CardContent>
            {Object.entries(attendanceByDate).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(attendanceByDate)
                  .sort(([dateA], [dateB]) => new Date(dateB).getTime() - new Date(dateA).getTime())
                  .map(([date, records]) => {
                    const dateObj = new Date(date);
                    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
                    const dateStr = dateObj.toLocaleDateString('en-US', { 
                      year: 'numeric',
                      month: 'long', 
                      day: 'numeric' 
                    });

                    return (
                      <div key={date} className="border rounded-lg overflow-hidden">
                        <div className="bg-muted/50 px-4 py-2 flex justify-between items-center">
                          <div>
                            <span className="font-medium">{dayName}</span>
                            <span className="text-muted-foreground text-sm ml-2">{dateStr}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                              {records.filter(r => r.status === 'present' || r.status === 'late').length} of {records.length} classes
                            </span>
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-500 h-2 rounded-full" 
                                style={{ 
                                  width: `${(records.filter(r => r.status === 'present' || r.status === 'late').length / records.length) * 100}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                        <div className="divide-y">
                          {records.map((record, idx) => (
                            <div key={idx} className="px-4 py-3 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {getStatusIcon(record.status)}
                                <div>
                                  <div className="font-medium">
                                    {record.course?.name || 'General'}
                                  </div>
                                  {record.remarks && (
                                    <div className="text-sm text-muted-foreground">
                                      {record.remarks}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <Badge 
                                variant="outline" 
                                className={getStatusColor(record.status).split(' ').filter(c => c.includes('text-') || c.includes('bg-') || c.includes('border-')).join(' ')}
                              >
                                {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Records Found</h3>
                <p className="text-muted-foreground">
                  No attendance records available for the selected period.
                </p>
                <div className="flex items-center justify-center gap-4 mt-4">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div>
                    <span className="text-xs text-muted-foreground">Present</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div>
                    <span className="text-xs text-muted-foreground">Absent</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-gray-50 border border-gray-200 rounded"></div>
                    <span className="text-xs text-muted-foreground">No Class</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
