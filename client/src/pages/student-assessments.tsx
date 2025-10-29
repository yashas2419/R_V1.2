import { useState } from "react";
import Layout from "@/components/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, TrendingUp, Calendar, Award, Target, BookOpen, Clock, CheckCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Demo assessment data
const demoAssessmentData = [
  // Recent assessments
  {
    id: "1",
    subject: "Mathematics",
    title: "Chapter 5: Integration Quiz",
    type: "Quiz",
    date: "2025-10-05",
    score: 85,
    maxScore: 100,
    grade: "A",
    status: "completed"
  },
  {
    id: "2",
    subject: "Physics",
    title: "Lab Report: Electromagnetic Induction",
    type: "Assignment",
    date: "2025-10-03",
    score: 92,
    maxScore: 100,
    grade: "A+",
    status: "completed"
  },
  {
    id: "3",
    subject: "English",
    title: "Literature Analysis Essay",
    type: "Essay",
    date: "2025-10-01",
    score: 78,
    maxScore: 100,
    grade: "B+",
    status: "completed"
  },
  {
    id: "4",
    subject: "Chemistry",
    title: "Organic Chemistry Test",
    type: "Test",
    date: "2025-09-28",
    score: 88,
    maxScore: 100,
    grade: "A",
    status: "completed"
  },
  {
    id: "5",
    subject: "Biology",
    title: "Cell Structure Assignment",
    type: "Assignment",
    date: "2025-09-25",
    score: 95,
    maxScore: 100,
    grade: "A+",
    status: "completed"
  },

  // Upcoming assessments
  {
    id: "6",
    subject: "Mathematics",
    title: "Final Term Examination",
    type: "Exam",
    date: "2025-10-15",
    score: null,
    maxScore: 100,
    grade: null,
    status: "upcoming"
  },
  {
    id: "7",
    subject: "Physics",
    title: "Mechanics Problem Set",
    type: "Assignment",
    date: "2025-10-12",
    score: null,
    maxScore: 50,
    grade: null,
    status: "upcoming"
  },
  {
    id: "8",
    subject: "English",
    title: "Creative Writing Project",
    type: "Project",
    date: "2025-10-18",
    score: null,
    maxScore: 100,
    grade: null,
    status: "upcoming"
  }
];

const subjects = ["Mathematics", "Physics", "Chemistry", "Biology", "English"];

export default function StudentAssessments() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("current-term");

  // Fetch current student's information
  const { data: studentData, isLoading } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user,
    select: (students: any[]) => {
      return students.find((student: any) => student.users.id === user?.id);
    }
  });

  // Filter assessments based on selected period
  const assessments = demoAssessmentData; // In real app, filter by period

  // Calculate statistics
  const completedAssessments = assessments.filter(a => a.status === "completed");
  const upcomingAssessments = assessments.filter(a => a.status === "upcoming");
  const averageScore = completedAssessments.length > 0
    ? Math.round(completedAssessments.reduce((sum, a) => sum + (a.score || 0), 0) / completedAssessments.length)
    : 0;

  // Grade distribution
  const gradeDistribution = {
    "A+": completedAssessments.filter(a => a.grade === "A+").length,
    "A": completedAssessments.filter(a => a.grade === "A").length,
    "B+": completedAssessments.filter(a => a.grade === "B+").length,
    "B": completedAssessments.filter(a => a.grade === "B").length,
    "C+": completedAssessments.filter(a => a.grade === "C+").length,
    "C": completedAssessments.filter(a => a.grade === "C").length,
  };

  // Subject-wise performance
  const subjectStats = subjects.map(subject => {
    const subjectAssessments = completedAssessments.filter(a => a.subject === subject);
    const averageScore = subjectAssessments.length > 0
      ? Math.round(subjectAssessments.reduce((sum, a) => sum + (a.score || 0), 0) / subjectAssessments.length)
      : 0;

    return {
      subject,
      assessments: subjectAssessments.length,
      averageScore,
      status: averageScore >= 90 ? "excellent" : averageScore >= 80 ? "good" : averageScore >= 70 ? "average" : "needs-improvement"
    };
  });

  // Recent results (last 5 completed assessments)
  const recentResults = completedAssessments
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  const getGradeColor = (grade: string | null) => {
    if (!grade) return "bg-gray-100 text-gray-600";
    switch (grade) {
      case "A+": return "bg-green-100 text-green-700 border-green-300";
      case "A": return "bg-blue-100 text-blue-700 border-blue-300";
      case "B+": return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case "B": return "bg-orange-100 text-orange-700 border-orange-300";
      default: return "bg-red-100 text-red-600 border-red-300";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case "exam": return "📝";
      case "quiz": return "❓";
      case "assignment": return "📄";
      case "project": return "🎯";
      case "essay": return "✍️";
      case "test": return "🧪";
      default: return "📋";
    }
  };

  if (isLoading) {
    return (
      <Layout title="My Assessments" subtitle="Loading your assessment results...">
        <div className="flex items-center justify-center min-h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading assessment data...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      title="My Assessments"
      subtitle={`Track your performance in Grade ${studentData?.students.grade} • Section ${studentData?.students.section}`}
    >
      <div className="space-y-8">
        <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">My Assessments</h1>
            <p className="text-muted-foreground text-sm sm:text-base">
              Monitor your academic performance and upcoming assessments
            </p>
          </div>

          {/* Period Selector */}
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-full sm:w-48">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="current-term">Current Term</SelectItem>
              <SelectItem value="previous-term">Previous Term</SelectItem>
              <SelectItem value="current-year">Current Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Assessment Overview Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{averageScore}%</div>
              <p className="text-xs text-muted-foreground">
                Overall performance
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{completedAssessments.length}</div>
              <p className="text-xs text-muted-foreground">
                Assessments done
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
              <Clock className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{upcomingAssessments.length}</div>
              <p className="text-xs text-muted-foreground">
                Pending assessments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Grade Level</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {averageScore >= 90 ? "A" : averageScore >= 80 ? "B" : averageScore >= 70 ? "C" : "D"}
              </div>
              <p className="text-xs text-muted-foreground">
                Current standing
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Subject-wise Performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Subject Performance</span>
              </CardTitle>
              <CardDescription>
                Your average scores across subjects
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {subjectStats.map((stat) => (
                <div key={stat.subject} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{stat.subject}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold">{stat.averageScore}%</span>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          stat.status === "excellent"
                            ? "text-green-700 border-green-300 bg-green-50"
                            : stat.status === "good"
                            ? "text-blue-700 border-blue-300 bg-blue-50"
                            : stat.status === "average"
                            ? "text-yellow-700 border-yellow-300 bg-yellow-50"
                            : "text-red-700 border-red-300 bg-red-50"
                        }`}
                      >
                        {stat.assessments} assessments
                      </Badge>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        stat.averageScore >= 90
                          ? "bg-green-500"
                          : stat.averageScore >= 80
                          ? "bg-blue-500"
                          : stat.averageScore >= 70
                          ? "bg-yellow-500"
                          : "bg-red-500"
                      }`}
                      style={{ width: `${stat.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Assessment Results */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Recent Results</span>
              </CardTitle>
              <CardDescription>
                Your latest assessment scores
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentResults.map((assessment) => (
                <div key={assessment.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="text-lg">{getTypeIcon(assessment.type)}</div>
                    <div>
                      <div className="font-medium text-sm">{assessment.subject}</div>
                      <div className="text-xs text-muted-foreground">{assessment.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(assessment.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">{assessment.score}/{assessment.maxScore}</div>
                    <Badge
                      variant="outline"
                      className={`text-xs ${getGradeColor(assessment.grade)}`}
                    >
                      {assessment.grade}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Assessments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Upcoming Assessments</span>
            </CardTitle>
            <CardDescription>
              Assessments you need to complete soon
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {upcomingAssessments.map((assessment) => (
                <div key={assessment.id} className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-2xl">{getTypeIcon(assessment.type)}</div>
                    <Badge variant="secondary" className="text-xs">
                      {assessment.type}
                    </Badge>
                  </div>
                  <h4 className="font-semibold text-sm mb-1">{assessment.subject}</h4>
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{assessment.title}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(assessment.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {assessment.maxScore} pts
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {upcomingAssessments.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">All Caught Up!</h3>
                <p className="text-muted-foreground">
                  No upcoming assessments scheduled.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Grade Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Grade Distribution</span>
            </CardTitle>
            <CardDescription>
              Overview of your grade performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {Object.entries(gradeDistribution).map(([grade, count]) => (
                <div key={grade} className="text-center">
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full text-lg font-bold mb-2 ${
                    grade === "A+" ? "bg-green-100 text-green-700" :
                    grade === "A" ? "bg-blue-100 text-blue-700" :
                    grade === "B+" ? "bg-yellow-100 text-yellow-700" :
                    grade === "B" ? "bg-orange-100 text-orange-700" :
                    "bg-red-100 text-red-700"
                  }`}>
                    {grade}
                  </div>
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-xs text-muted-foreground">
                    {count === 1 ? "assessment" : "assessments"}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
