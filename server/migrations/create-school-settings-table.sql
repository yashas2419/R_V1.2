-- Create school_settings table
CREATE TABLE IF NOT EXISTS school_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Insert default school time slots
INSERT INTO school_settings (setting_key, setting_value, description) VALUES
('school_time_slots', '["9:00-9:55", "9:55-10:50", "10:50-11:10(Break)", "11:10-12:05", "12:05-1:00", "1:00-1:40(Lunch)", "1:40-2:30", "2:30-3:20", "3:20-4:10"]', 'Default school time slots for the timetable')
ON CONFLICT (setting_key) DO NOTHING;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_school_settings_key ON school_settings(setting_key);
CREATE INDEX IF NOT EXISTS idx_school_settings_active ON school_settings(is_active);
