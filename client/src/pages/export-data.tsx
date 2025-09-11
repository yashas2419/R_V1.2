import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Download, FileSpreadsheet, FileText, Database, Calendar, Users, GraduationCap, DollarSign } from "lucide-react";
import { useState } from "react";

export default function ExportData() {
  const { user } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState("csv");
  const [selectedDateRange, setSelectedDateRange] = useState("current_month");
  const [selectedDataTypes, setSelectedDataTypes] = useState<string[]>([]);

  const exportOptions = [
    {
      id: "students",
      label: "Student Records",
      description: "Student profiles, grades, and enrollment data",
      icon: Users,
      estimated_size: "2.3 MB"
    },
    {
      id: "teachers",
      label: "Teacher Information",
      description: "Teacher profiles, subjects, and contact details",
      icon: GraduationCap,
      estimated_size: "450 KB"
    },
    {
      id: "attendance",
      label: "Attendance Records",
      description: "Daily attendance data for all students",
      icon: Calendar,
      estimated_size: "5.1 MB"
    },
    {
      id: "assessments",
      label: "Assessment Data",
      description: "Test scores, assignments, and academic performance",
      icon: FileText,
      estimated_size: "3.7 MB"
    },
    {
      id: "fees",
      label: "Financial Records",
      description: "Fee payments, transactions, and financial data",
      icon: DollarSign,
      estimated_size: "1.2 MB"
    },
    {
      id: "courses",
      label: "Course Information",
      description: "Curriculum, schedules, and course details",
      icon: Database,
      estimated_size: "800 KB"
    }
  ];

  const exportHistory = [
    {
      id: 1,
      filename: "students_export_2024_01.csv",
      type: "Students",
      date: "2024-01-15",
      size: "2.1 MB",
      status: "completed"
    },
    {
      id: 2,
      filename: "attendance_report_Q1.xlsx",
      type: "Attendance",
      date: "2024-01-10",
      size: "4.8 MB",
      status: "completed"
    },
    {
      id: 3,
      filename: "financial_summary_2023.pdf",
      type: "Financial",
      date: "2024-01-08",
      size: "1.5 MB",
      status: "completed"
    }
  ];

  const handleDataTypeToggle = (dataType: string) => {
    setSelectedDataTypes(prev => 
      prev.includes(dataType) 
        ? prev.filter(type => type !== dataType)
        : [...prev, dataType]
    );
  };

  const getTotalSize = () => {
    const selectedOptions = exportOptions.filter(option => 
      selectedDataTypes.includes(option.id)
    );
    return selectedOptions.reduce((total, option) => {
      const size = parseFloat(option.estimated_size);
      const unit = option.estimated_size.includes('MB') ? 'MB' : 'KB';
      return total + (unit === 'MB' ? size : size / 1000);
    }, 0).toFixed(1);
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar isCollapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">Export Data</h1>
              <p className="text-sm text-muted-foreground">Download and backup school data</p>
            </div>
            <Badge variant="secondary" className="px-3 py-1">
              Admin Access Required
            </Badge>
          </div>

          <div className="grid gap-6">
            {/* Export Configuration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Download className="w-5 h-5" />
                  <span>Data Export Configuration</span>
                </CardTitle>
                <CardDescription>Configure your data export settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="format-select" className="text-sm font-medium">Export Format</Label>
                    <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                      <SelectTrigger data-testid="select-format">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV (Comma Separated)</SelectItem>
                        <SelectItem value="xlsx">Excel Spreadsheet</SelectItem>
                        <SelectItem value="json">JSON Format</SelectItem>
                        <SelectItem value="pdf">PDF Report</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="date-range-select" className="text-sm font-medium">Date Range</Label>
                    <Select value={selectedDateRange} onValueChange={setSelectedDateRange}>
                      <SelectTrigger data-testid="select-date-range">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="current_month">Current Month</SelectItem>
                        <SelectItem value="last_3_months">Last 3 Months</SelectItem>
                        <SelectItem value="current_year">Current Year</SelectItem>
                        <SelectItem value="all_time">All Time</SelectItem>
                        <SelectItem value="custom">Custom Range</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Data Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Data to Export</CardTitle>
                <CardDescription>Choose which data categories to include in your export</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {exportOptions.map((option) => (
                    <div
                      key={option.id}
                      className="flex items-start space-x-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <Checkbox
                        id={option.id}
                        checked={selectedDataTypes.includes(option.id)}
                        onCheckedChange={() => handleDataTypeToggle(option.id)}
                        data-testid={`checkbox-${option.id}`}
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <option.icon className="w-4 h-4 text-primary" />
                          <Label htmlFor={option.id} className="font-medium cursor-pointer">
                            {option.label}
                          </Label>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {option.description}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          Est. {option.estimated_size}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
                
                {selectedDataTypes.length > 0 && (
                  <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-blue-900 dark:text-blue-100">
                          Export Summary
                        </p>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                          {selectedDataTypes.length} data types selected • Estimated size: {getTotalSize()} MB
                        </p>
                      </div>
                      <Button data-testid="button-start-export">
                        <Download className="w-4 h-4 mr-2" />
                        Start Export
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Export History */}
            <Card>
              <CardHeader>
                <CardTitle>Export History</CardTitle>
                <CardDescription>Previous data exports and downloads</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {exportHistory.map((export_item) => (
                    <div
                      key={export_item.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                      data-testid={`export-history-${export_item.id}`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                          <FileSpreadsheet className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium" data-testid={`export-filename-${export_item.id}`}>
                            {export_item.filename}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {export_item.type} • {export_item.date} • {export_item.size}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-green-500/10 text-green-600">
                          {export_item.status}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-download-${export_item.id}`}>
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Export Actions */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Quick Student Export</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" data-testid="button-quick-students">
                    <Users className="w-4 h-4 mr-2" />
                    Export All Students
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Attendance Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" data-testid="button-quick-attendance">
                    <Calendar className="w-4 h-4 mr-2" />
                    Export Attendance
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Financial Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full" data-testid="button-quick-financial">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Export Finances
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}