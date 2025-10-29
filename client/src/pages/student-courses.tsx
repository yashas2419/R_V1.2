import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Clock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";

interface Course {
  id: string;
  name: string;
  description?: string;
  grade: string;
  category: string;
  isActive: boolean;
}

export default function StudentCourses() {
  const { user } = useAuth();

  // Fetch current student's complete information
  const { data: studentData, isLoading: studentLoading } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user,
    select: (students: any[]) => {
      return students.find((student: any) => student.users.id === user?.id);
    }
  });

  // Fetch courses from API
  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  // Get courses for the student's grade and category
  const studentCourses = studentData && courses ?
    courses.filter(course =>
      course.grade === studentData.students.grade &&
      course.category === studentData.students.category &&
      course.isActive
    ) : [];

  if (studentLoading || coursesLoading) {
    return (
      <Layout title="My Courses" subtitle="Loading your courses...">
        <div className="flex items-center justify-center min-h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your courses...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="My Courses"
      subtitle="View your enrolled courses and track your academic progress"
    >
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold">My Courses</h1>
          <p className="text-muted-foreground">
            Your enrolled courses for Grade {studentData?.students.grade} • Section {studentData?.students.section}
          </p>
        </div>
        {/* Course Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{studentCourses.length > 0 ? studentCourses[0].category : 'N/A'}</div>
              <p className="text-xs text-muted-foreground">
                Academic level
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Grade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {studentData?.students.grade === "pre-KG" ? "Pre-KG" :
                 studentData?.students.grade === "mont1" ? "Montessori 1" :
                 studentData?.students.grade === "mont2" ? "Montessori 2" :
                 `Grade ${studentData?.students.grade}`}
              </div>
              <p className="text-xs text-muted-foreground">
                Current grade
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{studentCourses.length}</div>
              <p className="text-xs text-muted-foreground">
                Enrolled this semester
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Course Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {studentCourses.map((course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{course.name}</CardTitle>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {course.category}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {course.description || 'No description available'}
                </p>

                <div className="space-y-2 sm:space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 space-y-1 sm:space-y-0 text-sm">
                    <div className="flex items-center space-x-2 text-muted-foreground">
                      <Clock className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="text-xs sm:text-sm">Grade:</span>
                    </div>
                    <span className="font-medium text-foreground text-sm sm:text-base">
                      {course.grade === "pre-KG" ? "Pre-KG" :
                       course.grade === "mont1" ? "Montessori 1" :
                       course.grade === "mont2" ? "Montessori 2" :
                       `Grade ${course.grade}`}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex items-center justify-between">
                    <Badge variant={course.isActive ? "default" : "secondary"} className="text-xs">
                      {course.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Category: {course.category}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {studentCourses.length === 0 && (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">No Courses Found</h3>
                <p className="text-muted-foreground">
                  No courses are currently assigned to your grade level.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}
