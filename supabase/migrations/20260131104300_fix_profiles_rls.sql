-- Modify RLS policy for profiles to allow users to view coach profiles
-- Previously users could only view their own profile, which prevented the student dashboard from displaying coach names.

DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;

CREATE POLICY "Users can view coaches and own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id      -- Users can always see their own profile
    OR
    role = 'coach'       -- Authenticated users can see profiles of coaches
  );
