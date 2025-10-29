import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Clock, Settings } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface SchoolTimingsManagerProps {
  children?: React.ReactNode;
}

export default function SchoolTimingsManager({ children }: SchoolTimingsManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [hasChanges, setHasChanges] = useState(false);
  const [showClearWarning, setShowClearWarning] = useState(false);

  const queryClient = useQueryClient();

  // Fetch current default time slots
  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ["school-settings", "school_time_slots"],
    queryFn: async () => {
      const response = await fetch("/alt-api/school-settings/time-slots/default");
      if (!response.ok) throw new Error("Failed to fetch time slots");
      return response.json();
    }
  });

  // Update time slots mutation
  const updateMutation = useMutation({
    mutationFn: async (slots: string[]) => {
      const response = await fetch("/alt-api/school-settings/school_time_slots", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settingValue: JSON.stringify(slots),
          description: "Default school time slots for the timetable"
        })
      });
      if (!response.ok) throw new Error("Failed to update time slots");
      return response.json();
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["school-settings"] });
      queryClient.invalidateQueries({ queryKey: ["timetables"] });
      toast.success("School time slots updated successfully!");
      setIsOpen(false);
    },
    onError: (error) => {
      toast.error("Failed to update time slots: " + error.message);
    }
  });

  // Clear all timetables mutation
  const clearTimetablesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/alt-api/timetables/clear-all", {
        method: "DELETE"
      });
      if (!response.ok) throw new Error("Failed to clear timetables");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["timetables"] });
      toast.success("All timetables cleared successfully!");
    },
    onError: (error) => {
      toast.error("Failed to clear timetables: " + error.message);
    }
  });

  useEffect(() => {
    if (currentSettings?.timeSlots) {
      setTimeSlots(currentSettings.timeSlots);
      setHasChanges(false);
    }
  }, [currentSettings]);

  const addTimeSlot = () => {
    if (newTimeSlot.trim() && !timeSlots.includes(newTimeSlot.trim())) {
      setTimeSlots([...timeSlots, newTimeSlot.trim()]);
      setNewTimeSlot("");
      setHasChanges(true);
    }
  };

  const addBreakSlot = (breakType: string) => {
    const breakName = `${breakType} Break`;
    if (!timeSlots.includes(breakName)) {
      setTimeSlots([...timeSlots, breakName]);
      setHasChanges(true);
    }
  };

  const addLunchSlot = () => {
    const lunchName = "Lunch Break";
    if (!timeSlots.includes(lunchName)) {
      setTimeSlots([...timeSlots, lunchName]);
      setHasChanges(true);
    }
  };

  const removeTimeSlot = (index: number) => {
    setTimeSlots(timeSlots.filter((_, i) => i !== index));
    setHasChanges(true);
  };

  const handleSave = () => {
    if (timeSlots.length === 0) {
      toast.error("Please add at least one time slot");
      return;
    }
    updateMutation.mutate(timeSlots);
    setHasChanges(false);
  };

  const resetToDefaults = () => {
    const defaultSlots = [
      "9:00-9:55",
      "9:55-10:50",
      "10:50-11:10(Break)",
      "11:10-12:05",
      "12:05-1:00",
      "1:00-1:40(Lunch)",
      "1:40-2:30",
      "2:30-3:20",
      "3:20-4:10"
    ];
    setTimeSlots(defaultSlots);
    setHasChanges(true);
  };

  const handleClearTimetables = () => {
    clearTimetablesMutation.mutate();
    setShowClearWarning(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Set School Timings
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>School Timings Management</span>
          </DialogTitle>
          <DialogDescription>
            Set the default time slots for your school timetable. These timings will be used across all class timetables.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Time Slots */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Current Time Slots</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-4">Loading...</div>
              ) : (
                <div className="space-y-2 max-h-[200px] overflow-y-auto">
                  {timeSlots.map((slot, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="font-medium">{slot}</span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeTimeSlot(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {timeSlots.length === 0 && (
                    <div className="text-center py-4 text-gray-500">
                      No time slots configured
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Add Options */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Add</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addBreakSlot("Short")}
                  className="text-xs"
                >
                  + Short Break
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addBreakSlot("Long")}
                  className="text-xs"
                >
                  + Long Break
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addLunchSlot}
                  className="text-xs"
                >
                  + Lunch Break
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addBreakSlot("Recess")}
                  className="text-xs"
                >
                  + Recess
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Add New Time Slot */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Add Custom Time Slot</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <div className="flex-1">
                  <Label htmlFor="newTimeSlot">Time Slot (e.g., 08:00-09:00)</Label>
                  <Input
                    id="newTimeSlot"
                    value={newTimeSlot}
                    onChange={(e) => setNewTimeSlot(e.target.value)}
                    placeholder="Enter time slot (HH:MM-HH:MM)"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addTimeSlot();
                      }
                    }}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={addTimeSlot} disabled={!newTimeSlot.trim()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={resetToDefaults}>
              Reset to Defaults
            </Button>
            <div className="space-x-2">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>

          {/* Warning about timetable changes */}
          {hasChanges && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <Clock className="w-5 h-5 text-yellow-400" />
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Time Slots Changed
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>
                      You've made changes to the time slots. This may affect existing class schedules.
                      Consider clearing all timetables if the time slots no longer match.
                    </p>
                    <div className="mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowClearWarning(true)}
                        className="text-yellow-800 border-yellow-300 hover:bg-yellow-50"
                      >
                        Clear All Timetables
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Clear timetables confirmation */}
          <Dialog open={showClearWarning} onOpenChange={setShowClearWarning}>
            <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                <DialogTitle>Clear All Timetables?</DialogTitle>
                <DialogDescription>
                  This will permanently delete all existing class schedules. This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowClearWarning(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleClearTimetables}
                  disabled={clearTimetablesMutation.isPending}
                >
                  {clearTimetablesMutation.isPending ? "Clearing..." : "Clear All Timetables"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </DialogContent>
    </Dialog>
  );
}
