-- Update timetables table to make time_slot flexible and teacher_id optional
ALTER TABLE timetables
ALTER COLUMN time_slot TYPE VARCHAR(50),
ALTER COLUMN teacher_id DROP NOT NULL,
DROP CONSTRAINT IF EXISTS timetables_time_slot_check,
DROP CONSTRAINT IF EXISTS timetables_teacher_id_check;

-- Update the unique constraint to handle the new schema
ALTER TABLE timetables
DROP CONSTRAINT IF EXISTS timetables_category_grade_section_day_time_slot_academic_year_key,
ADD CONSTRAINT timetables_category_grade_section_day_time_slot_academic_year_key
UNIQUE(category, grade, section, day, time_slot, academic_year);
