/** Everything the product website says. The same facts are used for the PDF. */
export const REGISTERS = [
  { id: "fees", tab: "Fees", alt: "the fee challans of the same students in the portal" },
  { id: "attendance", tab: "Attendance", alt: "the same class on the attendance page of the portal" },
  { id: "results", tab: "Marks", alt: "students ranked by the portal" },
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
  { id: "fees", title: "Collect fees on time", video: "fees", items: ["Challans for a whole course", "PDF slip with three copies", "Mark as paid in two taps", "List of who has not paid"] },
  { id: "attendance", title: "Attendance in a few taps", video: "attendance", items: ["Everyone present, with one tap", "Change only the absent ones", "The student sees it"] },
  { id: "tests", title: "Know your best students", video: "", items: ["Quizzes marked by the portal", "Homework with files", "Top students of every course"] },
  { id: "admissions", title: "Admissions start online", video: "student", items: ["Your own form link", "New forms in one list", "Roll number made for you"] },
  { id: "control", title: "See where the money went", video: "report", items: ["Fees in, expenses out", "Report as PDF or CSV", "Who changed or deleted what"] },
] as const;

export const LOGINS = [
  { role: "Admin", line: "Runs the institute", text: "Students, courses, fees and reports.", image: "m-a-home" },
  { role: "Teacher", line: "Runs the class", text: "Attendance, quizzes, homework and marks.", image: "m-t-att" },
  { role: "Student", line: "Follows the class", text: "Fee slips, results and homework.", image: "m-s-home" },
];

export const STEPS = [
  ["See a free demo", "We show you the portal on WhatsApp or in person and answer your questions."],
  ["We open your portal", "You get an admin login with your institute's name on it."],
  ["Add your people", "Bring your student list as a file or type it in. Then share the logins."],
];

/** Yearly is ten months. Every plan has every feature. */
export const PLANS = [
  { name: "Small", students: "Up to 100 students", monthly: 3000 },
  { name: "Standard", students: "101 to 400 students", monthly: 5000 },
  { name: "Large", students: "More than 400 students", monthly: 8000 },
] as const;

export const SIZES = ["Up to 100", "101 to 400", "More than 400"];

export const QUESTIONS = [
  ["Who is it for?", "Computer institutes, coaching academies, language centres, training centres and schools."],
  ["Do we have to install anything?", "No. It opens in the browser on a phone, tablet or computer. You can also add it to the home screen of a phone, where it opens like an app."],
  ["We keep everything on paper or in Excel. Can we move?", "Yes. Save your student list as a CSV file and bring it in at once. We help you with it."],
  ["Can other institutes see our data?", "No. Every institute has its own separate records and its own logins."],
  ["Can parents look too?", "Yes, with their child's login. They see the fees, attendance and results."],
  ["What does it cost?", "Plans start from Rs 3,000 a month for up to 100 students. Pay yearly and you get 2 months free."],
  ["Can I cancel?", "Yes, at any time. If you paid for the year, we count the months you used at the monthly price and refund what is left."],
  ["What happens to my data if I leave?", "It is yours. We hand it over to you."],
  ["What if I get more students?", "You move up to the next plan. Your records stay as they are."],
  ["Is the website really free?", "Yes, in every plan. It comes with a free address like youracademy.theskilltek.com."],
  ["Who is behind it?", "Academy Dost is made and managed by the SkillTek team in Thatta, Sindh."],
];
