import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DataTable } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { ColumnDef } from "@tanstack/react-table";
import { DollarSign, Plus, CreditCard, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FeePayment {
  id: string;
  studentId: string;
  feeStructureId: string;
  amountPaid: number;
  paymentDate: string;
  paymentMethod?: string;
  transactionId?: string;
  status: "paid" | "pending" | "overdue" | "partial";
  remarks?: string;
}

interface Student {
  students: {
    id: string;
    studentId: string;
    grade: string;
    section: string;
  };
  users: {
    firstName: string;
    lastName: string;
  };
}

const feePaymentFormSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  feeStructureId: z.string().min(1, "Fee structure is required"),
  amountPaid: z.number().min(0.01, "Amount must be greater than 0"),
  paymentMethod: z.string().optional(),
  transactionId: z.string().optional(),
  status: z.enum(["paid", "pending", "overdue", "partial"]),
  remarks: z.string().optional(),
});

type FeePaymentFormData = z.infer<typeof feePaymentFormSchema>;

function FeePaymentForm({ onSubmit, isLoading = false }: {
  onSubmit: (data: FeePaymentFormData) => void;
  isLoading?: boolean;
}) {
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const form = useForm<FeePaymentFormData>({
    resolver: zodResolver(feePaymentFormSchema),
    defaultValues: {
      studentId: "",
      feeStructureId: "",
      amountPaid: 0,
      paymentMethod: "",
      transactionId: "",
      status: "pending",
      remarks: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="studentId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-student">
                      <SelectValue placeholder="Select student" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.students.id} value={student.students.id}>
                        {student.users.firstName} {student.users.lastName} - {student.students.studentId}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="feeStructureId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fee Structure *</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter fee structure ID" 
                    data-testid="input-feeStructureId"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amountPaid"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount Paid *</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Enter amount" 
                    step="0.01"
                    data-testid="input-amountPaid"
                    {...field} 
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Method</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-paymentMethod">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="card">Card</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                    <SelectItem value="online">Online Payment</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="transactionId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transaction ID</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter transaction ID" 
                    data-testid="input-transactionId"
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Remarks</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Enter any additional remarks" 
                  data-testid="textarea-remarks"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="outline" data-testid="button-cancel">
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading}
            data-testid="button-submit-payment"
          >
            {isLoading ? "Recording..." : "Record Payment"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default function Fees() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const { data: payments = [], isLoading } = useQuery<FeePayment[]>({
    queryKey: ["/api/fees"],
    enabled: !!user,
  });

  const recordPaymentMutation = useMutation({
    mutationFn: async (data: FeePaymentFormData) => {
      const res = await apiRequest("POST", "/api/fees", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fees"] });
      setIsAddDialogOpen(false);
      toast({
        title: "Success",
        description: "Payment recorded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record payment",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge variant="default" className="bg-chart-2/10 text-chart-2 border-chart-2/20">Paid</Badge>;
      case "pending":
        return <Badge variant="secondary" className="bg-chart-3/10 text-chart-3 border-chart-3/20">Pending</Badge>;
      case "overdue":
        return <Badge variant="destructive">Overdue</Badge>;
      case "partial":
        return <Badge variant="outline" className="bg-chart-5/10 text-chart-5 border-chart-5/20">Partial</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="w-4 h-4 text-chart-2" />;
      case "pending":
        return <Clock className="w-4 h-4 text-chart-3" />;
      case "overdue":
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case "partial":
        return <CreditCard className="w-4 h-4 text-chart-5" />;
      default:
        return <DollarSign className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const columns: ColumnDef<FeePayment>[] = [
    {
      accessorKey: "studentId",
      header: "Student",
      cell: ({ row }) => (
        <div className="text-sm font-medium">Student ID: {row.original.studentId}</div>
      ),
    },
    {
      accessorKey: "amountPaid",
      header: "Amount",
      cell: ({ row }) => (
        <div className="text-sm font-semibold">
          ${row.original.amountPaid.toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <div className="flex items-center space-x-2">
            {getStatusIcon(status)}
            {getStatusBadge(status)}
          </div>
        );
      },
    },
    {
      accessorKey: "paymentMethod",
      header: "Payment Method",
      cell: ({ row }) => (
        <div className="text-sm capitalize">
          {row.original.paymentMethod?.replace("_", " ") || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "transactionId",
      header: "Transaction ID",
      cell: ({ row }) => (
        <div className="text-sm font-mono">
          {row.original.transactionId || "N/A"}
        </div>
      ),
    },
    {
      accessorKey: "paymentDate",
      header: "Payment Date",
      cell: ({ row }) => (
        <div className="text-sm">
          {format(new Date(row.original.paymentDate), "MMM dd, yyyy")}
        </div>
      ),
    },
    {
      accessorKey: "remarks",
      header: "Remarks",
      cell: ({ row }) => (
        <div className="text-sm max-w-xs truncate" title={row.original.remarks}>
          {row.original.remarks || "N/A"}
        </div>
      ),
    },
  ];

  // Calculate fee statistics
  const totalPayments = payments.length;
  const totalAmount = payments.reduce((sum, payment) => sum + payment.amountPaid, 0);
  const paidCount = payments.filter(payment => payment.status === "paid").length;
  const pendingCount = payments.filter(payment => payment.status === "pending").length;
  const overdueCount = payments.filter(payment => payment.status === "overdue").length;

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile sidebar overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 lg:relative lg:translate-x-0 transition-transform duration-300",
        isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <Sidebar isCollapsed={isSidebarCollapsed} />
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-hidden">
        <Header 
          title="Fees Management" 
          subtitle="Track and manage student fee payments"
          onMobileMenuToggle={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Header Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Fee Management</h2>
                <p className="text-muted-foreground">
                  Total payments: {totalPayments}
                </p>
              </div>
              
              <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-record-payment">
                    <Plus className="w-4 h-4 mr-2" />
                    Record Payment
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Record Fee Payment</DialogTitle>
                  </DialogHeader>
                  <FeePaymentForm 
                    onSubmit={(data) => recordPaymentMutation.mutate(data)}
                    isLoading={recordPaymentMutation.isPending}
                  />
                </DialogContent>
              </Dialog>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <DollarSign className="w-4 h-4 mr-2" />
                    Total Amount
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">
                    ${totalAmount.toLocaleString()}
                  </div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Paid
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-chart-2">{paidCount}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    Pending
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-chart-3">{pendingCount}</div>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm text-muted-foreground flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-2" />
                    Overdue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-destructive">{overdueCount}</div>
                </CardContent>
              </Card>
            </div>

            {/* Payments Table */}
            <div className="bg-card rounded-lg border">
              <div className="p-6">
                <DataTable
                  columns={columns}
                  data={payments}
                  searchKey="studentId"
                  searchPlaceholder="Search by student ID..."
                />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
