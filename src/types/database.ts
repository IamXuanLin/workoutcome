export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          full_name: string
          role: 'coach' | 'student'
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name: string
          role: 'coach' | 'student'
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: 'coach' | 'student'
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      coaches: {
        Row: {
          id: string
          expertise: string[]
          price_min: number
          price_max: number
          bio: string
          years_experience: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          expertise?: string[]
          price_min?: number
          price_max?: number
          bio?: string
          years_experience?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          expertise?: string[]
          price_min?: number
          price_max?: number
          bio?: string
          years_experience?: number
          created_at?: string
          updated_at?: string
        }
      }
      availability: {
        Row: {
          id: string
          coach_id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_available: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          coach_id: string
          day_of_week: number
          start_time: string
          end_time: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          coach_id?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      bookings: {
        Row: {
          id: string
          student_id: string
          coach_id: string
          availability_id: string | null
          booking_date: string
          start_time: string
          end_time: string
          status: 'pending' | 'confirmed' | 'rejected' | 'cancelled'
          message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          coach_id: string
          availability_id?: string | null
          booking_date: string
          start_time: string
          end_time: string
          status?: 'pending' | 'confirmed' | 'rejected' | 'cancelled'
          message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          coach_id?: string
          availability_id?: string | null
          booking_date?: string
          start_time?: string
          end_time?: string
          status?: 'pending' | 'confirmed' | 'rejected' | 'cancelled'
          message?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Coach = Database['public']['Tables']['coaches']['Row'];
export type Availability = Database['public']['Tables']['availability']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];

export interface CoachWithProfile extends Coach {
  profiles: Profile;
  availability: Availability[];
}
