"use client"

import type React from "react"
import { useState } from "react"
import { ChevronRight, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export interface TreeNode {
  id: string
  label: string
  icon?: React.ReactNode
  children?: TreeNode[]
  data?: any
  onClick?: () => void
  className?: string
}

interface TreeViewProps {
  data: TreeNode[]
  className?: string
  onNodeClick?: (node: TreeNode) => void
  onTeacherClick?: (teacher: any) => void
  onClassClick?: (classData: any) => void
  onStaffClick?: (staff: any) => void
}

export function TreeView({ data, className, onNodeClick, onTeacherClick, onClassClick, onStaffClick }: TreeViewProps) {
  return (
    <div className={cn("space-y-1", className)}>
      {data.map((node) => (
        <TreeNodeComponent key={node.id} node={node} onNodeClick={onNodeClick} onTeacherClick={onTeacherClick} onClassClick={onClassClick} onStaffClick={onStaffClick} />
      ))}
    </div>
  )
}

interface TreeNodeComponentProps {
  node: TreeNode
  onNodeClick?: (node: TreeNode) => void
  onTeacherClick?: (teacher: any) => void
  onClassClick?: (classData: any) => void
  onStaffClick?: (staff: any) => void
  level?: number
}

function TreeNodeComponent({ node, onNodeClick, onTeacherClick, onClassClick, onStaffClick, level = 0 }: TreeNodeComponentProps) {
  const [isExpanded, setIsExpanded] = useState(level < 1) // Auto-expand first level
  const hasChildren = (node.children && node.children.length > 0) || (node.data?.teachers && node.data.teachers.length > 0) || (node.data?.staff && node.data.staff.length > 0)

  const handleClick = () => {
    // If this is a grade node (has students data), call onClassClick instead of expanding
    if (node.data?.type === 'grade') {
      if (onClassClick) {
        onClassClick(node)
        return
      }
    }

    if (hasChildren) {
      setIsExpanded(!isExpanded)
    }
    if (node.onClick) {
      node.onClick()
    }
    if (onNodeClick) {
      onNodeClick(node)
    }
  }

  return (
    <div className="animate-fade-in">
      <div
        className={cn(
          "flex items-center space-x-3 py-2 px-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:shadow-md group border border-transparent hover:border-blue-200",
          level > 0 && "ml-4",
          hasChildren && "font-semibold text-gray-800",
          !hasChildren && "text-gray-600",
          node.className,
        )}
        style={{ paddingLeft: `${level * 20 + 16}px` }}
        onClick={handleClick}
      >
        {hasChildren && (
          <div className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110">
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-blue-600" />
            ) : (
              <ChevronRight className="h-4 w-4 text-blue-600" />
            )}
          </div>
        )}
        {!hasChildren && <div className="w-4" />}

        {node.icon && (
          <div className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110">
            {node.icon}
          </div>
        )}

        <span className="text-sm font-medium truncate group-hover:text-blue-700 transition-colors duration-200">
          {node.label}
        </span>
      </div>

      {hasChildren && isExpanded && (
        <div className="overflow-hidden transition-all duration-300 ease-in-out">
          {node.children && node.children.length > 0 && (
            <div className="animate-slide-down">
              {node.children.map((child) => (
                <TreeNodeComponent key={child.id} node={child} onNodeClick={onNodeClick} onTeacherClick={onTeacherClick} onClassClick={onClassClick} onStaffClick={onStaffClick} level={level + 1} />
              ))}
            </div>
          )}

          {/* Show teachers for teaching categories */}
          {node.data?.teachers?.length > 0 && (
            <div style={{ paddingLeft: `${(level + 1) * 20 + 16}px` }} className="space-y-1 mt-2 animate-slide-down">
              {node.data.teachers.map((teacher: any) => {
                const teacherDetails = [];
                if (teacher.teachers.classTeacherOf) {
                  teacherDetails.push(`Class: ${teacher.teachers.classTeacherOf}`);
                }
                if (teacher.teachers.subjectTeacherOf) {
                  teacherDetails.push(`Subject: ${teacher.teachers.subjectTeacherOf}`);
                }
                const detailsString = teacherDetails.length > 0 ? ` - ${teacherDetails.join(', ')}` : '';

                return (
                  <div
                    key={teacher.teachers.id}
                    className="flex items-center space-x-2 py-2 px-3 text-sm cursor-pointer hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 rounded-lg transition-all duration-200 hover:shadow-md border border-transparent hover:border-green-200 group"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (onTeacherClick) {
                        onTeacherClick(teacher)
                      }
                    }}
                  >
                    <div className="w-4" />
                    <span className="text-gray-600 truncate group-hover:text-green-700 transition-colors duration-200 font-medium">
                      👤 {teacher.users.firstName} {teacher.users.lastName} (ID: {teacher.teachers.teacherId}){detailsString}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Show staff for non-teaching categories */}
          {node.data?.staff?.length > 0 && isExpanded && (
            <div style={{ paddingLeft: `${(level + 1) * 20 + 16}px` }} className="space-y-1 mt-2 animate-slide-down">
              {node.data.staff.map((staffMember: any) => {
                const staffDetails = [];
                if (staffMember.designation) {
                  staffDetails.push(`Designation: ${staffMember.designation}`);
                }
                if (staffMember.experience) {
                  staffDetails.push(`Experience: ${staffMember.experience} years`);
                }
                const detailsString = staffDetails.length > 0 ? ` - ${staffDetails.join(', ')}` : '';

                return (
                  <div
                    key={staffMember.id}
                    className="flex items-center space-x-2 py-2 px-3 text-sm cursor-pointer hover:bg-gradient-to-r hover:from-purple-50 hover:to-violet-50 rounded-lg transition-all duration-200 hover:shadow-md border border-transparent hover:border-purple-200 group"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (onStaffClick) {
                        onStaffClick(staffMember)
                      }
                    }}
                  >
                    <div className="w-4" />
                    <span className="text-gray-600 truncate group-hover:text-purple-700 transition-colors duration-200 font-medium">
                      👤 {staffMember.users.firstName} {staffMember.users.lastName} (ID: {staffMember.staffId}){detailsString}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
