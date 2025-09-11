import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserPlus, Search, Filter, Eye, CheckCircle, Clock, XCircle } from "lucide-react";
import { useState } from "react";

export default function Admissions() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const admissionApplications = [
    {
      id: 1,
      studentName: "Alice Johnson",
      email: "alice.johnson@email.com",
      grade: "Grade 9",
      applicationDate: "2024-01-15",
      status: "pending",
      documents: "Complete"
    },
    {
      id: 2,
      studentName: "Bob Smith",
      email: "bob.smith@email.com",
      grade: "Grade 10",
      applicationDate: "2024-01-16",
      status: "approved",
      documents: "Complete"
    },
    {
      id: 3,
      studentName: "Carol Brown",
      email: "carol.brown@email.com",
      grade: "Grade 8",
      applicationDate: "2024-01-17",
      status: "rejected",
      documents: "Incomplete"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-500/10 text-green-600';
      case 'pending': return 'bg-yellow-500/10 text-yellow-600';
      case 'rejected': return 'bg-red-500/10 text-red-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const stats = {
    total: admissionApplications.length,
    pending: admissionApplications.filter(a => a.status === 'pending').length,
    approved: admissionApplications.filter(a => a.status === 'approved').length,
    rejected: admissionApplications.filter(a => a.status === 'rejected').length
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Admissions</h1>
              <p className="text-sm text-muted-foreground">Manage student admission applications</p>
            </div>
            <Button data-testid="button-new-application">
              <UserPlus className="w-4 h-4 mr-2" />
              New Application
            </Button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total">{stats.total}</div>
                <p className="text-xs text-muted-foreground">All time</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600" data-testid="stat-pending">{stats.pending}</div>
                <p className="text-xs text-muted-foreground">Awaiting review</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600" data-testid="stat-approved">{stats.approved}</div>
                <p className="text-xs text-muted-foreground">Accepted students</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Rejected</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600" data-testid="stat-rejected">{stats.rejected}</div>
                <p className="text-xs text-muted-foreground">Declined applications</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Admission Applications</CardTitle>
                  <CardDescription>Review and manage student applications</CardDescription>
                </div>
                <div className="flex space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search applications..."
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Application Date</TableHead>
                    <TableHead>Documents</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admissionApplications.map((application) => (
                    <TableRow key={application.id} data-testid={`application-row-${application.id}`}>
                      <TableCell>
                        <div>
                          <p className="font-medium" data-testid={`text-name-${application.id}`}>
                            {application.studentName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {application.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-grade-${application.id}`}>
                        {application.grade}
                      </TableCell>
                      <TableCell data-testid={`text-date-${application.id}`}>
                        {application.applicationDate}
                      </TableCell>
                      <TableCell>
                        <Badge variant={application.documents === 'Complete' ? 'default' : 'secondary'}>
                          {application.documents}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(application.status)} data-testid={`badge-status-${application.id}`}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(application.status)}
                            <span className="capitalize">{application.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="sm" data-testid={`button-view-${application.id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          {application.status === 'pending' && (
                            <>
                              <Button variant="outline" size="sm" className="text-green-600" data-testid={`button-approve-${application.id}`}>
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button variant="outline" size="sm" className="text-red-600" data-testid={`button-reject-${application.id}`}>
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}