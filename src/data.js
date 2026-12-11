export const initialStudents = [
  {
    id: 'STU-24018', name: 'Rahul Sharma', email: 'rahul.sharma@riverview.edu', major: 'Computer Science',
    year: 'Year 2', initials: 'RS', color: 'coral', attendance: 68, attendanceChange: -14,
    gpa: 2.4, gpaChange: -0.8, assignments: { submitted: 7, total: 10, late: 3 },
    priority: 'High', category: 'Academic', status: 'Needs outreach',
    reason: 'Attendance has declined 14% this month; 3 recent absences and 3 overdue assignments.',
    indicators: ['Attendance fell from 82% to 68% over the last 30 days', '3 of 10 assignments are overdue', 'Assessment average declined from 76% to 61%'],
    attendanceHistory: [92, 89, 84, 82, 76, 68], grades: [78, 76, 73, 70, 65, 61],
  },
  {
    id: 'STU-24032', name: 'Amara Okafor', email: 'amara.okafor@riverview.edu', major: 'Biology',
    year: 'Year 3', initials: 'AO', color: 'purple', attendance: 74, attendanceChange: -9,
    gpa: 3.1, gpaChange: -0.4, assignments: { submitted: 8, total: 9, late: 1 },
    priority: 'Medium', category: 'Wellbeing', status: 'In progress',
    reason: 'Attendance is trending below cohort average and wellbeing check-in requested a conversation.',
    indicators: ['Attendance fell 9% over the last 30 days', 'Voluntary check-in: requested a mentor conversation', 'One assignment submitted late'],
    attendanceHistory: [91, 87, 85, 82, 79, 74], grades: [85, 84, 82, 80, 78, 76],
  },
  {
    id: 'STU-24057', name: 'Liam Chen', email: 'liam.chen@riverview.edu', major: 'Business Analytics',
    year: 'Year 1', initials: 'LC', color: 'blue', attendance: 81, attendanceChange: -6,
    gpa: 2.8, gpaChange: -0.3, assignments: { submitted: 9, total: 10, late: 1 },
    priority: 'Medium', category: 'Academic', status: 'Follow-up scheduled',
    reason: 'Recent assessment scores have dipped while attendance is below the department benchmark.',
    indicators: ['Attendance fell 6% compared with previous month', 'Assessment average moved from 79% to 70%', 'One assignment submitted late'],
    attendanceHistory: [94, 92, 91, 88, 85, 81], grades: [82, 79, 78, 76, 73, 70],
  },
  {
    id: 'STU-24091', name: 'Sofia Martinez', email: 'sofia.martinez@riverview.edu', major: 'Psychology',
    year: 'Year 2', initials: 'SM', color: 'green', attendance: 88, attendanceChange: -3,
    gpa: 3.6, gpaChange: 0.1, assignments: { submitted: 10, total: 10, late: 0 },
    priority: 'Low', category: 'Academic', status: 'Monitoring',
    reason: 'A small change in attendance; included for routine mentor review.',
    indicators: ['Attendance decreased 3% month over month; currently within expected range'],
    attendanceHistory: [91, 91, 89, 90, 89, 88], grades: [86, 87, 88, 89, 89, 90],
  },
  {
    id: 'STU-24104', name: 'Noah Williams', email: 'noah.williams@riverview.edu', major: 'Engineering',
    year: 'Year 4', initials: 'NW', color: 'amber', attendance: 62, attendanceChange: -18,
    gpa: 2.1, gpaChange: -0.9, assignments: { submitted: 5, total: 9, late: 2 },
    priority: 'High', category: 'Financial', status: 'Needs outreach',
    reason: 'Multiple indicators changed in the same period; financial support request is also open.',
    indicators: ['Attendance decreased 18% over the last 30 days', '4 of 9 assignments are not submitted', 'Assessment average moved from 71% to 57%', 'Financial support request is open'],
    attendanceHistory: [88, 85, 80, 76, 69, 62], grades: [74, 71, 68, 64, 60, 57],
  },
]

export const initialRequests = [
  { id: 'SUP-1084', studentId: 'STU-24018', student: 'Rahul Sharma', category: 'Academic', subject: 'Help planning upcoming assessments', status: 'Open', date: 'Dec 10, 2026', assignee: 'Unassigned', notes: [], followUp: 'Not scheduled' },
  { id: 'SUP-1081', studentId: 'STU-24032', student: 'Amara Okafor', category: 'Wellbeing', subject: 'Would like to speak with a mentor', status: 'In progress', date: 'Dec 09, 2026', assignee: 'Jordan Lee', notes: ['Initial outreach sent; awaiting preferred meeting time.'], followUp: 'Dec 13, 2026' },
  { id: 'SUP-1078', studentId: 'STU-24104', student: 'Noah Williams', category: 'Financial', subject: 'Questions about emergency bursary', status: 'In progress', date: 'Dec 07, 2026', assignee: 'Jordan Lee', notes: ['Shared the student finance office contact details.'], followUp: 'Dec 12, 2026' },
  { id: 'SUP-1072', studentId: 'STU-24057', student: 'Liam Chen', category: 'Academic', subject: 'Support with course workload', status: 'Resolved', date: 'Dec 03, 2026', assignee: 'Taylor Reed', notes: ['Connected with academic skills advisor.'], followUp: 'Completed' },
  { id: 'SUP-1069', studentId: 'STU-24091', student: 'Sofia Martinez', category: 'Personal', subject: 'Discuss study schedule options', status: 'Resolved', date: 'Nov 28, 2026', assignee: 'Taylor Reed', notes: ['Shared flexible study planning resources.'], followUp: 'Completed' },
]

export const monthlyData = [
  { month: 'Jul', attendance: 91, performance: 78, requests: 18 },
  { month: 'Aug', attendance: 92, performance: 80, requests: 22 },
  { month: 'Sep', attendance: 89, performance: 77, requests: 31 },
  { month: 'Oct', attendance: 87, performance: 75, requests: 28 },
  { month: 'Nov', attendance: 85, performance: 73, requests: 36 },
  { month: 'Dec', attendance: 84, performance: 76, requests: 42 },
]
