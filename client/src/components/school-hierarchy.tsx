import { TreeView, type TreeNode } from "@/components/ui/tree-view"
import { useSchoolHierarchy } from "@/hooks/use-school-hierarchy"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Building2 } from "lucide-react"

interface SchoolHierarchyProps {
  onNodeClick?: (node: TreeNode) => void
  onTeacherClick?: (teacher: any) => void
  onClassClick?: (classData: any) => void
  onStaffClick?: (staff: any) => void
  className?: string
}

export function SchoolHierarchy({ onNodeClick, onTeacherClick, onClassClick, onStaffClick, className }: SchoolHierarchyProps) {
  const { hierarchyData, selectedNode, isLoading, handleNodeClick } = useSchoolHierarchy()

  const handleNodeClickWithCallback = (node: TreeNode) => {
    handleNodeClick(node)
    if (onNodeClick) {
      onNodeClick(node)
    }
  }

  return (
    <div className={className}>
      <Card className="border-0 shadow-xl bg-gradient-to-br from-white via-gray-50 to-blue-50">
        <CardHeader className="pb-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
          <CardTitle className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Building2 className="h-6 w-6" />
            </div>
            <span className="text-xl font-bold">School Hierarchy</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 py-3 px-4 bg-gray-100 rounded-lg animate-pulse">
                <div className="w-5 h-5 bg-gray-300 rounded-full" />
                <div className="h-4 bg-gray-300 rounded w-32" />
              </div>
              <div className="ml-6 space-y-3">
                <div className="flex items-center space-x-3 py-2 px-4 bg-gray-100 rounded-lg animate-pulse">
                  <div className="w-5 h-5 bg-gray-300 rounded-full" />
                  <div className="h-3 bg-gray-300 rounded w-24" />
                </div>
                <div className="flex items-center space-x-3 py-2 px-4 bg-gray-100 rounded-lg animate-pulse">
                  <div className="w-5 h-5 bg-gray-300 rounded-full" />
                  <div className="h-3 bg-gray-300 rounded w-20" />
                </div>
              </div>
            </div>
          ) : (
            <TreeView
              data={hierarchyData}
              onNodeClick={handleNodeClickWithCallback}
              onTeacherClick={onTeacherClick}
              onClassClick={onClassClick}
              onStaffClick={onStaffClick}
              className="overflow-y-auto max-h-96"
            />
          )}

          {selectedNode && (
            <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 shadow-md">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-blue-100 rounded-full">
                  {selectedNode.icon}
                </div>
                <span className="font-semibold text-gray-800 text-lg">{selectedNode.label}</span>
              </div>
              {selectedNode.data && (
                <div className="flex flex-wrap gap-2">
                  {selectedNode.data.type === "grade" && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                      {selectedNode.data.students?.length || 0} Students
                    </Badge>
                  )}
                  {selectedNode.data.type === "specialization" && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">
                      {selectedNode.data.teachers?.length || 0} Teachers
                    </Badge>
                  )}
                  {selectedNode.data.type === "staff" && (
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800 hover:bg-purple-200">
                      {selectedNode.data.staff?.length || 0} Staff Members
                    </Badge>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
