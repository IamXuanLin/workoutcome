/*
  # WorkOutcome (肌本盤) Booking System Schema

  ## Overview
  This migration creates the database schema for a fitness coach and student matching/booking system.

  ## New Tables
  
  ### 1. `profiles`
  - `id` (uuid, primary key) - References auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `role` (text) - Either 'coach' or 'student'
  - `avatar_url` (text, optional) - Profile picture URL
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `coaches`
  - `id` (uuid, primary key) - References profiles
  - `expertise` (text array) - Areas of expertise (e.g., 重訓, 有氧, 瑜伽)
  - `price_min` (integer) - Minimum price per session
  - `price_max` (integer) - Maximum price per session
  - `bio` (text) - Coach biography/description
  - `years_experience` (integer) - Years of coaching experience
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. `availability`
  - `id` (uuid, primary key)
  - `coach_id` (uuid) - References coaches
  - `day_of_week` (integer) - 0=Sunday, 1=Monday, etc.
  - `start_time` (time) - Session start time
  - `end_time` (time) - Session end time
  - `is_available` (boolean) - Whether this slot is currently available
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 4. `bookings`
  - `id` (uuid, primary key)
  - `student_id` (uuid) - References profiles (student)
  - `coach_id` (uuid) - References coaches
  - `availability_id` (uuid, optional) - References availability slot
  - `booking_date` (date) - Requested booking date
  - `start_time` (time) - Requested start time
  - `end_time` (time) - Requested end time
  - `status` (text) - 'pending', 'confirmed', 'rejected', 'cancelled'
  - `message` (text, optional) - Student message to coach
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Users can read their own profile
  - Users can update their own profile
  - Students can view all coach profiles
  - Coaches can manage their own availability
  - Students can create bookings
  - Coaches can view and update bookings for themselves
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('coach', 'student')),
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create coaches table
CREATE TABLE IF NOT EXISTS coaches (
  id uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  expertise text[] DEFAULT '{}',
  price_min integer DEFAULT 0,
  price_max integer DEFAULT 0,
  bio text DEFAULT '',
  years_experience integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create availability table
CREATE TABLE IF NOT EXISTS availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id uuid NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_available boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  coach_id uuid NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  availability_id uuid REFERENCES availability(id) ON DELETE SET NULL,
  booking_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'cancelled')),
  message text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Coaches policies
CREATE POLICY "Anyone can view coach profiles"
  ON coaches FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Coaches can update their own profile"
  ON coaches FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Coaches can insert their own profile"
  ON coaches FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Availability policies
CREATE POLICY "Anyone can view coach availability"
  ON availability FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Coaches can manage their own availability"
  ON availability FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  );

CREATE POLICY "Coaches can update their own availability"
  ON availability FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  );

CREATE POLICY "Coaches can delete their own availability"
  ON availability FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  );

-- Bookings policies
CREATE POLICY "Students can view their own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (auth.uid() = student_id);

CREATE POLICY "Coaches can view bookings for themselves"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  );

CREATE POLICY "Students can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = student_id)
  WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Coaches can update bookings for themselves"
  ON bookings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM coaches
      WHERE coaches.id = coach_id
      AND coaches.id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_coaches_id ON coaches(id);
CREATE INDEX IF NOT EXISTS idx_availability_coach_id ON availability(coach_id);
CREATE INDEX IF NOT EXISTS idx_bookings_student_id ON bookings(student_id);
CREATE INDEX IF NOT EXISTS idx_bookings_coach_id ON bookings(coach_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_coaches_updated_at
  BEFORE UPDATE ON coaches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_availability_updated_at
  BEFORE UPDATE ON availability
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();