/** Everything the product website says. The same facts are used for the PDF. */
export const SCREENS = [
  { id: "overview", tab: "Overview", image: "admin-home", alt: "Admin overview with fees collected, expenses, students and a six month chart" },
  { id: "fees", tab: "Fees", image: "admin-challans", alt: "Fee challans of every student with what is paid and what is due" },
  { id: "attendance", tab: "Attendance", image: "teacher-attendance", alt: "A teacher marks students present or absent" },
  { id: "results", tab: "Performance", image: "admin-performance", alt: "The ten best students of a course, ranked by tests and attendance" },
  { id: "reports", tab: "Reports", image: "admin-reports", alt: "Monthly finance report with fees received and expenses" },
];

export const SWAPS = [
  ["Fee register and paper slips", "Challans for a whole class in one go, as PDF, with bank details and due date"],
  ["Calling out names, then counting", "One tap marks everyone present. Change only the absent ones"],
  ["Marks on loose sheets", "Marks entered once. The student sees the result in the portal"],
  ["Adding up money at the end of the month", "Fees in, expenses out and what is left, ready any day"],
];

export const VIDEOS = [
  { id: "full", title: "The full demo", who: "Everyone", text: "What it is, how it works and how you start.", time: "2:01" },
  { id: "student", title: "Add a student", who: "Admin", text: "Details, course, guardian and login on one form.", time: "0:24" },
  { id: "fees", title: "Collect a fee", who: "Admin", text: "Issue challans to a class and mark one as paid.", time: "0:26" },
  { id: "attendance", title: "Take attendance", who: "Teacher", text: "The whole class in a few taps.", time: "0:17" },
  { id: "report", title: "See the month's money", who: "Admin", text: "Fees, expenses and what is left.", time: "0:21" },
  { id: "pupil", title: "What a student sees", who: "Student", text: "Fee slips, attendance, results and homework.", time: "0:17" },
];

export const FEATURES = [
  { tab: "Fees", video: "fees", title: "Fees and finance", say: "Issue the challans of a whole course at once. Each student gets a slip with three copies: bank, office and student.", piece: "challan", alt: "A fee challan made by the portal, with student details, bank details and the amount", items: ["Challans for one student or a whole course", "PDF challan with bank details", "Late fee, part payment and unpaid list", "Expenses by type", "Monthly and yearly report", "Download as PDF or CSV"] },
  { tab: "Attendance", video: "attendance", title: "Classes and attendance", say: "Everyone starts as present. The teacher taps A for the absent ones and saves.", piece: "attendance", alt: "Attendance list with one student marked absent", items: ["Courses with start and end dates", "A teacher for every course", "Daily attendance by course", "Attendance of every student, day by day", "Notices to everyone or one group"] },
  { tab: "Tests", video: "", title: "Tests and homework", say: "Quizzes, assignments and paper tests come together, so you know your best students in every course.", piece: "results", alt: "Students ranked by tests and attendance", items: ["Question bank and timed quizzes", "Quizzes marked by the portal", "Assignments with files to hand in", "Paper, verbal and practical test marks", "Top students of every course"] },
  { tab: "Admissions", video: "student", title: "Admissions and students", say: "New students fill in a form online. You call them, admit them and give them a login.", piece: "forms", alt: "Admission forms with name, phone, course and status", items: ["Online admission form", "Student record with guardian and photo ID number", "Automatic roll numbers", "Student list from a CSV file", "Active, passed out and dropout status", "Check a student or certificate by roll number"] },
  { tab: "Control", video: "", title: "Control and safety", say: "If someone deletes an entry or changes a fee, you see who did it and when.", piece: "activity", alt: "Record of who marked a fee as paid, saved attendance and deleted an expense", items: ["Separate login for each person", "Everyone sees only their own pages", "Record of who added, changed or deleted something", "A question before anything is saved or deleted"] },
];

export const LOGINS = [
  { role: "Admin", line: "Runs the institute", text: "Students, teachers, courses, fees, expenses, reports and settings.", image: "admin-home-phone" },
  { role: "Teacher", line: "Runs the class", text: "Attendance, quizzes, assignments and marks of their own courses.", image: "teacher-attendance-phone" },
  { role: "Student", line: "Follows the class", text: "Fee slips, attendance, results, homework and notices.", image: "student-home-phone" },
];

export const STEPS = [
  ["See a free demo", "We show you the portal on WhatsApp or in person and answer your questions."],
  ["We open your portal", "You get an admin login with your institute's name on it."],
  ["Add your people", "Bring your student list as a file or type it in. Then share the logins."],
];

export const SIZES = ["Up to 50", "51 to 200", "201 to 500", "More than 500"];

export const QUESTIONS = [
  ["Who is it for?", "Computer institutes, coaching academies, language centres, training centres and schools."],
  ["Do we have to install anything?", "No. It opens in the browser on a phone, tablet or computer. You can also add it to the home screen of a phone, where it opens like an app."],
  ["We keep everything on paper or in Excel. Can we move?", "Yes. Save your student list as a CSV file and bring it in at once. We help you with it."],
  ["Can other institutes see our data?", "No. Every institute has its own separate records and its own logins."],
  ["Can parents look too?", "Yes, with their child's login. They see the fees, attendance and results."],
  ["What does it cost?", "The price depends on how many students you have. Tell us the number and we send you the price on WhatsApp."],
  ["Who is behind it?", "Academy Dost is made and managed by the SkillTek team in Thatta, Sindh."],
];
