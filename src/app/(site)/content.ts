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
  { id: "fees", title: "Collect fees on time", video: "fees", items: [["users", "Challans for a whole course"], ["file", "PDF slip with three copies"], ["check", "Mark as paid in two taps"], ["bell", "List of who has not paid"]] },
  { id: "attendance", title: "Attendance in a few taps", video: "attendance", items: [["check", "Everyone present, with one tap"], ["user", "Change only the absent ones"], ["phone", "The student sees it"]] },
  { id: "tests", title: "Know your best students", video: "", items: [["quiz", "Quizzes marked by the portal"], ["file", "Homework with files"], ["trophy", "Top students of every course"]] },
  { id: "admissions", title: "Admissions start online", video: "student", items: [["link", "Your own form link"], ["bell", "New forms in one list"], ["user", "Roll number made for you"]] },
  { id: "control", title: "See where the money went", video: "report", items: [["chart", "Fees in, expenses out"], ["file", "Report as PDF or CSV"], ["eye", "Who changed or deleted what"]] },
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
