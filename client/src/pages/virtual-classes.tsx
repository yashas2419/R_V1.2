import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Video, Calendar, Users, Clock, Plus, Search, Filter, Play, Pause, Settings } from "lucide-react";
import { useState } from "react";

export default function VirtualClasses() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const virtualClasses = [
    {
      id: 1,
      subject: "Mathematics",
      teacher: "Mr. Johnson",
      grade: "Grade 10-A",
      scheduledTime: "09:00 AM",
      duration: "1 hour",
      participants: 25,
      maxParticipants: 30,
      status: "live",
      meetingLink: "https://meet.example.com/math-101"
    },
    {
      id: 2,
      subject: "Physics",
      teacher: "Dr. Smith",
      grade: "Grade 11-B",
      scheduledTime: "11:00 AM",
      duration: "1.5 hours",
      participants: 18,
      maxParticipants: 25,
      status: "scheduled",
      meetingLink: "https://meet.example.com/physics-201"
    },
    {
      id: 3,
      subject: "English Literature",
      teacher: "Ms. Wilson",
      grade: "Grade 9-A",
      scheduledTime: "02:00 PM",
      duration: "45 minutes",
      participants: 0,
      maxParticipants: 28,
      status: "completed",
      meetingLink: "https://meet.example.com/english-301"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live': return 'bg-red-500/10 text-red-600';
      case 'scheduled': return 'bg-blue-500/10 text-blue-600';
      case 'completed': return 'bg-green-500/10 text-green-600';
      case 'cancelled': return 'bg-gray-500/10 text-gray-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  const stats = {
    totalClasses: virtualClasses.length,
    liveClasses: virtualClasses.filter(c => c.status === 'live').length,
    scheduledClasses: virtualClasses.filter(c => c.status === 'scheduled').length,
    totalParticipants: virtualClasses.reduce((sum, c) => sum + c.participants, 0)
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Virtual Classes</h1>
              <p className="text-sm text-muted-foreground">Manage online classes and video conferences</p>
            </div>
            {(user?.role === 'admin' || user?.role === 'teacher') && (
              <Button data-testid="button-create-class">
                <Plus className="w-4 h-4 mr-2" />
                Create Class
              </Button>
            )}
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-classes">{stats.totalClasses}</div>
                <p className="text-xs text-muted-foreground">Today</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Live Classes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600" data-testid="stat-live-classes">{stats.liveClasses}</div>
                <p className="text-xs text-muted-foreground">Active now</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600" data-testid="stat-scheduled-classes">{stats.scheduledClasses}</div>
                <p className="text-xs text-muted-foreground">Upcoming</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Participants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-participants">{stats.totalParticipants}</div>
                <p className="text-xs text-muted-foreground">Currently online</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Virtual Classes</CardTitle>
                  <CardDescription>Manage and monitor online classes</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search classes..."
                      className="pl-10 w-64"
                      data-testid="input-search"
                    />
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {virtualClasses.map((classItem) => (
                  <div
                    key={classItem.id}
                    className="flex items-center justify-between p-6 border rounded-lg hover:bg-accent/50 transition-colors"
                    data-testid={`class-item-${classItem.id}`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Video className="w-8 h-8 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg" data-testid={`text-subject-${classItem.id}`}>
                          {classItem.subject}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {classItem.teacher} • {classItem.grade}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {classItem.scheduledTime} ({classItem.duration})
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {classItem.participants}/{classItem.maxParticipants} participants
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Badge className={getStatusColor(classItem.status)} data-testid={`badge-status-${classItem.id}`}>
                        {classItem.status}
                      </Badge>
                      <div className="flex space-x-2">
                        {classItem.status === 'live' && (
                          <Button variant="default" size="sm" data-testid={`button-join-${classItem.id}`}>
                            <Play className="w-4 h-4 mr-2" />
                            Join
                          </Button>
                        )}
                        {classItem.status === 'scheduled' && (
                          <Button variant="outline" size="sm" data-testid={`button-start-${classItem.id}`}>
                            <Play className="w-4 h-4 mr-2" />
                            Start
                          </Button>
                        )}
                        {classItem.status === 'completed' && (
                          <Button variant="outline" size="sm" data-testid={`button-recording-${classItem.id}`}>
                            View Recording
                          </Button>
                        )}
                        {(user?.role === 'admin' || user?.role === 'teacher') && (
                          <Button variant="outline" size="sm" data-testid={`button-settings-${classItem.id}`}>
                            <Settings className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}