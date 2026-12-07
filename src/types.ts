export interface CollegeInfo {
  id: number;
  name: string;
  tagline: string;
  about: string;
  history: string;
  vision: string;
  mission: string;
  objectives: string;
  accreditations: string;
  address: string;
  phone: string;
  email: string;
  website: string;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  intro: string;
  duration: string;
  overview: string;
  subjects: string; // JSON string array or parsed
  hod_name: string;
  hod_qualification: string;
  hod_email: string;
  hod_image: string;
  achievements: string;
  labs: string;
  image: string;
}

export interface Faculty {
  id: number;
  name: string;
  designation: string;
  qualification: string;
  department_code: string;
  experience: string;
  specialization: string;
  email: string;
  image: string;
}

export interface StudentInfo {
  id: number;
  category: 'calendar' | 'timetable' | 'exam_schedule' | 'results' | 'notifications' | 'regulations';
  title: string;
  description: string;
  date: string;
  file_url: string;
}

export interface PlacementInfo {
  id: number;
  year: string;
  highest_package: string;
  average_package: string;
  total_placed: string;
  companies: string; // JSON string array
  overview: string;
  training_programs: string; // JSON string array
}

export interface Facility {
  id: number;
  name: string;
  description: string;
  image: string;
  features: string; // JSON string array
}

export interface EventItem {
  id: number;
  title: string;
  category: 'technical' | 'workshop' | 'hackathon' | 'cultural' | 'sports' | 'seminar';
  date: string;
  time: string;
  venue: string;
  description: string;
  image: string;
  speaker: string;
  registration_link: string;
}

export interface Announcement {
  id: number;
  title: string;
  category: 'exam' | 'holiday' | 'event' | 'placement' | 'general';
  date: string;
  content: string;
  is_urgent: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: 'campus' | 'classroom' | 'laboratory' | 'library' | 'cultural' | 'sports';
  image_url: string;
  description: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at: string;
  status: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface EventRegistration {
  id: number;
  registration_id: string;
  student_name: string;
  roll_number: string;
  email: string;
  mobile: string;
  college_name: string;
  department: string;
  year: string;
  event_id: number;
  event_name: string;
  event_date: string;
  registration_date: string;
  status: string;
}
