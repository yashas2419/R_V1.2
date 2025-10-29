-- Migration to add 'staff' role to the role enum
-- This migration adds the 'staff' role to the existing role enum

-- Add 'staff' to the role enum
ALTER TYPE role ADD VALUE 'staff';

-- Update any existing non-teaching staff users to have 'staff' role instead of 'admin'
-- (This is optional - only run if you have existing non-teaching staff with 'admin' role)
UPDATE users 
SET role = 'staff' 
WHERE id IN (
  SELECT u.id 
  FROM users u 
  INNER JOIN non_teaching_staff nts ON u.id = nts.user_id 
  WHERE u.role = 'admin'
);
