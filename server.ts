import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, 'smart_campus.db');
const db = new Database(dbPath);

// Initialize Database Tables & Seed Data
db.exec(`
  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    name TEXT,
    email TEXT
  );

  CREATE TABLE IF NOT EXISTS college (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    tagline TEXT,
    about TEXT,
    history TEXT,
    vision TEXT,
    mission TEXT,
    objectives TEXT,
    accreditations TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT
  );

  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE,
    name TEXT,
    intro TEXT,
    duration TEXT,
    overview TEXT,
    subjects TEXT,
    hod_name TEXT,
    hod_qualification TEXT,
    hod_email TEXT,
    hod_image TEXT,
    achievements TEXT,
    labs TEXT,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS faculty (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    designation TEXT,
    qualification TEXT,
    department_code TEXT,
    experience TEXT,
    specialization TEXT,
    email TEXT,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS students_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT, -- 'calendar', 'timetable', 'exam_schedule', 'results', 'notifications', 'regulations'
    title TEXT,
    description TEXT,
    date TEXT,
    file_url TEXT
  );

  CREATE TABLE IF NOT EXISTS placements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year TEXT,
    highest_package TEXT,
    average_package TEXT,
    total_placed TEXT,
    companies TEXT, -- JSON string array
    overview TEXT,
    training_programs TEXT -- JSON string array
  );

  CREATE TABLE IF NOT EXISTS facilities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    description TEXT,
    image TEXT,
    features TEXT -- JSON string array
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT, -- 'technical', 'workshop', 'hackathon', 'cultural', 'sports', 'seminar'
    date TEXT,
    time TEXT,
    venue TEXT,
    description TEXT,
    image TEXT,
    speaker TEXT,
    registration_link TEXT
  );

  CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT, -- 'exam', 'holiday', 'event', 'placement', 'general'
    date TEXT,
    content TEXT,
    is_urgent INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT, -- 'campus', 'classroom', 'laboratory', 'library', 'cultural', 'sports'
    image_url TEXT,
    description TEXT
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    subject TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'Unread'
  );

  CREATE TABLE IF NOT EXISTS event_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    registration_id TEXT UNIQUE,
    student_name TEXT,
    roll_number TEXT,
    email TEXT,
    mobile TEXT,
    college_name TEXT,
    department TEXT,
    year TEXT,
    event_id INTEGER,
    event_name TEXT,
    event_date TEXT,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'Confirmed'
  );
`);

// Seed initial data if empty
const adminCount = (db.prepare('SELECT COUNT(*) as count FROM admin').get() as { count: number }).count;
if (adminCount === 0) {
  db.prepare('INSERT INTO admin (username, password, name, email) VALUES (?, ?, ?, ?)').run(
    'admin', 'admin123', 'Dr. Robert Sterling', 'admin@smartcampus.edu'
  );
}

const collegeCount = (db.prepare('SELECT COUNT(*) as count FROM college').get() as { count: number }).count;
if (collegeCount === 0) {
  db.prepare(`
    INSERT INTO college (name, tagline, about, history, vision, mission, objectives, accreditations, address, phone, email, website)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'St. Xavier Institute of Technology & Engineering (Smart Campus)',
    'Empowering Minds, Engineering the Future',
    'St. Xavier Institute of Technology & Engineering is a premier autonomous B.Tech institution dedicated to academic excellence, cutting-edge research, and holistic student development. Spread across a lush 75-acre smart green campus, we offer top-tier engineering programs with state-of-the-art laboratories and world-class faculty.',
    'Established in 2005 under the aegis of the Xavier Educational Trust, the institution has grown from an intake of 300 students to over 4,500 aspiring engineers. Recognized for pioneering industry-academia partnerships, incubation cells, and innovation incubators.',
    'To be a globally renowned center for higher technical education and research, fostering innovation, ethical leadership, and sustainable technological solutions for society.',
    '1. Provide rigorous academic programs aligned with global industry standards.\n2. Cultivate a vibrant research ecosystem fostering interdisciplinary innovation.\n3. Instil strong professional ethics, leadership qualities, and social responsibility.',
    '• Achieve 100% placement excellence with top tier global tech corporations.\n• Expand startup incubation and patent filings by 50% annually.\n• Promote green campus initiatives and renewable energy adoption.',
    'NAAC A++ Grade Accredited, NBA Tier-1 Certified B.Tech Programs, Autonomous Status by UGC, AICTE Approved.',
    'Smart Campus Boulevard, Knowledge Park III, Tech City, Hyderabad - 500032',
    '+91 (040) 2345-6789 / 90',
    'info@smartcampus.edu.in',
    'https://www.smartcampus.edu.in'
  );
}

const deptCount = (db.prepare('SELECT COUNT(*) as count FROM departments').get() as { count: number }).count;
if (deptCount === 0) {
  const departmentsData = [
    {
      code: 'CSE',
      name: 'Computer Science and Engineering',
      intro: 'Pioneering software engineering, cloud architecture, artificial intelligence, and cybersecurity.',
      duration: '4 Years (8 Semesters)',
      overview: 'The Department of Computer Science and Engineering offers a comprehensive curriculum combining rigorous theoretical foundations with hands-on software development, distributed systems, and algorithmic problem solving.',
      subjects: JSON.stringify(['Data Structures & Algorithms', 'Object Oriented Programming', 'Database Management Systems', 'Operating Systems', 'Computer Networks', 'Software Engineering', 'Cloud Computing', 'Cyber Security']),
      hod_name: 'Dr. Anand Kumar',
      hod_qualification: 'Ph.D. in Distributed Systems, IIT Delhi',
      hod_email: 'hod.cse@smartcampus.edu.in',
      hod_image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
      achievements: 'Over 240 research publications in IEEE/ACM, 12 granted patents, and 100% placement record in tier-1 product companies.',
      labs: 'Advanced Cloud Computing Lab, High-Performance AI Cluster Lab, Network Security Lab, Open Source Innovation Hub.',
      image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800'
    },
    {
      code: 'AIML',
      name: 'Artificial Intelligence and Machine Learning',
      intro: 'Shaping the future through Deep Learning, Neural Networks, Computer Vision, and Natural Language Processing.',
      duration: '4 Years (8 Semesters)',
      overview: 'Dedicated to advanced intelligent systems, machine learning algorithms, generative AI, and cognitive computing models with robust GPU compute clusters.',
      subjects: JSON.stringify(['Python & R Programming', 'Machine Learning Foundations', 'Deep Learning & Neural Networks', 'Natural Language Processing', 'Computer Vision & Image Processing', 'Reinforcement Learning', 'Generative AI Models', 'Big Data Analytics']),
      hod_name: 'Dr. Priya Sharma',
      hod_qualification: 'Ph.D. in AI & Robotics, IISc Bangalore',
      hod_email: 'hod.aiml@smartcampus.edu.in',
      hod_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
      achievements: 'Ranked among top 5 academic AI research centers in the region, winner of National Hackathon 2025.',
      labs: 'NVIDIA DGX AI Lab, Robotics & Autonomous Systems Lab, Computer Vision Studio.',
      image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=800'
    },
    {
      code: 'ECE',
      name: 'Electronics and Communication Engineering',
      intro: 'Bridging hardware and software through VLSI, Embedded Systems, IoT, and 5G/6G Wireless Communications.',
      duration: '4 Years (8 Semesters)',
      overview: 'Focuses on microelectronics, semiconductor design, signal processing, antenna theory, and smart IoT device ecosystems.',
      subjects: JSON.stringify(['Electronic Devices & Circuits', 'Digital Signal Processing', 'VLSI Design', 'Embedded Systems', 'Microcontrollers & IoT', 'Wireless Communication', 'RF & Microwave Engineering', 'Optical Communication']),
      hod_name: 'Dr. Rajesh Verma',
      hod_qualification: 'Ph.D. in VLSI Design, IIT Bombay',
      hod_email: 'hod.ece@smartcampus.edu.in',
      hod_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
      achievements: 'Established Center of Excellence in IoT with Texas Instruments, multiple grants from DST.',
      labs: 'VLSI Simulation Lab, Embedded Systems & IoT Lab, Microwave & Antenna Lab, DSP Lab.',
      image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=800'
    },
    {
      code: 'EEE',
      name: 'Electrical and Electronics Engineering',
      intro: 'Powering sustainable energy systems, smart grids, electric vehicles, and high-voltage power electronics.',
      duration: '4 Years (8 Semesters)',
      overview: 'Covers modern power generation, renewable energy integration, smart grids, electrical machines, and industrial automation.',
      subjects: JSON.stringify(['Circuit Theory & Analysis', 'Electrical Machines', 'Power Systems Engineering', 'Control Systems', 'Power Electronics', 'Smart Grid Technologies', 'Electric Vehicle Drivetrains', 'High Voltage Engineering']),
      hod_name: 'Dr. Sunita Rao',
      hod_qualification: 'Ph.D. in Power Systems, IIT Madras',
      hod_email: 'hod.eee@smartcampus.edu.in',
      hod_image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400',
      achievements: 'Fully solar-powered department building, active research grants in EV charging infrastructure.',
      labs: 'Power Electronics Lab, Electrical Machines Workshop, Smart Grid Simulation Lab, Control Systems Lab.',
      image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&q=80&w=800'
    },
    {
      code: 'MECH',
      name: 'Mechanical Engineering',
      intro: 'Designing advanced robotics, mechatronics, thermal systems, CAD/CAM, and advanced manufacturing.',
      duration: '4 Years (8 Semesters)',
      overview: 'Combines classical mechanics with modern computational design, robotics, additive manufacturing, and thermal engineering.',
      subjects: JSON.stringify(['Engineering Mechanics', 'Thermodynamics', 'Fluid Mechanics', 'Strength of Materials', 'Kinematics of Machinery', 'CAD/CAM & FEA', 'Mechatronics & Robotics', 'Advanced Manufacturing Processes']),
      hod_name: 'Dr. K. R. Nair',
      hod_qualification: 'Ph.D. in Thermal Engineering, IIT Kanpur',
      hod_email: 'hod.mech@smartcampus.edu.in',
      hod_image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
      achievements: 'Formula SAE racing team champions 2024, state-of-the-art 3D printing and rapid prototyping center.',
      labs: 'CAD/CAM Simulation Lab, Thermal Engineering Lab, Mechatronics & Robotics Lab, Metallurgy & Dynamics Lab.',
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800'
    },
    {
      code: 'CIVIL',
      name: 'Civil Engineering',
      intro: 'Building sustainable infrastructure, smart cities, structural earthquake engineering, and geoinformatics.',
      duration: '4 Years (8 Semesters)',
      overview: 'Focuses on sustainable urban planning, structural design, geotechnical engineering, environmental engineering, and smart transportation.',
      subjects: JSON.stringify(['Engineering Geology', 'Surveying & Geoinformatics', 'Strength of Materials', 'Structural Analysis', 'Geotechnical Engineering', 'Environmental Engineering', 'Transportation Engineering', 'Construction Project Management']),
      hod_name: 'Dr. Meenakshi Sundaram',
      hod_qualification: 'Ph.D. in Structural Engineering, IIT Roorkee',
      hod_email: 'hod.civil@smartcampus.edu.in',
      hod_image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      achievements: 'Consultancy projects worth over $500K for municipal smart infrastructure, green building rating certifications.',
      labs: 'Structural Testing Lab, Geotechnical Engineering Lab, Environmental Engineering Lab, Surveying & GIS Lab.',
      image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18fef7d?auto=format&fit=crop&q=80&w=800'
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO departments (code, name, intro, duration, overview, subjects, hod_name, hod_qualification, hod_email, hod_image, achievements, labs, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const d of departmentsData) {
    stmt.run(d.code, d.name, d.intro, d.duration, d.overview, d.subjects, d.hod_name, d.hod_qualification, d.hod_email, d.hod_image, d.achievements, d.labs, d.image);
  }
}

const facultyCount = (db.prepare('SELECT COUNT(*) as count FROM faculty').get() as { count: number }).count;
if (facultyCount === 0) {
  const facultyData = [
    { name: 'Dr. Anand Kumar', designation: 'Professor & HOD', qualification: 'Ph.D.', department_code: 'CSE', experience: '18 Years', specialization: 'Distributed Systems & Cloud', email: 'anand.kumar@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400' },
    { name: 'Prof. Vikram Malhotra', designation: 'Associate Professor', qualification: 'M.Tech, Ph.D.', department_code: 'CSE', experience: '12 Years', specialization: 'Cybersecurity & Cryptography', email: 'vikram.m@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400' },
    { name: 'Dr. Priya Sharma', designation: 'Professor & HOD', qualification: 'Ph.D.', department_code: 'AIML', experience: '15 Years', specialization: 'Deep Learning & NLP', email: 'priya.sharma@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400' },
    { name: 'Dr. Rajesh Verma', designation: 'Professor & HOD', qualification: 'Ph.D.', department_code: 'ECE', experience: '20 Years', specialization: 'VLSI Design & Nanoelectronics', email: 'rajesh.verma@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400' },
    { name: 'Dr. Sunita Rao', designation: 'Professor & HOD', qualification: 'Ph.D.', department_code: 'EEE', experience: '16 Years', specialization: 'Smart Grids & Electric Vehicles', email: 'sunita.rao@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400' },
    { name: 'Dr. K. R. Nair', designation: 'Professor & HOD', qualification: 'Ph.D.', department_code: 'MECH', experience: '22 Years', specialization: 'Thermal Systems & Robotics', email: 'kr.nair@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400' },
    { name: 'Dr. Meenakshi Sundaram', designation: 'Professor & HOD', qualification: 'Ph.D.', department_code: 'CIVIL', experience: '19 Years', specialization: 'Earthquake Engineering', email: 'meenakshi.s@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400' },
    { name: 'Prof. Sneha Reddy', designation: 'Assistant Professor', qualification: 'M.Tech', department_code: 'CSE', experience: '6 Years', specialization: 'Full Stack & Web Technologies', email: 'sneha.reddy@smartcampus.edu.in', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400' }
  ];

  const stmt = db.prepare(`
    INSERT INTO faculty (name, designation, qualification, department_code, experience, specialization, email, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const f of facultyData) {
    stmt.run(f.name, f.designation, f.qualification, f.department_code, f.experience, f.specialization, f.email, f.image);
  }
}

const studentInfoCount = (db.prepare('SELECT COUNT(*) as count FROM students_info').get() as { count: number }).count;
if (studentInfoCount === 0) {
  const sData = [
    { category: 'calendar', title: 'Odd Semester Academic Calendar 2026-27', description: 'Classes commence from July 15, Mid-term exams in Sept, End-sem exams in Dec.', date: 'July 2026', file_url: '#' },
    { category: 'calendar', title: 'Even Semester Academic Calendar 2026-27', description: 'Classes commence Jan 5, Tech Fest in March, Final Exams in May.', date: 'Dec 2026', file_url: '#' },
    { category: 'timetable', title: 'CSE B.Tech Year III Master Timetable', description: 'Detailed slot-wise schedule for lecture halls and lab sessions.', date: 'Current Semester', file_url: '#' },
    { category: 'timetable', title: 'AIML B.Tech Year II Master Timetable', description: 'Includes GPU cluster lab allocation and seminar hours.', date: 'Current Semester', file_url: '#' },
    { category: 'exam_schedule', title: 'Mid-Semester Examination Schedule - Autumn 2026', description: 'Timetable for all B.Tech branches 1st to 4th year.', date: 'Aug 2026', file_url: '#' },
    { category: 'results', title: 'Even Semester Grade Card Publication', description: 'Results for 2nd, 4th and 6th semester examinations are now live.', date: 'June 2026', file_url: '#' },
    { category: 'notifications', title: 'Mandatory Industrial Internship Registration', description: 'All 3rd-year students must register for summer internship slots by April 30.', date: 'April 2026', file_url: '#' },
    { category: 'regulations', title: 'B.Tech Autonomous Academic Regulations (R-24)', description: 'Comprehensive credit system, grading norms, attendance requirements (75% mandatory).', date: 'Revised 2024', file_url: '#' }
  ];

  const stmt = db.prepare(`
    INSERT INTO students_info (category, title, description, date, file_url)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const s of sData) {
    stmt.run(s.category, s.title, s.description, s.date, s.file_url);
  }
}

const placementCount = (db.prepare('SELECT COUNT(*) as count FROM placements').get() as { count: number }).count;
if (placementCount === 0) {
  db.prepare(`
    INSERT INTO placements (year, highest_package, average_package, total_placed, companies, overview, training_programs)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    '2025-26',
    '₹ 54.5 LPA',
    '₹ 9.8 LPA',
    '94.2%',
    JSON.stringify(['Google', 'Microsoft', 'Amazon', 'Apple', 'TCS', 'Infosys', 'Wipro', 'Accenture', 'Deloitte', 'Adobe', 'Cisco', 'Intel', 'NVIDIA', 'Goldman Sachs']),
    'Smart Campus has an exemplary placement record with over 180+ global multinational corporations visiting campus annually. Dedicated career counseling, rigorous aptitude training, coding bootcamps, and mock interviews prepare students for top industry roles.',
    JSON.stringify(['Full Stack Developer Bootcamp', 'Advanced Data Structures & Algorithms', 'Cloud & DevOps Certification Training', 'Mock Interview & Communication Masterclass', 'AI/ML Industry Practicum'])
  );
}

const facilityCount = (db.prepare('SELECT COUNT(*) as count FROM facilities').get() as { count: number }).count;
if (facilityCount === 0) {
  const fData = [
    { name: 'Central Library', description: 'Air-conditioned 4-story knowledge hub with 85,000+ volumes, 450+ international journals, e-resource terminals (IEEE, Springer, Elsevier), and silent reading zones.', image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800', features: JSON.stringify(['Digital E-Library Access', 'RFID Book Checkout', '24/7 Reading Halls', 'Discussion Pods']) },
    { name: 'Advanced Computer Labs', description: 'Over 1,200 high-performance workstations equipped with Intel Core i9 processors, NVIDIA GPUs, fiber-optic gigabit internet, and dual OS environments.', image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=800', features: JSON.stringify(['1 Gbps Leased Line', 'High-end Workstations', 'GPU Compute Clusters', 'Cloud Access']) },
    { name: 'Hostel & Accommodation', description: 'Separate on-campus residential facilities for boys and girls with high-speed Wi-Fi, 24/7 security, gym, recreational rooms, and hygienic mess dining.', image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=800', features: JSON.stringify(['AC & Non-AC Rooms', '24/7 Wi-Fi & Power Backup', 'Indoor Games & Gym', 'Nutritious Mess Dining']) },
    { name: 'Sports & Gymnasium', description: 'Expansive sports complex featuring cricket stadium, football ground, synthetic basketball courts, tennis courts, and a fully equipped modern indoor gym.', image: 'https://images.unsplash.com/photo-1576610616656-d344db6f28b7?auto=format&fit=crop&q=80&w=800', features: JSON.stringify(['Olympic Size Turf', 'Indoor Badminton Courts', 'Modern Fitness Center', 'Inter-College Tournaments']) },
    { name: 'Auditorium & Seminar Halls', description: 'State-of-the-art 1,500-seater air-conditioned auditorium with advanced acoustic systems, LED video walls, and multiple conference seminar halls.', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800', features: JSON.stringify(['1,500 Seating Capacity', 'Dolby Surround Sound', 'High Definition LED Wall', 'Green Rooms']) },
    { name: 'Medical & Healthcare', description: 'On-campus 24/7 medical infirmary with resident doctor, emergency ambulance service, pharmacy, and first-aid support.', image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=800', features: JSON.stringify(['24/7 Resident Doctor', 'Emergency Ambulance', 'First Aid Center', 'Pharmacy']) }
  ];

  const stmt = db.prepare('INSERT INTO facilities (name, description, image, features) VALUES (?, ?, ?, ?)');
  for (const f of fData) {
    stmt.run(f.name, f.description, f.image, f.features);
  }
}

const eventCount = (db.prepare('SELECT COUNT(*) as count FROM events').get() as { count: number }).count;
if (eventCount === 0) {
  const eData = [
    { title: 'TechnoSpark National Hackathon 2026', category: 'hackathon', date: 'March 15-16, 2026', time: '9:00 AM onwards', venue: 'Main Auditorium', description: '36-hour non-stop coding hackathon with ₹ 5 Lakhs prize pool across AI, Blockchain, and IoT tracks.', image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800', speaker: 'Dr. Satya Nadella (Keynote Video)', registration_link: '#' },
    { title: 'AI & Generative Models Masterclass', category: 'workshop', date: 'April 05, 2026', time: '10:00 AM - 4:00 PM', venue: 'AI Center Lab 3', description: 'Hands-on workshop on Large Language Models, prompt engineering, and fine-tuning open source models.', image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800', speaker: 'Dr. Priya Sharma', registration_link: '#' },
    { title: 'Annual Cultural Festival - Zephyr 2026', category: 'cultural', date: 'April 20-22, 2026', time: '5:00 PM onwards', venue: 'Open Air Theatre', description: 'Grand 3-day cultural extravaganza featuring celebrity concert, dance competitions, fashion show, and food stalls.', image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800', speaker: 'Celebrity Musical Troupe', registration_link: '#' },
    { title: 'IEEE International Seminar on 6G Networks', category: 'seminar', date: 'May 10, 2026', time: '11:00 AM - 2:00 PM', venue: 'Conference Hall A', description: 'Global experts discussing the transition from 5G to 6G wireless communication infrastructure and quantum networking.', image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800', speaker: 'Prof. Hans Weber (TU Munich)', registration_link: '#' }
  ];

  const stmt = db.prepare('INSERT INTO events (title, category, date, time, venue, description, image, speaker, registration_link) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (const ev of eData) {
    stmt.run(ev.title, ev.category, ev.date, ev.time, ev.venue, ev.description, ev.image, ev.speaker, ev.registration_link);
  }
}

const annCount = (db.prepare('SELECT COUNT(*) as count FROM announcements').get() as { count: number }).count;
if (annCount === 0) {
  const aData = [
    { title: 'Mid-Semester Examination Timetable Released for B.Tech All Years', category: 'exam', date: 'Dec 05, 2026', content: 'Examinations will commence from December 18, 2026. Hall tickets can be downloaded from the student portal.', is_urgent: 1 },
    { title: 'Google & Microsoft Campus Recruitment Drive 2027 Batch', category: 'placement', date: 'Dec 03, 2026', content: 'Pre-placement talk scheduled on December 12. Eligible final year students must complete registration.', is_urgent: 1 },
    { title: 'Winter Vacation & Campus Closure Notice', category: 'holiday', date: 'Nov 28, 2026', content: 'College will remain closed for winter vacation from Dec 25 to Jan 02. Administrative office open on skeletal duty.', is_urgent: 0 },
    { title: 'Annual Sports Meet 2026 Registration Open', category: 'event', date: 'Nov 20, 2026', content: 'Register for athletics, cricket, football, and basketball tournaments with respective sports coordinators.', is_urgent: 0 }
  ];

  const stmt = db.prepare('INSERT INTO announcements (title, category, date, content, is_urgent) VALUES (?, ?, ?, ?, ?)');
  for (const an of aData) {
    stmt.run(an.title, an.category, an.date, an.content, an.is_urgent);
  }
}

const galCount = (db.prepare('SELECT COUNT(*) as count FROM gallery').get() as { count: number }).count;
if (galCount === 0) {
  const gData = [
    { title: 'Smart Campus Aerial View', category: 'campus', image_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800', description: '75-acre lush green sustainable campus with modern academic blocks.' },
    { title: 'Central Library Reading Hall', category: 'library', image_url: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800', description: 'Spacious reading hall with thousands of reference books and journals.' },
    { title: 'AI & Deep Learning Compute Lab', category: 'laboratory', image_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800', description: 'High-end GPU workstations utilized by AI & ML engineering students.' },
    { title: 'Interactive Smart Classroom', category: 'classroom', image_url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80&w=800', description: 'Equipped with smart boards, high fidelity audio, and ergonomic seating.' },
    { title: 'Annual Cultural Fest Performance', category: 'cultural', image_url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800', description: 'Students performing at the Open Air Theatre during Zephyr.' },
    { title: 'Synthetic Athletics Track', category: 'sports', image_url: 'https://images.unsplash.com/photo-1576610616656-d344db6f28b7?auto=format&fit=crop&q=80&w=800', description: 'Standard running track and multi-sport outdoor stadium.' }
  ];

  const stmt = db.prepare('INSERT INTO gallery (title, category, image_url, description) VALUES (?, ?, ?, ?)');
  for (const g of gData) {
    stmt.run(g.title, g.category, g.image_url, g.description);
  }
}

const app = express();
app.use(express.json());

// API Routes

// College Info
app.get('/api/college', (req, res) => {
  const college = db.prepare('SELECT * FROM college LIMIT 1').get();
  res.json(college);
});

app.put('/api/college', (req, res) => {
  const { name, tagline, about, history, vision, mission, objectives, accreditations, address, phone, email, website } = req.body;
  db.prepare(`
    UPDATE college SET name=?, tagline=?, about=?, history=?, vision=?, mission=?, objectives=?, accreditations=?, address=?, phone=?, email=?, website=? WHERE id=1
  `).run(name, tagline, about, history, vision, mission, objectives, accreditations, address, phone, email, website);
  res.json({ success: true, message: 'College info updated successfully' });
});

// Departments
app.get('/api/departments', (req, res) => {
  const depts = db.prepare('SELECT * FROM departments').all();
  res.json(depts);
});

app.get('/api/departments/:code', (req, res) => {
  const dept = db.prepare('SELECT * FROM departments WHERE code = ?').get(req.params.code);
  if (!dept) return res.status(404).json({ error: 'Department not found' });
  res.json(dept);
});

app.post('/api/departments', (req, res) => {
  const { code, name, intro, duration, overview, subjects, hod_name, hod_qualification, hod_email, hod_image, achievements, labs, image } = req.body;
  try {
    db.prepare(`
      INSERT INTO departments (code, name, intro, duration, overview, subjects, hod_name, hod_qualification, hod_email, hod_image, achievements, labs, image)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(code, name, intro, duration, overview, subjects, hod_name, hod_qualification, hod_email, hod_image, achievements, labs, image);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/departments/:id', (req, res) => {
  const { name, intro, duration, overview, subjects, hod_name, hod_qualification, hod_email, hod_image, achievements, labs, image } = req.body;
  db.prepare(`
    UPDATE departments SET name=?, intro=?, duration=?, overview=?, subjects=?, hod_name=?, hod_qualification=?, hod_email=?, hod_image=?, achievements=?, labs=?, image=? WHERE id=?
  `).run(name, intro, duration, overview, subjects, hod_name, hod_qualification, hod_email, hod_image, achievements, labs, image, req.params.id);
  res.json({ success: true });
});

app.delete('/api/departments/:id', (req, res) => {
  db.prepare('DELETE FROM departments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Faculty
app.get('/api/faculty', (req, res) => {
  const faculty = db.prepare('SELECT * FROM faculty').all();
  res.json(faculty);
});

app.post('/api/faculty', (req, res) => {
  const { name, designation, qualification, department_code, experience, specialization, email, image } = req.body;
  db.prepare(`
    INSERT INTO faculty (name, designation, qualification, department_code, experience, specialization, email, image)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, designation, qualification, department_code, experience, specialization, email, image);
  res.json({ success: true });
});

app.put('/api/faculty/:id', (req, res) => {
  const { name, designation, qualification, department_code, experience, specialization, email, image } = req.body;
  db.prepare(`
    UPDATE faculty SET name=?, designation=?, qualification=?, department_code=?, experience=?, specialization=?, email=?, image=? WHERE id=?
  `).run(name, designation, qualification, department_code, experience, specialization, email, image, req.params.id);
  res.json({ success: true });
});

app.delete('/api/faculty/:id', (req, res) => {
  db.prepare('DELETE FROM faculty WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Students Info
app.get('/api/students', (req, res) => {
  const category = req.query.category;
  if (category) {
    const items = db.prepare('SELECT * FROM students_info WHERE category = ?').all(category);
    return res.json(items);
  }
  const items = db.prepare('SELECT * FROM students_info').all();
  res.json(items);
});

app.post('/api/students', (req, res) => {
  const { category, title, description, date, file_url } = req.body;
  db.prepare('INSERT INTO students_info (category, title, description, date, file_url) VALUES (?, ?, ?, ?, ?)').run(category, title, description, date, file_url || '#');
  res.json({ success: true });
});

app.put('/api/students/:id', (req, res) => {
  const { category, title, description, date, file_url } = req.body;
  db.prepare('UPDATE students_info SET category=?, title=?, description=?, date=?, file_url=? WHERE id=?').run(category, title, description, date, file_url, req.params.id);
  res.json({ success: true });
});

app.delete('/api/students/:id', (req, res) => {
  db.prepare('DELETE FROM students_info WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Placements
app.get('/api/placements', (req, res) => {
  const placement = db.prepare('SELECT * FROM placements LIMIT 1').get();
  res.json(placement);
});

app.put('/api/placements', (req, res) => {
  const { year, highest_package, average_package, total_placed, companies, overview, training_programs } = req.body;
  db.prepare(`
    UPDATE placements SET year=?, highest_package=?, average_package=?, total_placed=?, companies=?, overview=?, training_programs=? WHERE id=1
  `).run(year, highest_package, average_package, total_placed, typeof companies === 'string' ? companies : JSON.stringify(companies), overview, typeof training_programs === 'string' ? training_programs : JSON.stringify(training_programs));
  res.json({ success: true });
});

// Facilities
app.get('/api/facilities', (req, res) => {
  const facilities = db.prepare('SELECT * FROM facilities').all();
  res.json(facilities);
});

app.post('/api/facilities', (req, res) => {
  const { name, description, image, features } = req.body;
  db.prepare('INSERT INTO facilities (name, description, image, features) VALUES (?, ?, ?, ?)').run(name, description, image, typeof features === 'string' ? features : JSON.stringify(features));
  res.json({ success: true });
});

app.put('/api/facilities/:id', (req, res) => {
  const { name, description, image, features } = req.body;
  db.prepare('UPDATE facilities SET name=?, description=?, image=?, features=? WHERE id=?').run(name, description, image, typeof features === 'string' ? features : JSON.stringify(features), req.params.id);
  res.json({ success: true });
});

app.delete('/api/facilities/:id', (req, res) => {
  db.prepare('DELETE FROM facilities WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Events
app.get('/api/events', (req, res) => {
  const events = db.prepare('SELECT * FROM events').all();
  res.json(events);
});

app.post('/api/events', (req, res) => {
  const { title, category, date, time, venue, description, image, speaker, registration_link } = req.body;
  db.prepare(`
    INSERT INTO events (title, category, date, time, venue, description, image, speaker, registration_link)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(title, category, date, time, venue, description, image, speaker, registration_link || '#');
  res.json({ success: true });
});

app.put('/api/events/:id', (req, res) => {
  const { title, category, date, time, venue, description, image, speaker, registration_link } = req.body;
  db.prepare(`
    UPDATE events SET title=?, category=?, date=?, time=?, venue=?, description=?, image=?, speaker=?, registration_link=? WHERE id=?
  `).run(title, category, date, time, venue, description, image, speaker, registration_link, req.params.id);
  res.json({ success: true });
});

app.delete('/api/events/:id', (req, res) => {
  db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Event Registrations
app.post('/api/registrations', (req, res) => {
  const { student_name, roll_number, email, mobile, college_name, department, year, event_id, event_name, event_date } = req.body;
  if (!student_name || !roll_number || !email || !mobile || !college_name || !department || !year || !event_id) {
    return res.status(400).json({ error: 'All required fields must be completed.' });
  }

  const existing = db.prepare('SELECT id, registration_id FROM event_registrations WHERE email = ? AND event_id = ?').get(email, event_id);
  if (existing) {
    return res.status(400).json({ error: `You are already registered for this event with Registration ID: ${(existing as any).registration_id}` });
  }

  const registrationId = `SC-REG-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    db.prepare(`
      INSERT INTO event_registrations (registration_id, student_name, roll_number, email, mobile, college_name, department, year, event_id, event_name, event_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(registrationId, student_name, roll_number, email, mobile, college_name, department, year, event_id, event_name, event_date);

    res.json({
      success: true,
      message: `Congratulations! Your registration for ${event_name} has been completed successfully.`,
      registration_id: registrationId
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Registration failed' });
  }
});

app.get('/api/registrations', (req, res) => {
  const registrations = db.prepare('SELECT * FROM event_registrations ORDER BY id DESC').all();
  res.json(registrations);
});

app.get('/api/registrations/student', (req, res) => {
  const email = req.query.email as string;
  if (!email) {
    return res.status(400).json({ error: 'Student email is required' });
  }
  const regs = db.prepare('SELECT * FROM event_registrations WHERE email = ? ORDER BY id DESC').all(email);
  res.json(regs);
});

app.delete('/api/registrations/:id', (req, res) => {
  db.prepare('DELETE FROM event_registrations WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Announcements
app.get('/api/announcements', (req, res) => {
  const anns = db.prepare('SELECT * FROM announcements ORDER BY id DESC').all();
  res.json(anns);
});

app.post('/api/announcements', (req, res) => {
  const { title, category, date, content, is_urgent } = req.body;
  db.prepare('INSERT INTO announcements (title, category, date, content, is_urgent) VALUES (?, ?, ?, ?, ?)').run(title, category, date || new Date().toLocaleDateString(), content, is_urgent ? 1 : 0);
  res.json({ success: true });
});

app.put('/api/announcements/:id', (req, res) => {
  const { title, category, date, content, is_urgent } = req.body;
  db.prepare('UPDATE announcements SET title=?, category=?, date=?, content=?, is_urgent=? WHERE id=?').run(title, category, date, content, is_urgent ? 1 : 0, req.params.id);
  res.json({ success: true });
});

app.delete('/api/announcements/:id', (req, res) => {
  db.prepare('DELETE FROM announcements WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Gallery
app.get('/api/gallery', (req, res) => {
  const gallery = db.prepare('SELECT * FROM gallery').all();
  res.json(gallery);
});

app.post('/api/gallery', (req, res) => {
  const { title, category, image_url, description } = req.body;
  db.prepare('INSERT INTO gallery (title, category, image_url, description) VALUES (?, ?, ?, ?)').run(title, category, image_url, description);
  res.json({ success: true });
});

app.put('/api/gallery/:id', (req, res) => {
  const { title, category, image_url, description } = req.body;
  db.prepare('UPDATE gallery SET title=?, category=?, image_url=?, description=? WHERE id=?').run(title, category, image_url, description, req.params.id);
  res.json({ success: true });
});

app.delete('/api/gallery/:id', (req, res) => {
  db.prepare('DELETE FROM gallery WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Contact Messages
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }
  db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)').run(name, email, subject || 'General Inquiry', message);
  res.json({ success: true, message: 'Message sent successfully. We will get back to you soon!' });
});

app.get('/api/contact', (req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all();
  res.json(messages);
});

app.delete('/api/contact/:id', (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Admin Authentication
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const admin = db.prepare('SELECT * FROM admin WHERE username = ? AND password = ?').get(username, password) as any;
  if (!admin) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  res.json({ success: true, token: 'smart-campus-secure-token-xyz', name: admin.name, email: admin.email });
});

// Gemini AI Chatbot Integration
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API key is not configured.' });
    }

    // Gather college knowledge context from DB
    const collegeInfo = db.prepare('SELECT * FROM college LIMIT 1').get();
    const departments = db.prepare('SELECT * FROM departments').all();
    const placements = db.prepare('SELECT * FROM placements LIMIT 1').get();
    const facilities = db.prepare('SELECT * FROM facilities').all();
    const events = db.prepare('SELECT * FROM events').all();
    const announcements = db.prepare('SELECT * FROM announcements').all();

    const systemPrompt = `You are "SmartBot", the official AI College Assistant for St. Xavier Institute of Technology & Engineering (Smart Campus).
You answer student, parent, faculty, and visitor questions strictly based on the following verified college database information.
If the information is not present in the database, politely state that the information is currently unavailable and suggest contacting the administrative office at info@smartcampus.edu.in.
Never invent fake college facts.

COLLEGE INFORMATION:
${JSON.stringify(collegeInfo, null, 2)}

ACADEMIC DEPARTMENTS:
${JSON.stringify(departments, null, 2)}

PLACEMENT STATISTICS & RECRUITERS:
${JSON.stringify(placements, null, 2)}

CAMPUS FACILITIES:
${JSON.stringify(facilities, null, 2)}

UPCOMING EVENTS & ACTIVITIES:
${JSON.stringify(events, null, 2)}

RECENT ANNOUNCEMENTS:
${JSON.stringify(announcements, null, 2)}

Be polite, professional, concise, and helpful. Format responses neatly with bullet points when appropriate.`;

    const ai = new GoogleGenAI({ apiKey });
    
    // Construct chat contents
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      }
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
      }
    });

    const reply = response.text || 'I apologize, I could not generate a response at the moment.';
    res.json({ reply });
  } catch (err: any) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err.message || 'Internal server error during chat' });
  }
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
