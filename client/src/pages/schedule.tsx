import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, Users, Plus } from "lucide-react";
import { useState } from "react";

export default function Schedule() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const scheduleItems = [
    {
      id: 1,
      subject: "Mathematics",
      teacher: "Mr. Johnson",
      time: "09:00 - 10:00",
      room: "Room 101",
      grade: "Grade 10-A",
      status: "ongoing"
    },
    {
      id: 2,
      subject: "Physics",
      teacher: "Dr. Smith",
      time: "10:15 - 11:15",
      room: "Lab 201",
      grade: "Grade 11-B",
      status: "upcoming"
    },
    {
      id: 3,
      subject: "English Literature",
      teacher: "Ms. Wilson",
      time: "11:30 - 12:30",
      room: "Room 105",
      grade: "Grade 9-A",
      status: "upcoming"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ongoing': return 'bg-green-500/10 text-green-600';
      case 'upcoming': return 'bg-blue-500/10 text-blue-600';
      case 'completed': return 'bg-gray-500/10 text-gray-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Schedule</h1>
              <p className="text-sm text-muted-foreground">Manage class schedules and timetables</p>
            </div>
            {user?.role === 'admin' && (
              <Button data-testid="button-add-schedule">
                <Plus className="w-4 h-4 mr-2" />
                Add Schedule
              </Button>
            )}
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Today's Schedule</span>
                </CardTitle>
                <CardDescription>Current class schedule for today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {scheduleItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                      data-testid={`schedule-item-${item.id}`}
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Clock className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground" data-testid={`text-subject-${item.id}`}>
                            {item.subject}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {item.teacher} • {item.grade}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex items-center text-xs text-muted-foreground">
                              <Clock className="w-3 h-3 mr-1" />
                              {item.time}
                            </div>
                            <div className="flex items-center text-xs text-muted-foreground">
                              <MapPin className="w-3 h-3 mr-1" />
                              {item.room}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className={getStatusColor(item.status)} data-testid={`badge-status-${item.id}`}>
                          {item.status}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-view-${item.id}`}>
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="w-5 h-5" />
                    <span>Weekly Overview</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Weekly schedule view coming soon</p>
                    <Button variant="outline" className="mt-4" data-testid="button-view-weekly">
                      View Full Week
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" data-testid="button-export-schedule">
                      Export Schedule
                    </Button>
                    <Button variant="outline" className="w-full justify-start" data-testid="button-schedule-settings">
                      Schedule Settings
                    </Button>
                    <Button variant="outline" className="w-full justify-start" data-testid="button-room-availability">
                      Room Availability
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}