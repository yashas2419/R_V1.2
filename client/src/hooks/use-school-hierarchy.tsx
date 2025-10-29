"use client"

import { useState, useEffect, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import type { TreeNode } from "@/components/ui/tree-view"
import {
  Users,
  GraduationCap,
  BookOpen,
  Building2,
  Crown,
  UserCog,
  Library,
  FileText,
  Baby,
  School,
  Dumbbell,
  BookMarked,
  User2,
  Wrench,
  Trash2,
} from "lucide-react"

export interface HierarchyData {
  students: any[]
  teachers: any[]
  courses: any[]
}

export function useSchoolHierarchy() {
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null)

  // Fetch data for different categories with staleTime for caching
  const { data: teachers = [], isLoading: teachersLoading } = useQuery<any[]>({
    queryKey: ["/api/teachers"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const { data: students = [], isLoading: studentsLoading } = useQuery<any[]>({
    queryKey: ["/api/students"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const { data: courses = [], isLoading: coursesLoading } = useQuery<any[]>({
    queryKey: ["/api/courses"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const { data: staff = [], isLoading: staffLoading } = useQuery<any[]>({
    queryKey: ["/alt-api/non-teaching-staff"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  // Debug staff data loading
  useEffect(() => {
    console.log("🏢 Staff data loaded:", staff?.length || 0, "records")
  }, [staff])

  const isLoading = teachersLoading || studentsLoading || coursesLoading || staffLoading

  // Memoize data processing to avoid re-processing on every render
  const processedData = useMemo(() => {
    // Only process if we have the basic data we need
    if (!teachers.length && !students.length && !staff.length) return null

    // Group students by grade
    const studentsByGrade = students.reduce((acc: any, student: any) => {
      const grade = student.students?.grade
      if (grade) {
        if (!acc[grade]) acc[grade] = []
        acc[grade].push(student)
      }
      return acc
    }, {})

    // Group teachers by category - using same logic as teachers page
    const teachersByCategory = teachers.reduce((acc: any, teacher: any) => {
      const category = teacher.teachers?.category || teacher.teachers?.specialization || "General"
      if (!acc[category]) acc[category] = []
      acc[category].push(teacher)
      return acc
    }, {})

    // Group non-teaching staff by category from actual API data
    const staffByCategory = staff.reduce((acc: any, staffMember: any) => {
      const category = staffMember?.staff?.category || staffMember?.category
      if (category && typeof category === 'string') {
        if (!acc[category]) acc[category] = []
        acc[category].push(staffMember)
      }
      return acc
    }, {})

    return { studentsByGrade, teachersByCategory, staffByCategory }
  }, [teachers, students, staff])

  // Memoize hierarchy data to prevent unnecessary re-renders
  const hierarchyData = useMemo(() => {
    if (!processedData) return []

    const { studentsByGrade, teachersByCategory, staffByCategory } = processedData

    // Helper function to create grade nodes
    const createGradeNodes = (grades: string[], category: string) => {
      return grades.map((grade) => ({
        id: `${category}-${grade}`,
        label:
          grade === "pre-KG"
            ? "Pre-KG"
            : grade === "mont1"
              ? "Montessori 1"
              : grade === "mont2"
                ? "Montessori 2"
                : `Grade ${grade}`,
        icon: <BookOpen className="h-4 w-4 text-indigo-600" />,
        data: {
          type: "grade",
          grade,
          students: studentsByGrade[grade] || [],
          teachers: teachers, // Include all teachers so we can find class teachers
          count: (studentsByGrade[grade]?.length || 0),
        },
      }))
    }

    const hierarchy: TreeNode[] = [
      {
        id: "principal",
        label: "Principal",
        icon: <Crown className="h-4 w-4 text-yellow-600" />,
        children: [
          {
            id: "teaching",
            label: "Teaching Staff",
            icon: <GraduationCap className="h-4 w-4 text-blue-600" />,
            children: [
              {
                id: "teaching-nursery",
                label: "Nursery",
                icon: <Baby className="h-4 w-4 text-pink-600" />,
                data: {
                  type: "teaching-category",
                  category: "nursery",
                  teachers: teachersByCategory["Nursery"] || [],
                  count: (teachersByCategory["Nursery"] || []).length,
                },
              },
              {
                id: "teaching-montessori",
                label: "Montessori",
                icon: <School className="h-4 w-4 text-purple-600" />,
                data: {
                  type: "teaching-category",
                  category: "montessori",
                  teachers: teachersByCategory["Montessori"] || [],
                  count: (teachersByCategory["Montessori"] || []).length,
                },
              },
              {
                id: "teaching-primary",
                label: "Primary",
                icon: <BookOpen className="h-4 w-4 text-green-600" />,
                data: {
                  type: "teaching-category",
                  category: "primary",
                  teachers: teachersByCategory["Primary"] || [],
                  count: (teachersByCategory["Primary"] || []).length,
                },
                children: undefined
              },
              {
                id: "teaching-higher-primary",
                label: "Higher Primary",
                icon: <BookMarked className="h-4 w-4 text-blue-500" />,
                data: {
                  type: "teaching-category",
                  category: "higher-primary",
                  teachers: teachersByCategory["Higher Primary"] || [],
                  count: (teachersByCategory["Higher Primary"] || []).length,
                },
                children: undefined
              },
              {
                id: "teaching-highschool",
                label: "High School",
                icon: <GraduationCap className="h-4 w-4 text-indigo-600" />,
                data: {
                  type: "teaching-category",
                  category: "highschool",
                  teachers: teachersByCategory["High School"] || [],
                  count: (teachersByCategory["High School"] || []).length,
                },
                children: undefined
              },
              {
                id: "teaching-puc",
                label: "PUC",
                icon: <User2 className="h-4 w-4 text-orange-600" />,
                data: {
                  type: "teaching-category",
                  category: "puc",
                  teachers: teachersByCategory["PUC"] || [],
                  count: (teachersByCategory["PUC"] || []).length,
                },
                children: undefined
              },
            ],
          },
          {
            id: "non-teaching",
            label: "Non Teaching Staff",
            icon: <Building2 className="h-4 w-4 text-gray-600" />,
            children: [
              {
                id: "admin-staff",
                label: "Admin Staff",
                icon: <UserCog className="h-4 w-4 text-red-600" />,
                data: {
                  type: "staff-category",
                  category: "Admin Staff",
                  staff: staffByCategory["Admin Staff"] || [],
                  count: (staffByCategory["Admin Staff"] || []).length,
                },
                children: undefined,
              },
              {
                id: "other-faculty",
                label: "Other Faculty",
                icon: <Users className="h-4 w-4 text-blue-600" />,
                data: {
                  type: "staff-category",
                  category: "Other Faculty",
                  staff: staffByCategory["Other Faculty"] || [],
                  count: (staffByCategory["Other Faculty"] || []).length,
                },
                children: undefined,
              },
              {
                id: "physical-education",
                label: "Physical Education Teachers",
                icon: <Dumbbell className="h-4 w-4 text-green-600" />,
                data: {
                  type: "staff-category",
                  category: "Physical Education Teachers",
                  staff: staffByCategory["Physical Education Teachers"] || [],
                  count: (staffByCategory["Physical Education Teachers"] || []).length,
                },
                children: undefined,
              },
              {
                id: "coaches",
                label: "Coaches",
                icon: <Dumbbell className="h-4 w-4 text-orange-600" />,
                data: {
                  type: "staff-category",
                  category: "Coaches",
                  staff: staffByCategory["Coaches"] || [],
                  count: (staffByCategory["Coaches"] || []).length,
                },
                children: undefined,
              },
              {
                id: "office-staff",
                label: "Office Staff",
                icon: <FileText className="h-4 w-4 text-cyan-600" />,
                data: {
                  type: "staff-category",
                  category: "Office Staff",
                  staff: staffByCategory["Office Staff"] || [],
                  count: (staffByCategory["Office Staff"] || []).length,
                },
                children: undefined,
              },
              {
                id: "library",
                label: "IT Library",
                icon: <Library className="h-4 w-4 text-teal-600" />,
                data: {
                  type: "staff-category",
                  category: "IT Library",
                  staff: staffByCategory["IT Library"] || [],
                  count: (staffByCategory["IT Library"] || []).length,
                },
                children: undefined,
              },
              {
                id: "helpers",
                label: "Helpers",
                icon: <Wrench className="h-4 w-4 text-yellow-600" />,
                data: {
                  type: "staff-category",
                  category: "Helpers",
                  staff: staffByCategory["Helpers"] || [],
                  count: (staffByCategory["Helpers"] || []).length,
                },
                children: undefined,
              },
              {
                id: "janitors",
                label: "Janitors",
                icon: <Trash2 className="h-4 w-4 text-gray-600" />,
                data: {
                  type: "staff-category",
                  category: "Janitors",
                  staff: staffByCategory["Janitors"] || [],
                  count: (staffByCategory["Janitors"] || []).length,
                },
                children: undefined,
              },
            ],
          },
          {
            id: "classes",
            label: "Classes",
            icon: <School className="h-4 w-4 text-indigo-600" />,
            children: [
              {
                id: "classes-nursery",
                label: "Nursery",
                icon: <Baby className="h-4 w-4 text-pink-600" />,
                children: createGradeNodes(["pre-KG", "LKG", "UKG"], "classes-nursery"),
              },
              {
                id: "classes-montessori",
                label: "Montessori",
                icon: <School className="h-4 w-4 text-purple-600" />,
                children: createGradeNodes(["mont1", "mont2"], "classes-montessori"),
              },
              {
                id: "classes-primary",
                label: "Primary",
                icon: <BookOpen className="h-4 w-4 text-green-600" />,
                children: createGradeNodes(["1", "2", "3", "4"], "classes-primary"),
              },
              {
                id: "classes-higher-primary",
                label: "Higher Primary",
                icon: <BookMarked className="h-4 w-4 text-blue-500" />,
                children: createGradeNodes(["5", "6", "7"], "classes-higher-primary"),
              },
              {
                id: "classes-highschool",
                label: "High School",
                icon: <GraduationCap className="h-4 w-4 text-indigo-600" />,
                children: createGradeNodes(["8", "9", "10"], "classes-highschool"),
              },
              {
                id: "classes-puc",
                label: "PUC",
                icon: <User2 className="h-4 w-4 text-orange-600" />,
                children: createGradeNodes(["11", "12"], "classes-puc"),
              },
            ],
          },
        ],
      },
    ]

    return hierarchy
  }, [processedData, teachers])

  const handleNodeClick = (node: TreeNode) => {
    setSelectedNode(node)
  }

  const getNodeData = (nodeId: string) => {
    const findNode = (nodes: TreeNode[]): TreeNode | null => {
      for (const node of nodes) {
        if (node.id === nodeId) return node
        if (node.children) {
          const found = findNode(node.children)
          if (found) return found
        }
      }
      return null
    }
    return findNode(hierarchyData)
  }

  return {
    hierarchyData,
    selectedNode,
    isLoading,
    handleNodeClick,
    getNodeData,
    data: { students, teachers, courses },
  }
}
