import Layout from "@/components/layout";
import WeeklyTimetable from "@/components/weekly-timetable";
import { CalendarDays } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";

export default function StudentTimetable() {
  const { user } = useAuth();

  // Fetch current student's complete information
  const { data: studentData } = useQuery({
    queryKey: ["/alt-api/students"],
    enabled: !!user,
    select: (students: any[]) => {
      return students.find((student: any) => student.users.id === user?.id);
    }
  });

  return (
    <Layout
      title="My Timetable"
      subtitle="View your complete weekly schedule"
    >
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-primary/10 rounded-lg">
            <CalendarDays className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">My Timetable</h1>
            <p className="text-muted-foreground">
              Stay organized with your complete weekly schedule
            </p>
          </div>
        </div>

        <WeeklyTimetable studentData={studentData} />
      </div>
    </Layout>
  );
}
