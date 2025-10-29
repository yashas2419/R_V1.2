import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { gradeEnum, sectionEnum } from "../../../../shared/schema";


const teacherFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  teacherId: z.string().min(1, "Teacher ID is required"),
  qualification: z.string().optional(),
  experience: z.number().min(0, "Experience must be 0 or greater").optional(),
  category: z.string().optional(),
  classTeacherOf: z.string().optional(),
  subjectTeacherOf: z.string().optional(),
  section: z.string().optional(),
  
});

type TeacherFormData = z.infer<typeof teacherFormSchema>;

interface TeacherFormProps {
  onSubmit?: (data: TeacherFormData) => void;
  isLoading?: boolean;
  initialData?: Partial<TeacherFormData>;
  readOnly?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
}

const classOptions = gradeEnum.enumValues.flatMap(grade => 
  sectionEnum.enumValues.map(section => `${grade}-${section}`)
);

// Category to grade mapping
const categoryGradeMap: Record<string, string[]> = {
  "Nursery": ["pre-KG", "LKG", "UKG"],
  "Montessori": ["mont1", "mont2"],
  "Primary": ["1", "2", "3", "4"],
  "Higher Primary": ["5", "6", "7"],
  "High School": ["8", "9", "10"],
  "PUC": ["11", "12"],
};

export function TeacherForm({ onSubmit, isLoading = false, initialData, readOnly = false, submitLabel = "Create Teacher", onCancel }: TeacherFormProps) {
  const form = useForm<TeacherFormData>({
    resolver: zodResolver(teacherFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      teacherId: "",
      qualification: "",
      experience: 0,
      category: "",
      classTeacherOf: "",
      subjectTeacherOf: "",
      ...initialData,
    },
  });

  // Fetch students data to filter available grades
  const { data: students = [] } = useQuery<any[]>({
    queryKey: ["/api/students"],
  });

  // Group students by grade and section to see which specific classes have students
  const classesWithStudents = React.useMemo(() => {
    const classSet = new Set<string>();
    students.forEach((student: any) => {
      if (student.students?.grade && student.students?.section) {
        classSet.add(`${student.students.grade}-${student.students.section}`);
      }
    });
    return classSet;
  }, [students]);

  // Watch the category field to filter class options
  const selectedCategory = form.watch("category");

  // Clear classTeacherOf when category changes
  React.useEffect(() => {
    if (selectedCategory !== undefined) {
      form.setValue("classTeacherOf", "");
    }
  }, [selectedCategory, form]);

  // Filter class options based on selected category and available students
  const filteredClassOptions = React.useMemo(() => {
    if (!selectedCategory || !categoryGradeMap[selectedCategory]) {
      return [];
    }

    // Get all possible grade-section combinations for the selected category
    const categoryGrades = categoryGradeMap[selectedCategory];
    const allPossibleClasses = categoryGrades.flatMap(grade => 
      sectionEnum.enumValues.map(section => `${grade}-${section}`)
    );

    // Filter to only show classes that have students enrolled
    return allPossibleClasses.filter(classOption => 
      classesWithStudents.has(classOption)
    );
  }, [selectedCategory, classesWithStudents]);

  return (
    <Form {...form}>
      <form onSubmit={onSubmit ? form.handleSubmit(onSubmit) : (e) => e.preventDefault()} className="space-y-4">
        {/* Personal Information */}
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
                <FormLabel>Last Name *</FormLabel>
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

        {/* Professional Information */}
        <FormField
          control={form.control}
          name="teacherId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Teacher ID *</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Enter teacher ID" 
                  data-testid="input-teacherId"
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
   
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""} disabled={readOnly}>
                <FormControl>
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Nursery">Nursery</SelectItem>
                  <SelectItem value="Montessori">Montessori</SelectItem>
                  <SelectItem value="Primary">Primary</SelectItem>
                  <SelectItem value="Higher Primary">Higher Primary</SelectItem>
                  <SelectItem value="High School">High School</SelectItem>
                  <SelectItem value="PUC">PUC</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="classTeacherOf"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Class Teacher Of</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""} disabled={readOnly || !selectedCategory || filteredClassOptions.length === 0}>
                  <FormControl>
                    <SelectTrigger data-testid="select-classTeacherOf">
                      <SelectValue placeholder={
                        !selectedCategory 
                          ? "Select category first" 
                          : filteredClassOptions.length === 0 
                            ? "No classes available (no students enrolled)" 
                            : "Select a class"
                      } />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {filteredClassOptions.map(option => (
                      <SelectItem key={option} value={option}>
                        {option}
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
            name="subjectTeacherOf"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject Teacher Of</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="e.g., Mathematics, Science" 
                    data-testid="input-subjectTeacherOf"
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
              data-testid="button-submit-teacher"
            >
              {isLoading ? (submitLabel === "Create Teacher" ? "Creating..." : "Saving...") : submitLabel}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
