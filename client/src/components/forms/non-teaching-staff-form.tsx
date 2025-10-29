import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const nonTeachingStaffFormSchema = z.object({
  // Staff Information
  staffId: z.string().optional(),

  // Personal Information
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone number is required").regex(/^\+?[0-9]{10,15}$/, "Invalid phone number format"),
  aadharNumber: z.string().optional(),
  dateOfBirth: z.string().optional()
    .refine((date) => !date || !isNaN(Date.parse(date)), "Invalid date format")
    .refine((date) => !date || new Date(date) <= new Date(), "Date of birth cannot be in the future"),
  gender: z.string().optional(),
  bloodGroup: z.string().optional(),
  address: z.string().optional(),

  // Academic Level (Category)
  category: z.string().min(1, "Category is required"),

  // Professional Information
  qualification: z.string().optional(),
  experience: z.number().min(0, "Experience must be 0 or greater").optional(),
  previouslyWorkingInformation: z.string().optional(),

  // Emergency Contact
  emergencyContactNumber: z.string().optional(),
  emergencyContactRelationship: z.string().optional(),
  emergencyContactName: z.string().optional(),
});

type NonTeachingStaffFormData = z.infer<typeof nonTeachingStaffFormSchema>;

interface NonTeachingStaffFormProps {
  onSubmit?: (data: NonTeachingStaffFormData) => void;
  isLoading?: boolean;
  initialData?: Partial<NonTeachingStaffFormData>;
  readOnly?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
}

// Non-teaching staff categories
const staffCategories = [
  "Admin Staff",
  "Other Faculty",
  "Physical Education Teachers",
  "Coaches",
  "Office Staff",
  "IT Library",
  "Helpers",
  "Janitors"
] as const;

// Demo data with 4 examples per category
export const demoStaffData: NonTeachingStaffFormData[] = [
  // Admin Staff (4 examples)
  {
    firstName: "Rajesh",
    lastName: "Kumar",
    email: "rajesh.kumar@school.edu",
    phone: "+91-9876543210",
    aadharNumber: "123456789012",
    dateOfBirth: "1985-03-15",
    gender: "male",
    bloodGroup: "O+",
    address: "123 Main Street, Mumbai, Maharashtra",
    category: "Admin Staff",
    qualification: "MBA in Administration, B.Com",
    experience: 8,
    previouslyWorkingInformation: "Previously worked as Office Manager at XYZ School for 5 years",
    emergencyContactNumber: "+91-9876543211",
    emergencyContactRelationship: "Wife",
    emergencyContactName: "Priya Kumar"
  },
  {
    firstName: "Anjali",
    lastName: "Sharma",
    email: "anjali.sharma@school.edu",
    phone: "+91-9876543212",
    aadharNumber: "234567890123",
    dateOfBirth: "1987-07-22",
    gender: "female",
    bloodGroup: "A+",
    address: "456 Park Avenue, Delhi",
    category: "Admin Staff",
    qualification: "M.Com, B.Ed",
    experience: 6,
    previouslyWorkingInformation: "Administrative Assistant at ABC Academy for 4 years",
    emergencyContactNumber: "+91-9876543213",
    emergencyContactRelationship: "Brother",
    emergencyContactName: "Vikram Sharma"
  },
  {
    firstName: "Amit",
    lastName: "Verma",
    email: "amit.verma@school.edu",
    phone: "+91-9876543214",
    aadharNumber: "345678901234",
    dateOfBirth: "1983-11-08",
    gender: "male",
    bloodGroup: "B+",
    address: "789 Garden Road, Bangalore",
    category: "Admin Staff",
    qualification: "MBA Finance, BBA",
    experience: 10,
    previouslyWorkingInformation: "Finance Manager at PQR International School for 7 years",
    emergencyContactNumber: "+91-9876543215",
    emergencyContactRelationship: "Sister",
    emergencyContactName: "Meera Verma"
  },
  {
    firstName: "Sunita",
    lastName: "Patel",
    email: "sunita.patel@school.edu",
    phone: "+91-9876543216",
    aadharNumber: "456789012345",
    dateOfBirth: "1989-01-30",
    gender: "female",
    bloodGroup: "AB+",
    address: "321 Lake View, Ahmedabad",
    category: "Admin Staff",
    qualification: "MA Psychology, BA Sociology",
    experience: 5,
    previouslyWorkingInformation: "Student Counselor at LMN School for 3 years",
    emergencyContactNumber: "+91-9876543217",
    emergencyContactRelationship: "Father",
    emergencyContactName: "Rajesh Patel"
  },

  // Other Faculty (4 examples)
  {
    firstName: "Dr. Ravi",
    lastName: "Singh",
    email: "ravi.singh@school.edu",
    phone: "+91-9876543218",
    aadharNumber: "567890123456",
    dateOfBirth: "1978-09-12",
    gender: "male",
    bloodGroup: "O-",
    address: "654 River Road, Kolkata",
    category: "Other Faculty",
    qualification: "PhD in Education, M.Ed, B.Sc",
    experience: 15,
    previouslyWorkingInformation: "Senior Lecturer at XYZ University for 10 years",
    emergencyContactNumber: "+91-9876543219",
    emergencyContactRelationship: "Wife",
    emergencyContactName: "Priya Singh"
  },
  {
    firstName: "Dr. Meera",
    lastName: "Iyer",
    email: "meera.iyer@school.edu",
    phone: "+91-9876543220",
    aadharNumber: "678901234567",
    dateOfBirth: "1980-05-18",
    gender: "female",
    bloodGroup: "A-",
    address: "987 Temple Street, Chennai",
    category: "Other Faculty",
    qualification: "PhD in Psychology, MA Psychology, BA",
    experience: 12,
    previouslyWorkingInformation: "Clinical Psychologist at ABC Hospital for 8 years",
    emergencyContactNumber: "+91-9876543221",
    emergencyContactRelationship: "Husband",
    emergencyContactName: "Arun Iyer"
  },
  {
    firstName: "Prof. Sanjay",
    lastName: "Gupta",
    email: "sanjay.gupta@school.edu",
    phone: "+91-9876543222",
    aadharNumber: "789012345678",
    dateOfBirth: "1975-12-03",
    gender: "male",
    bloodGroup: "B-",
    address: "147 Mountain View, Pune",
    category: "Other Faculty",
    qualification: "PhD in History, MA History, BA",
    experience: 18,
    previouslyWorkingInformation: "Professor at PQR College for 12 years",
    emergencyContactNumber: "+91-9876543223",
    emergencyContactRelationship: "Son",
    emergencyContactName: "Rahul Gupta"
  },
  {
    firstName: "Dr. Kavita",
    lastName: "Nair",
    email: "kavita.nair@school.edu",
    phone: "+91-9876543224",
    aadharNumber: "890123456789",
    dateOfBirth: "1982-08-25",
    gender: "female",
    bloodGroup: "AB-",
    address: "258 Ocean Drive, Kochi",
    category: "Other Faculty",
    qualification: "PhD in English Literature, MA English, BA",
    experience: 11,
    previouslyWorkingInformation: "Assistant Professor at LMN University for 7 years",
    emergencyContactNumber: "+91-9876543225",
    emergencyContactRelationship: "Mother",
    emergencyContactName: "Latha Nair"
  },

  // Physical Education Teachers (4 examples)
  {
    firstName: "Coach Vikram",
    lastName: "Yadav",
    email: "vikram.yadav@school.edu",
    phone: "+91-9876543226",
    aadharNumber: "901234567890",
    dateOfBirth: "1988-04-14",
    gender: "male",
    bloodGroup: "O+",
    address: "369 Sports Complex, Jaipur",
    category: "Physical Education Teachers",
    qualification: "M.P.Ed, B.P.Ed, B.Sc Physical Education",
    experience: 7,
    previouslyWorkingInformation: "Sports Coach at Rajasthan Sports Academy for 4 years",
    emergencyContactNumber: "+91-9876543227",
    emergencyContactRelationship: "Father",
    emergencyContactName: "Rajesh Yadav"
  },
  {
    firstName: "Coach Priya",
    lastName: "Mishra",
    email: "priya.mishra@school.edu",
    phone: "+91-9876543228",
    aadharNumber: "012345678901",
    dateOfBirth: "1990-06-20",
    gender: "female",
    bloodGroup: "A+",
    address: "741 Stadium Road, Lucknow",
    category: "Physical Education Teachers",
    qualification: "M.P.Ed, B.P.Ed, BA Physical Education",
    experience: 6,
    previouslyWorkingInformation: "Fitness Trainer at XYZ Gym for 3 years",
    emergencyContactNumber: "+91-9876543229",
    emergencyContactRelationship: "Mother",
    emergencyContactName: "Sunita Mishra"
  },
  {
    firstName: "Sir Ajay",
    lastName: "Joshi",
    email: "ajay.joshi@school.edu",
    phone: "+91-9876543230",
    aadharNumber: "123456789013",
    dateOfBirth: "1984-02-11",
    gender: "male",
    bloodGroup: "B+",
    address: "852 Ground Street, Mumbai",
    category: "Physical Education Teachers",
    qualification: "M.P.Ed, NIS Diploma, B.Sc",
    experience: 9,
    previouslyWorkingInformation: "National Level Basketball Coach for 5 years",
    emergencyContactNumber: "+91-9876543231",
    emergencyContactRelationship: "Wife",
    emergencyContactName: "Neha Joshi"
  },
  {
    firstName: "Ma'am Ritu",
    lastName: "Agarwal",
    email: "ritu.agarwal@school.edu",
    phone: "+91-9876543232",
    aadharNumber: "234567890124",
    dateOfBirth: "1986-10-05",
    gender: "female",
    bloodGroup: "AB+",
    address: "963 Field Road, Delhi",
    category: "Physical Education Teachers",
    qualification: "M.P.Ed, B.P.Ed, M.Sc Sports Science",
    experience: 8,
    previouslyWorkingInformation: "Sports Psychologist at National Academy for 4 years",
    emergencyContactNumber: "+91-9876543233",
    emergencyContactRelationship: "Brother",
    emergencyContactName: "Rahul Agarwal"
  },

  // Coaches (4 examples)
  {
    firstName: "Coach Ramesh",
    lastName: "Tiwari",
    email: "ramesh.tiwari@school.edu",
    phone: "+91-9876543234",
    aadharNumber: "345678901235",
    dateOfBirth: "1979-03-28",
    gender: "male",
    bloodGroup: "O-",
    address: "159 Academy Street, Kanpur",
    category: "Coaches",
    qualification: "NIS Certified Cricket Coach, B.P.Ed",
    experience: 14,
    previouslyWorkingInformation: "State Level Cricket Coach for Uttar Pradesh for 8 years",
    emergencyContactNumber: "+91-9876543235",
    emergencyContactRelationship: "Son",
    emergencyContactName: "Amit Tiwari"
  },
  {
    firstName: "Coach Sarita",
    lastName: "Chopra",
    email: "sarita.chopra@school.edu",
    phone: "+91-9876543236",
    aadharNumber: "456789012346",
    dateOfBirth: "1981-12-15",
    gender: "female",
    bloodGroup: "A-",
    address: "357 Sports Avenue, Chandigarh",
    category: "Coaches",
    qualification: "AIFF Licensed Football Coach, M.P.Ed",
    experience: 11,
    previouslyWorkingInformation: "Football Coach at Punjab Football Academy for 6 years",
    emergencyContactNumber: "+91-9876543237",
    emergencyContactRelationship: "Husband",
    emergencyContactName: "Raj Chopra"
  },
  {
    firstName: "Coach Karan",
    lastName: "Malhotra",
    email: "karan.malhotra@school.edu",
    phone: "+91-9876543238",
    aadharNumber: "567890123457",
    dateOfBirth: "1987-08-09",
    gender: "male",
    bloodGroup: "B-",
    address: "468 Court Road, Amritsar",
    category: "Coaches",
    qualification: "Basketball Federation Certified Coach, B.P.Ed",
    experience: 7,
    previouslyWorkingInformation: "Basketball Coach at Delhi Basketball Association for 4 years",
    emergencyContactNumber: "+91-9876543239",
    emergencyContactRelationship: "Sister",
    emergencyContactName: "Pooja Malhotra"
  },
  {
    firstName: "Coach Deepa",
    lastName: "Rao",
    email: "deepa.rao@school.edu",
    phone: "+91-9876543240",
    aadharNumber: "678901234568",
    dateOfBirth: "1985-05-22",
    gender: "female",
    bloodGroup: "AB-",
    address: "579 Swimming Pool Road, Hyderabad",
    category: "Coaches",
    qualification: "Swimming Federation Certified Coach, M.P.Ed",
    experience: 9,
    previouslyWorkingInformation: "Swimming Coach at Andhra Pradesh Sports Authority for 5 years",
    emergencyContactNumber: "+91-9876543241",
    emergencyContactRelationship: "Father",
    emergencyContactName: "Venkat Rao"
  },

  // Office Staff (4 examples)
  {
    firstName: "Suresh",
    lastName: "Reddy",
    email: "suresh.reddy@school.edu",
    phone: "+91-9876543242",
    aadharNumber: "789012345679",
    dateOfBirth: "1992-01-17",
    gender: "male",
    bloodGroup: "O+",
    address: "684 Office Complex, Hyderabad",
    category: "Office Staff",
    qualification: "B.Com, Diploma in Computer Applications",
    experience: 4,
    previouslyWorkingInformation: "Office Assistant at ABC Corporation for 2 years",
    emergencyContactNumber: "+91-9876543243",
    emergencyContactRelationship: "Wife",
    emergencyContactName: "Lakshmi Reddy"
  },
  {
    firstName: "Kavya",
    lastName: "Menon",
    email: "kavya.menon@school.edu",
    phone: "+91-9876543244",
    aadharNumber: "890123456790",
    dateOfBirth: "1994-09-30",
    gender: "female",
    bloodGroup: "A+",
    address: "795 Admin Building, Trivandrum",
    category: "Office Staff",
    qualification: "BA English, Certificate in Office Management",
    experience: 3,
    previouslyWorkingInformation: "Administrative Assistant at Kerala Government Office for 2 years",
    emergencyContactNumber: "+91-9876543245",
    emergencyContactRelationship: "Mother",
    emergencyContactName: "Radha Menon"
  },
  {
    firstName: "Raj",
    lastName: "Kapoor",
    email: "raj.kapoor@school.edu",
    phone: "+91-9876543246",
    aadharNumber: "901234567801",
    dateOfBirth: "1989-11-12",
    gender: "male",
    bloodGroup: "B+",
    address: "806 Accounts Department, Mumbai",
    category: "Office Staff",
    qualification: "M.Com, CA Intermediate",
    experience: 6,
    previouslyWorkingInformation: "Accounts Executive at XYZ Ltd for 4 years",
    emergencyContactNumber: "+91-9876543247",
    emergencyContactRelationship: "Brother",
    emergencyContactName: "Amit Kapoor"
  },
  {
    firstName: "Priya",
    lastName: "Shah",
    email: "priya.shah@school.edu",
    phone: "+91-9876543248",
    aadharNumber: "012345678912",
    dateOfBirth: "1991-07-08",
    gender: "female",
    bloodGroup: "AB+",
    address: "917 Reception Area, Ahmedabad",
    category: "Office Staff",
    qualification: "BBA, Certificate in Front Office Management",
    experience: 5,
    previouslyWorkingInformation: "Receptionist at Gujarat Hotels for 3 years",
    emergencyContactNumber: "+91-9876543249",
    emergencyContactRelationship: "Father",
    emergencyContactName: "Vijay Shah"
  },

  // IT Library (4 examples)
  {
    firstName: "Arun",
    lastName: "Tech",
    email: "arun.tech@school.edu",
    phone: "+91-9876543250",
    aadharNumber: "123456789023",
    dateOfBirth: "1993-04-25",
    gender: "male",
    bloodGroup: "O-",
    address: "028 IT Department, Bangalore",
    category: "IT Library",
    qualification: "B.Tech Computer Science, MCSE",
    experience: 5,
    previouslyWorkingInformation: "IT Support Engineer at Infosys for 3 years",
    emergencyContactNumber: "+91-9876543251",
    emergencyContactRelationship: "Sister",
    emergencyContactName: "Anita Tech"
  },
  {
    firstName: "Sneha",
    lastName: "Librarian",
    email: "sneha.librarian@school.edu",
    phone: "+91-9876543252",
    aadharNumber: "234567890134",
    dateOfBirth: "1990-02-14",
    gender: "female",
    bloodGroup: "A-",
    address: "139 Library Building, Chennai",
    category: "IT Library",
    qualification: "MLIS (Master of Library & Information Science), BA",
    experience: 7,
    previouslyWorkingInformation: "Librarian at Tamil Nadu Public Library for 4 years",
    emergencyContactNumber: "+91-9876543253",
    emergencyContactRelationship: "Husband",
    emergencyContactName: "Vijay Librarian"
  },
  {
    firstName: "Rohit",
    lastName: "Systems",
    email: "rohit.systems@school.edu",
    phone: "+91-9876543254",
    aadharNumber: "345678901245",
    dateOfBirth: "1988-12-03",
    gender: "male",
    bloodGroup: "B-",
    address: "240 Server Room, Pune",
    category: "IT Library",
    qualification: "M.Tech Computer Science, CCNA, RHCE",
    experience: 8,
    previouslyWorkingInformation: "System Administrator at Maharashtra IT Services for 5 years",
    emergencyContactNumber: "+91-9876543255",
    emergencyContactRelationship: "Mother",
    emergencyContactName: "Sunita Systems"
  },
  {
    firstName: "Poonam",
    lastName: "Digital",
    email: "poonam.digital@school.edu",
    phone: "+91-9876543256",
    aadharNumber: "456789012356",
    dateOfBirth: "1992-08-19",
    gender: "female",
    bloodGroup: "AB-",
    address: "351 Digital Lab, Delhi",
    category: "IT Library",
    qualification: "MCA, B.Sc Computer Science",
    experience: 4,
    previouslyWorkingInformation: "Digital Content Manager at EdTech Startup for 2 years",
    emergencyContactNumber: "+91-9876543257",
    emergencyContactRelationship: "Father",
    emergencyContactName: "Rajesh Digital"
  },

  // Helpers (4 examples)
  {
    firstName: "Ramu",
    lastName: "Helper",
    email: "ramu.helper@school.edu",
    phone: "+91-9876543258",
    aadharNumber: "567890123467",
    dateOfBirth: "1975-06-10",
    gender: "male",
    bloodGroup: "O+",
    address: "462 Maintenance Block, Mumbai",
    category: "Helpers",
    qualification: "Class 10, Basic Electrical Training",
    experience: 20,
    previouslyWorkingInformation: "Maintenance Helper at Maharashtra Housing Society for 15 years",
    emergencyContactNumber: "+91-9876543259",
    emergencyContactRelationship: "Wife",
    emergencyContactName: "Lata Helper"
  },
  {
    firstName: "Geeta",
    lastName: "Support",
    email: "geeta.support@school.edu",
    phone: "+91-9876543260",
    aadharNumber: "678901234578",
    dateOfBirth: "1980-03-22",
    gender: "female",
    bloodGroup: "A+",
    address: "573 Cleaning Services, Delhi",
    category: "Helpers",
    qualification: "Class 8, Housekeeping Certificate",
    experience: 15,
    previouslyWorkingInformation: "Housekeeping Supervisor at Delhi Hotels for 10 years",
    emergencyContactNumber: "+91-9876543261",
    emergencyContactRelationship: "Son",
    emergencyContactName: "Amit Support"
  },
  {
    firstName: "Shyam",
    lastName: "Assistant",
    email: "shyam.assistant@school.edu",
    phone: "+91-9876543262",
    aadharNumber: "789012345689",
    dateOfBirth: "1978-09-05",
    gender: "male",
    bloodGroup: "B+",
    address: "684 Utility Room, Kolkata",
    category: "Helpers",
    qualification: "Class 12, Plumbing Certificate",
    experience: 18,
    previouslyWorkingInformation: "Plumbing Assistant at West Bengal Municipal Corporation for 12 years",
    emergencyContactNumber: "+91-9876543263",
    emergencyContactRelationship: "Daughter",
    emergencyContactName: "Priya Assistant"
  },
  {
    firstName: "Rekha",
    lastName: "Aid",
    email: "rekha.aid@school.edu",
    phone: "+91-9876543264",
    aadharNumber: "890123456790",
    dateOfBirth: "1982-11-18",
    gender: "female",
    bloodGroup: "AB+",
    address: "795 Kitchen Area, Chennai",
    category: "Helpers",
    qualification: "Class 10, Catering Certificate",
    experience: 12,
    previouslyWorkingInformation: "Kitchen Helper at Tamil Nadu Catering Services for 8 years",
    emergencyContactNumber: "+91-9876543265",
    emergencyContactRelationship: "Husband",
    emergencyContactName: "Raj Aid"
  },

  // Janitors (4 examples)
  {
    firstName: "Kalu",
    lastName: "Ram",
    email: "kalu.ram@school.edu",
    phone: "+91-9876543266",
    aadharNumber: "901234567801",
    dateOfBirth: "1965-01-15",
    gender: "male",
    bloodGroup: "O+",
    address: "806 Cleaning Department, Jaipur",
    category: "Janitors",
    qualification: "Class 5, Basic Cleaning Training",
    experience: 30,
    previouslyWorkingInformation: "Sanitation Worker at Rajasthan Municipal Corporation for 25 years",
    emergencyContactNumber: "+91-9876543267",
    emergencyContactRelationship: "Son",
    emergencyContactName: "Ramu Ram"
  },
  {
    firstName: "Munni",
    lastName: "Bai",
    email: "munni.bai@school.edu",
    phone: "+91-9876543268",
    aadharNumber: "012345678912",
    dateOfBirth: "1970-07-20",
    gender: "female",
    bloodGroup: "A+",
    address: "917 Sanitation Block, Lucknow",
    category: "Janitors",
    qualification: "No formal education, On-job training",
    experience: 25,
    previouslyWorkingInformation: "Housekeeping Staff at Uttar Pradesh Government Buildings for 20 years",
    emergencyContactNumber: "+91-9876543269",
    emergencyContactRelationship: "Daughter",
    emergencyContactName: "Guddi Bai"
  },
  {
    firstName: "Babu",
    lastName: "Lal",
    email: "babu.lal@school.edu",
    phone: "+91-9876543270",
    aadharNumber: "123456789023",
    dateOfBirth: "1968-04-12",
    gender: "male",
    bloodGroup: "B+",
    address: "028 Maintenance Area, Kanpur",
    category: "Janitors",
    qualification: "Class 8, Waste Management Certificate",
    experience: 28,
    previouslyWorkingInformation: "Sanitation Supervisor at Kanpur Nagar Nigam for 22 years",
    emergencyContactNumber: "+91-9876543271",
    emergencyContactRelationship: "Wife",
    emergencyContactName: "Shanti Lal"
  },
  {
    firstName: "Choti",
    lastName: "Devi",
    email: "choti.devi@school.edu",
    phone: "+91-9876543272",
    aadharNumber: "234567890134",
    dateOfBirth: "1972-12-08",
    gender: "female",
    bloodGroup: "AB+",
    address: "139 Cleaning Station, Patna",
    category: "Janitors",
    qualification: "Class 7, Hygiene Training Program",
    experience: 22,
    previouslyWorkingInformation: "Cleaning Staff at Bihar Government Offices for 18 years",
    emergencyContactNumber: "+91-9876543273",
    emergencyContactRelationship: "Son",
    emergencyContactName: "Raju Devi"
  }
];

export function NonTeachingStaffForm({ onSubmit, isLoading = false, initialData, readOnly = false, submitLabel = "Add Staff Member", onCancel }: NonTeachingStaffFormProps) {
  const form = useForm<NonTeachingStaffFormData>({
    resolver: zodResolver(nonTeachingStaffFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      aadharNumber: "",
      dateOfBirth: "",
      gender: "",
      bloodGroup: "",
      address: "",
      category: "",
      qualification: "",
      experience: 0,
      previouslyWorkingInformation: "",
      emergencyContactNumber: "",
      emergencyContactRelationship: "",
      emergencyContactName: "",
      ...initialData,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={onSubmit ? form.handleSubmit(onSubmit) : (e) => e.preventDefault()} className="space-y-6">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Personal Information</h3>

          {/* Staff ID - Full width */}
          <FormField
            control={form.control}
            name="staffId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Staff ID</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter staff ID (e.g., ST001)"
                    data-testid="input-staffId"
                    {...field}
                    disabled={readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter first name"
                      data-testid="input-firstName"
                      {...field}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter last name"
                      data-testid="input-lastName"
                      {...field}
                      disabled={readOnly}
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
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email *</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter email address"
                      data-testid="input-email"
                      {...field}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter phone number"
                      data-testid="input-phone"
                      {...field}
                      disabled={readOnly}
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
              name="aadharNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Aadhar Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter Aadhar number"
                      data-testid="input-aadharNumber"
                      {...field}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date of Birth</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      data-testid="input-dateOfBirth"
                      {...field}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gender</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""} disabled={readOnly}>
                    <FormControl>
                      <SelectTrigger data-testid="select-gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bloodGroup"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Blood Group</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""} disabled={readOnly}>
                    <FormControl>
                      <SelectTrigger data-testid="select-bloodGroup">
                        <SelectValue placeholder="Select blood group" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value || ""} disabled={readOnly}>
                    <FormControl>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {staffCategories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter complete address"
                    data-testid="textarea-address"
                    {...field}
                    disabled={readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Professional Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Professional Information</h3>

          <FormField
            control={form.control}
            name="qualification"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Qualification</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter educational qualifications"
                    data-testid="textarea-qualification"
                    {...field}
                    disabled={readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="experience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Experience (Years)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Years of experience"
                      data-testid="input-experience"
                      {...field}
                      disabled={readOnly}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="previouslyWorkingInformation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Previously Working Information</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter previous work experience and details"
                    data-testid="textarea-previouslyWorkingInformation"
                    {...field}
                    disabled={readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Emergency Contact */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Emergency Contact</h3>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="emergencyContactName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Emergency Contact Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter emergency contact name"
                      data-testid="input-emergencyContactName"
                      {...field}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="emergencyContactRelationship"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Relationship</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Father, Mother, Spouse"
                      data-testid="input-emergencyContactRelationship"
                      {...field}
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="emergencyContactNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Emergency Contact Number</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter emergency contact phone number"
                    data-testid="input-emergencyContactNumber"
                    {...field}
                    disabled={readOnly}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="outline" data-testid="button-cancel" onClick={onCancel}>
            {readOnly ? "Close" : "Cancel"}
          </Button>
          {!readOnly && (
            <Button
              type="submit"
              disabled={isLoading}
              data-testid="button-submit-staff"
            >
              {isLoading ? "Saving..." : submitLabel}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
