-- Create timetables table
CREATE TABLE IF NOT EXISTS timetables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category category_enum NOT NULL,
  grade grade_enum NOT NULL,
  section section_enum NOT NULL,
  day day_enum NOT NULL,
  time_slot time_slot_enum NOT NULL,
  subject VARCHAR(255) NOT NULL,
  teacher_id UUID NOT NULL REFERENCES teachers(id),
  room VARCHAR(50),
  academic_year VARCHAR(10) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  UNIQUE(category, grade, section, day, time_slot, academic_year)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_timetables_class ON timetables(category, grade, section);
CREATE INDEX IF NOT EXISTS idx_timetables_teacher ON timetables(teacher_id);
CREATE INDEX IF NOT EXISTS idx_timetables_active ON timetables(is_active);
