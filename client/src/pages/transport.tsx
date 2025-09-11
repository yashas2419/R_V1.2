import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bus, MapPin, Users, Clock, Plus, Search, Filter, Navigation, Phone, AlertTriangle } from "lucide-react";
import { useState } from "react";

export default function Transport() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const buses = [
    {
      id: 1,
      busNumber: "BUS-001",
      route: "Route A - Downtown",
      driver: "John Smith",
      driverPhone: "+1 234-567-8901",
      capacity: 40,
      currentStudents: 35,
      status: "active",
      nextStop: "Main Street Station",
      estimatedArrival: "8:45 AM"
    },
    {
      id: 2,
      busNumber: "BUS-002",
      route: "Route B - Suburbs",
      driver: "Sarah Johnson",
      driverPhone: "+1 234-567-8902",
      capacity: 45,
      currentStudents: 28,
      status: "active",
      nextStop: "Oak Park Avenue",
      estimatedArrival: "8:50 AM"
    },
    {
      id: 3,
      busNumber: "BUS-003",
      route: "Route C - North Side",
      driver: "Mike Wilson",
      driverPhone: "+1 234-567-8903",
      capacity: 38,
      currentStudents: 0,
      status: "maintenance",
      nextStop: "Garage",
      estimatedArrival: "N/A"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-600';
      case 'maintenance': return 'bg-yellow-500/10 text-yellow-600';
      case 'inactive': return 'bg-red-500/10 text-red-600';
      default: return 'bg-gray-500/10 text-gray-600';
    }
  };

  const stats = {
    totalBuses: buses.length,
    activeBuses: buses.filter(b => b.status === 'active').length,
    maintenanceBuses: buses.filter(b => b.status === 'maintenance').length,
    totalStudents: buses.reduce((sum, b) => sum + b.currentStudents, 0)
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Transport Management</h1>
              <p className="text-sm text-muted-foreground">Monitor school bus routes and transportation</p>
            </div>
            <Button data-testid="button-add-bus">
              <Plus className="w-4 h-4 mr-2" />
              Add Bus
            </Button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Total Buses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-buses">{stats.totalBuses}</div>
                <p className="text-xs text-muted-foreground">Fleet size</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Active Buses</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600" data-testid="stat-active-buses">{stats.activeBuses}</div>
                <p className="text-xs text-muted-foreground">Currently running</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Maintenance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600" data-testid="stat-maintenance-buses">{stats.maintenanceBuses}</div>
                <p className="text-xs text-muted-foreground">Under maintenance</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Students</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="stat-total-students">{stats.totalStudents}</div>
                <p className="text-xs text-muted-foreground">Currently transported</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Fleet Status</CardTitle>
                    <CardDescription>Real-time bus tracking and status</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                      <Input
                        placeholder="Search buses..."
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
                      <TableHead>Bus Details</TableHead>
                      <TableHead>Driver</TableHead>
                      <TableHead>Capacity</TableHead>
                      <TableHead>Current Location</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {buses.map((bus) => (
                      <TableRow key={bus.id} data-testid={`bus-row-${bus.id}`}>
                        <TableCell>
                          <div>
                            <p className="font-medium" data-testid={`text-bus-number-${bus.id}`}>
                              {bus.busNumber}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {bus.route}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium" data-testid={`text-driver-${bus.id}`}>
                              {bus.driver}
                            </p>
                            <p className="text-sm text-muted-foreground flex items-center">
                              <Phone className="w-3 h-3 mr-1" />
                              {bus.driverPhone}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-center">
                            <p className="font-medium" data-testid={`text-capacity-${bus.id}`}>
                              {bus.currentStudents}/{bus.capacity}
                            </p>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                              <div 
                                className="bg-blue-600 h-1.5 rounded-full" 
                                style={{ width: `${(bus.currentStudents / bus.capacity) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="flex items-center text-sm">
                              <MapPin className="w-3 h-3 mr-1" />
                              {bus.nextStop}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              ETA: {bus.estimatedArrival}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(bus.status)} data-testid={`badge-status-${bus.id}`}>
                            {bus.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm" data-testid={`button-track-${bus.id}`}>
                              <Navigation className="w-4 h-4" />
                            </Button>
                            <Button variant="outline" size="sm" data-testid={`button-contact-${bus.id}`}>
                              <Phone className="w-4 h-4" />
                            </Button>
                            {bus.status === 'maintenance' && (
                              <Button variant="outline" size="sm" className="text-yellow-600" data-testid={`button-maintenance-${bus.id}`}>
                                <AlertTriangle className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Route Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">Interactive route map</p>
                    <Button variant="outline" data-testid="button-view-routes">
                      View Routes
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
                    <Button variant="outline" className="w-full justify-start" data-testid="button-emergency-contact">
                      <Phone className="w-4 h-4 mr-2" />
                      Emergency Contacts
                    </Button>
                    <Button variant="outline" className="w-full justify-start" data-testid="button-maintenance-schedule">
                      <Clock className="w-4 h-4 mr-2" />
                      Maintenance Schedule
                    </Button>
                    <Button variant="outline" className="w-full justify-start" data-testid="button-reports">
                      <Bus className="w-4 h-4 mr-2" />
                      Transport Reports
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