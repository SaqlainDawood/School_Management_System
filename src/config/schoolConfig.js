// ============================================================
// EduManage School Website — Centralized Frontend Configuration
// Edit this file to customize for any school without code changes.
// ============================================================
export const PORTAL_LOGIN_URL =
  'https://schoolmanagementsystem-git-stud-7a353d-saqlain-dawoods-projects.vercel.app/login';

export const schoolConfig = {
  portalUrl: PORTAL_LOGIN_URL,
  name: 'EduManage International School',
  tagline: 'A Place to Learn, Grow and Belong',
  motto: 'Inspiring Minds. Shaping Futures.',
  logo: null, // set to '/assets/logo.png' once a logo is added
  established: '2005',

  colors: {
    navy: '#0B1739',
    gold: '#C8A45D',
    ivory: '#FAF9F6',
    white: '#FFFFFF',
  },

  contact: {
    phone: '+1 (555) 123-4567',
    email: 'info@edumanageschool.edu',
    admissionsEmail: 'admissions@edumanageschool.edu',
    address: '123 Education Avenue, Riverside City, CA 94000',
    officeHours: 'Mon–Fri: 8:00 AM – 4:00 PM',
  },

  social: {
    facebook: '#',
    twitter: '#',
    instagram: '#',
    youtube: '#',
    linkedin: '#',
  },

  principal: {
    name: 'Mr. Ahsan Malik',
    title: 'Principal',
    quote:
      '"Our goal is to empower every student with knowledge, confidence, and strong values so they can make a positive difference in the world."',
    vision:
      'To be a leading educational institution nurturing responsible, creative, and globally-minded individuals.',
    photo: null,
  },

  announcements: [
    { id: 1, label: 'Admissions Open for 2027', text: 'Apply now for all grade levels.' },
    { id: 2, label: 'Midterm Examinations', text: 'Schedule released for Grades 6–12.' },
    { id: 3, label: 'Annual Sports Week', text: 'Starting from Dec 15, 2026.' },
  ],

  programs: [
    { id: 1, title: 'Early Years', grades: 'Ages 3–5', desc: 'A joyful start to lifelong learning.', image: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=280&fit=crop' },
    { id: 2, title: 'Primary School', grades: 'Grades 1–5', desc: 'Building strong academic foundations.', image: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=400&h=280&fit=crop' },
    { id: 3, title: 'Middle School', grades: 'Grades 6–8', desc: 'Exploring, discovering, and growing with confidence.', image: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=400&h=280&fit=crop' },
    { id: 4, title: 'Secondary School', grades: 'Grades 9–10', desc: 'Academic depth and real-world skills.', image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=400&h=280&fit=crop' },
    { id: 5, title: 'Higher Secondary', grades: 'Grades 11–12', desc: 'Preparing for university and future careers.', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=280&fit=crop' },
  ],

  facilities: [
    { id: 1, title: 'Modern Classrooms', desc: 'Smart, spacious classrooms with interactive technology.', image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&h=400&fit=crop' },
    { id: 2, title: 'Science Laboratories', desc: 'Fully equipped labs for physics, chemistry & biology.', image: 'https://images.unsplash.com/photo-1581093588401-fbb62a02f120?w=600&h=400&fit=crop' },
    { id: 3, title: 'Library & Resource Center', desc: 'A vast collection of books, journals, and digital resources.', image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600&h=400&fit=crop' },
    { id: 4, title: 'Sports Complex', desc: 'Courts, grounds, and facilities for a range of sports.', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=400&fit=crop' },
    { id: 5, title: 'Computer Laboratory', desc: 'High-spec computing labs for digital learning.', image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&h=400&fit=crop' },
    { id: 6, title: 'Activity & Arts Rooms', desc: 'Creative spaces for art, music, and performing arts.', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=400&fit=crop' },
  ],

  faculty: [
    { id: 1, name: 'Ms. Sara Khan', dept: 'English Department', qualification: 'M.Ed, English Literature', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&face' },
    { id: 2, name: 'Mr. Usman Ali', dept: 'Mathematics', qualification: 'M.Sc Mathematics', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&face' },
    { id: 3, name: 'Ms. Hira Malik', dept: 'Science', qualification: 'M.Phil Physics', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&face' },
    { id: 4, name: 'Mr. Bilal Raza', dept: 'Computer Science', qualification: 'MS Computer Science', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&face' },
  ],

  news: [
    { id: 1, category: 'School News', date: 'Nov 20, 2026', title: 'Riverside Students Win Inter-School Science Fair', desc: 'Our students claimed top honours at the regional science competition.', image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=600&h=400&fit=crop' },
    { id: 2, category: 'Events', date: 'Nov 15, 2026', title: 'Annual Sports Week 2026 Highlights', desc: 'A week of athletic excellence celebrating teamwork and sportsmanship.', image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=600&h=400&fit=crop' },
    { id: 3, category: 'Academics', date: 'Nov 10, 2026', title: 'Parent Teacher Conference', desc: 'Productive discussions between parents and educators for student progress.', image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&h=400&fit=crop' },
  ],

  events: [
    { id: 1, month: 'DEC', day: '10', title: 'Inter-House Sports Gala', desc: 'A day of sports, teamwork and healthy competition.' },
    { id: 2, month: 'DEC', day: '18', title: 'Annual Day Celebration', desc: 'A showcase of our students\' talent and creativity.' },
    { id: 3, month: 'JAN', day: '05', title: 'Educational Trip', desc: 'A learning journey full of discovery and exploration.' },
  ],

  galleryCategories: ['All Photos', 'Campus', 'Classrooms', 'Sports', 'School Events', 'Laboratories', 'Student Activities'],

  gallery: [
    { id: 1, cat: 'Campus', src: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=600&h=450&fit=crop', alt: 'School building' },
    { id: 2, cat: 'Classrooms', src: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=400&h=300&fit=crop', alt: 'Students in classroom' },
    { id: 3, cat: 'Sports', src: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=300&fit=crop', alt: 'Sports activities' },
    { id: 4, cat: 'Student Activities', src: 'https://images.unsplash.com/photo-1588072432836-e10032774350?w=600&h=450&fit=crop', alt: 'Students learning' },
    { id: 5, cat: 'Laboratories', src: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=400&h=300&fit=crop', alt: 'Lab work' },
    { id: 6, cat: 'Campus', src: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=400&h=300&fit=crop', alt: 'Library' },
    { id: 7, cat: 'School Events', src: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=400&h=300&fit=crop', alt: 'Annual day' },
    { id: 8, cat: 'Student Activities', src: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=600&h=450&fit=crop', alt: 'Art activities' },
    { id: 9, cat: 'Campus', src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop', alt: 'Early years' },
  ],

  whyChooseUs: [
    { title: 'Academic Excellence', icon: '🏆', desc: 'Rigorous curriculum with highly qualified educators committed to student success.' },
    { title: 'Holistic Development', icon: '🌱', desc: 'Nurturing character, creativity, and leadership alongside academics.' },
    { title: 'Safe & Inclusive Environment', icon: '🛡️', desc: 'A welcoming community where every child feels valued and secure.' },
    { title: 'Modern Facilities', icon: '🏫', desc: 'State-of-the-art learning spaces, labs, and sports facilities.' },
    { title: 'Experienced Faculty', icon: '👩‍🏫', desc: 'Dedicated, qualified teachers passionate about inspiring young minds.' },
    { title: 'Digital Learning', icon: '💻', desc: 'Integrated technology that prepares students for the digital world.' },
  ],

  campusLifeActivities: [
    { title: 'Sports & Athletics', icon: '⚽' },
    { title: 'Arts & Creative Clubs', icon: '🎨' },
    { title: 'Student Leadership', icon: '🌟' },
    { title: 'Community Service', icon: '🤝' },
    { title: 'Educational Trips', icon: '🗺️' },
    { title: 'Music & Performing Arts', icon: '🎵' },
  ],
};
