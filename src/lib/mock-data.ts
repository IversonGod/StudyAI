export const mockUser = {
  name: "Alex Rivera",
  email: "alex.rivera@wesleyan.edu.ph",
  studentId: "WU-2023-0142",
  avatar: null,
  level: 12,
  xp: 2450,
  xpMax: 3000,
  streak: 7,
  studyHours: 128,
  totalXp: 2450,
};

export const mockProgress = [
  { subject: "Programming", progress: 80, color: "#6366f1" },
  { subject: "Database", progress: 60, color: "#8b5cf6" },
  { subject: "Networking", progress: 90, color: "#06b6d4" },
];

export const mockNotes = [
  {
    id: "1",
    title: "Introduction to Data Structures",
    subject: "Programming",
    topic: "Arrays and Linked Lists",
    date: "2026-06-20",
    tags: ["data-structures", "fundamentals"],
    preview: "Arrays are contiguous memory locations that store elements of the same type...",
  },
  {
    id: "2",
    title: "SQL Normalization",
    subject: "Database",
    topic: "Normalization Forms",
    date: "2026-06-19",
    tags: ["sql", "normalization"],
    preview: "Normalization is the process of organizing data to reduce redundancy...",
  },
  {
    id: "3",
    title: "OSI Model Layers",
    subject: "Networking",
    topic: "Network Fundamentals",
    date: "2026-06-18",
    tags: ["osi", "networking"],
    preview: "The OSI model has 7 layers: Physical, Data Link, Network, Transport...",
  },
  {
    id: "4",
    title: "Object-Oriented Programming",
    subject: "Programming",
    topic: "OOP Principles",
    date: "2026-06-17",
    tags: ["oop", "encapsulation"],
    preview: "OOP is a programming paradigm based on the concept of objects...",
  },
  {
    id: "5",
    title: "TCP/IP Protocol",
    subject: "Networking",
    topic: "Transport Layer",
    date: "2026-06-16",
    tags: ["tcp", "ip", "protocols"],
    preview: "TCP/IP is the foundational protocol suite for the internet...",
  },
  {
    id: "6",
    title: "Database Indexing",
    subject: "Database",
    topic: "Performance Optimization",
    date: "2026-06-15",
    tags: ["indexing", "performance"],
    preview: "Database indexes are data structures that improve the speed of data retrieval...",
  },
];

export const mockFlashcards = [
  { id: "1", front: "What is normalization?", back: "Database technique to reduce data redundancy and improve data integrity by organizing tables and relationships.", subject: "Database", difficulty: "medium" as const },
  { id: "2", front: "What is a linked list?", back: "A linear data structure where elements are stored in nodes, each containing data and a reference to the next node.", subject: "Programming", difficulty: "easy" as const },
  { id: "3", front: "What is the OSI model?", back: "A conceptual framework that standardizes network communication into 7 distinct layers.", subject: "Networking", difficulty: "hard" as const },
  { id: "4", front: "What is polymorphism?", back: "The ability of objects to take on many forms, allowing methods to do different things based on the object that calls them.", subject: "Programming", difficulty: "medium" as const },
  { id: "5", front: "What is a primary key?", back: "A unique identifier for each record in a database table that ensures no duplicate rows.", subject: "Database", difficulty: "easy" as const },
  { id: "6", front: "What is TCP 3-way handshake?", back: "A process to establish a connection: SYN, SYN-ACK, ACK. It ensures reliable communication between client and server.", subject: "Networking", difficulty: "hard" as const },
];

export const mockLeaderboard = [
  { rank: 1, name: "Alex Rivera", xp: 5200, badges: 12, avatar: "AR" },
  { rank: 2, name: "Maria Santos", xp: 4800, badges: 10, avatar: "MS" },
  { rank: 3, name: "You", xp: 3500, badges: 8, avatar: "YO" },
  { rank: 4, name: "James Cruz", xp: 3200, badges: 7, avatar: "JC" },
  { rank: 5, name: "Sarah Lim", xp: 2900, badges: 6, avatar: "SL" },
  { rank: 6, name: "Daniel Reyes", xp: 2700, badges: 5, avatar: "DR" },
  { rank: 7, name: "Anna Garcia", xp: 2400, badges: 5, avatar: "AG" },
  { rank: 8, name: "Mark Torres", xp: 2100, badges: 4, avatar: "MT" },
];

export const mockAchievements = [
  { id: "1", name: "Coding Master", description: "Complete 50 coding challenges", icon: "trophy", unlocked: true, date: "2026-06-15" },
  { id: "2", name: "Fast Typist", description: "Achieve 80+ WPM in typing test", icon: "zap", unlocked: true, date: "2026-06-12" },
  { id: "3", name: "Study Streak", description: "Maintain a 7-day study streak", icon: "flame", unlocked: true, date: "2026-06-20" },
  { id: "4", name: "Database Expert", description: "Complete all database challenges", icon: "database", unlocked: true, date: "2026-06-18" },
  { id: "5", name: "Study Master", description: "Complete 10 study sessions", icon: "star", unlocked: false, progress: 7 },
  { id: "6", name: "Night Owl", description: "Study past midnight 5 times", icon: "moon", unlocked: false, progress: 3 },
  { id: "7", name: "Note Taker", description: "Create 100 study notes", icon: "file-text", unlocked: false, progress: 65 },
  { id: "8", name: "Team Player", description: "Complete 5 group study sessions", icon: "users", unlocked: false, progress: 2 },
  { id: "9", name: "Debugging Guru", description: "Complete 30 debugging challenges", icon: "bug", unlocked: false, progress: 18 },
  { id: "10", name: "SQL Wizard", description: "Master all SQL challenges", icon: "terminal", unlocked: false, progress: 12 },
  { id: "11", name: "Bookworm", description: "Read 50 flashcard decks", icon: "book-open", unlocked: false, progress: 30 },
  { id: "12", name: "Perfect Score", description: "Complete all challenges with 100% accuracy", icon: "award", unlocked: false, progress: 0 },
];

export const mockSchedule = [
  { day: "Monday", tasks: [{ title: "Arrays & Sorting", completed: true }, { title: "SQL Basics", completed: true }] },
  { day: "Tuesday", tasks: [{ title: "Linked Lists", completed: true }, { title: "Stack & Queue", completed: false }] },
  { day: "Wednesday", tasks: [{ title: "Trees & Graphs", completed: false }, { title: "Database Joins", completed: false }] },
  { day: "Thursday", tasks: [{ title: "Hash Tables", completed: false }, { title: "Indexing", completed: false }] },
  { day: "Friday", tasks: [{ title: "Review All Topics", completed: false }, { title: "Practice Flashcards", completed: false }] },
  { day: "Saturday", tasks: [{ title: "Weak Areas Review", completed: false }] },
  { day: "Sunday", tasks: [{ title: "Rest & Light Review", completed: false }] },
];

export const mockAdminStats = {
  totalStudents: 156,
  activeToday: 89,
  avgScore: 78,
  totalStudyHours: 4320,
  subjectDifficulty: [
    { subject: "Data Structures", difficulty: 82 },
    { subject: "Database Design", difficulty: 71 },
    { subject: "Networking", difficulty: 65 },
    { subject: "OOP", difficulty: 45 },
    { subject: "Web Dev", difficulty: 38 },
  ],
  aiToolUsage: [
    { tool: "AI Chat", usage: 340 },
    { tool: "Flashcard Creator", usage: 280 },
    { tool: "Flashcards", usage: 210 },
    { tool: "Summarizer", usage: 190 },
    { tool: "Study Planner", usage: 150 },
  ],
  recentActivity: [
    { student: "Alex Rivera", action: "Completed SQL Challenge", time: "2 min ago" },
    { student: "Maria Santos", action: "Created Flashcards", time: "5 min ago" },
    { student: "James Cruz", action: "Earned Badge: Fast Typist", time: "8 min ago" },
    { student: "Sarah Lim", action: "Created 3 new notes", time: "12 min ago" },
    { student: "Daniel Reyes", action: "Completed Debugging Challenge", time: "15 min ago" },
  ],
};
