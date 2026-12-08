// Everything the StudyMate helper knows. To teach it something new, add an object to TOPICS.
// roles: who the answer is for ("all", "student", "teacher"). keywords: words people might type.
// go: optional page to open ("path" or { student, teacher }). related: ids shown as follow-up chips.
export const TOPICS = [
  { id: "what", roles: ["all"], title: "What is StudyMate?", keywords: ["what is studymate", "about", "what can", "purpose", "overview", "features"],
    answer: "StudyMate is a classroom workspace for colleges. Teachers create classes, go live on Google Meet, post work, notes and quizzes, and grade. Students join with a class code, attend live classes, take quizzes, keep notes and track their progress.", related: ["signup", "join", "createclass"] },

  { id: "signup", roles: ["all"], title: "How do I sign up?", keywords: ["sign up", "signup", "register", "create account", "new account", "make account", "make an account"],
    answer: "1. Open the site and click Get started.\n2. Choose your college and type its college code.\n3. Fill in your name, email, role (student or teacher) and password.\n4. Click Send verification code.\n5. Enter the 6-digit code from your email.\nYour account is created only after the code is correct.", related: ["otp", "collegecode", "login"] },

  { id: "collegecode", roles: ["all"], title: "What is the college code?", keywords: ["college code", "university code", "code for college", "which code", "wrong college code", "8002"],
    answer: "Every college has its own code. You choose your college from the list and type that code to continue. If the code says it is wrong, check the digits and make sure you picked the right college. Ask your college or teacher if you don't have it.", related: ["signup", "changecollege"] },

  { id: "otp", roles: ["all"], title: "I did not get the OTP email", keywords: ["otp", "verification code", "code not", "not received", "didn't get", "didnt get", "no email", "resend", "expired", "spam"],
    answer: "Try this:\n• Check your Spam or Promotions folder.\n• Make sure the email is spelled correctly. If not, click Use a different email.\n• Wait for the timer, then click Resend code.\n• The code lasts 10 minutes and allows 5 tries, then you need a new one.\nIf the page shows the code on screen, email sending is not set up yet and you can type that code.", related: ["signup"] },

  { id: "login", roles: ["all"], title: "How do I log in?", keywords: ["log in", "login", "sign in", "signin", "can't login", "cant login", "cannot login", "wrong password", "teacher account", "student account"],
    answer: "1. Choose your college and enter its code.\n2. On the login page pick the Student or Teacher tab.\n3. Enter your email and password.\nIf it says this is a teacher (or student) account, you are on the wrong tab. Switch tabs and try again.", related: ["forgot", "changecollege"] },

  { id: "forgot", roles: ["all"], title: "I forgot my password", keywords: ["forgot", "reset password", "password lost", "change password", "forget"],
    answer: "1. On the login page click Forgot password?\n2. Enter your account email.\n3. Type the 6-digit code we email you.\n4. Choose a new password.\nYour password is stored safely as a hash, so nobody can read it.", related: ["otp", "login"] },

  { id: "changecollege", roles: ["all"], title: "How do I change my college?", keywords: ["change college", "wrong college", "different college", "switch college"],
    answer: "On the login or sign-up page, click Change next to the college name at the top. Pick another college and enter its code.", related: ["collegecode"] },

  { id: "logout", roles: ["all"], title: "How do I log out?", keywords: ["logout", "log out", "sign out", "signout"],
    answer: "Click the Logout button at the top-right of any dashboard page.", related: ["profile"] },

  { id: "profile", roles: ["all"], title: "Where is my profile?", keywords: ["profile", "my details", "my account", "edit name"],
    answer: "Click Profile at the top-right, next to the Logout button, to see your account details.", go: "/profile" },

  { id: "join", roles: ["student"], title: "How do I join a class?", keywords: ["join class", "join a class", "class code", "enter code", "join subject", "add class", "can't see class", "cant see class", "no class", "joining"],
    answer: "1. Ask your teacher for the class code. Teachers find it on their Subjects page.\n2. Open Classes in the left menu.\n3. Type the code and click Join class.\nYour class then appears as a card. If it says no class found, check the code for typos.", go: "/student/classes", related: ["live", "assignment", "quiz"] },

  { id: "live", roles: ["student"], title: "How do I join a live class?", keywords: ["live class", "join live", "meet", "google meet", "pop up", "popup", "online class", "video", "lecture"],
    answer: "When your teacher goes live, a LIVE NOW pop-up appears on your screen. Click Join live class and Google Meet opens in a new tab. You can also use the Join live class button at the top of the class page while it is live. The pop-up only appears for classes you have joined. If you click Later, the button on the class page is still there.", related: ["join"] },

  { id: "quiz", roles: ["student"], title: "How do I take a quiz?", keywords: ["attempt quiz", "take quiz", "quiz", "mcq", "test", "retake", "quizzes"],
    answer: "Open Quizzes in the left menu (or the Classwork tab inside a class), choose a quiz and click Attempt quiz. Pick one answer for every question and submit. You see your score straight away, and you can retake the quiz to improve it.", go: "/student/quiz-list", related: ["score"] },

  { id: "score", roles: ["student"], title: "Where can I see my marks?", keywords: ["marks", "score", "result", "grade", "grades", "my grades", "percentage", "feedback"],
    answer: "Quiz results show right after you submit. Inside a class, open the My grades tab to see every quiz score and assignment mark. Teacher feedback appears under the assignment once it is graded. An hourglass means it is waiting to be graded.", related: ["assignment", "progress"] },

  { id: "assignment", roles: ["student"], title: "How do I submit an assignment?", keywords: ["submit", "assignment", "turn in", "homework", "hand in", "upload work", "submission"],
    answer: "1. Open your class and go to the Classwork tab.\n2. Click the assignment to open it.\n3. Type your answer. You can also add a link, for example to a Drive file.\n4. Click Turn in.\nYou can only turn in once. Your marks and feedback appear after the teacher grades it.", related: ["score", "deadline"] },

  { id: "deadline", roles: ["student", "teacher"], title: "Where are my deadlines?", keywords: ["deadline", "due date", "due", "upcoming", "calendar", "overdue", "late"],
    answer: "Open Classes in the left menu. The Upcoming deadlines list at the bottom shows every assignment and quiz with the days left. Red means two days or less.", go: { student: "/student/classes", teacher: "/teacher/classes" } },

  { id: "notes", roles: ["all"], title: "How do notes work?", keywords: ["note", "notes", "notebook", "sticky", "class notes", "study notes"],
    answer: "Open a class and click the Notes tab. Teachers can share sticky-note class notes with a title, text and an optional link, and delete them with the ✕. Everyone also has My notebook, a private place per class that only you can see.", related: ["material"] },

  { id: "progress", roles: ["all"], title: "What is the Progress tab?", keywords: ["progress", "circle", "ring", "completion", "how much work", "work done", "tracking", "performance"],
    answer: "The Progress tab shows an animated circle for each student. It fills according to how many assignments and quizzes they have finished out of the total in that class. Teachers see every student. Students see their own circle.", related: ["gradebook"] },

  { id: "comment", roles: ["all"], title: "How do I comment or ask a question?", keywords: ["comment", "ask question", "doubt", "ask teacher", "reply", "discussion"],
    answer: "Open any post in the Stream or Classwork tab by clicking it, then type in the Add a class comment box and press Enter or Send. Everyone in the class can read it.", related: ["notes"] },

  { id: "subjects", roles: ["all"], title: "How do I add subjects and topics?", keywords: ["subject", "subjects", "topic", "topics", "add subject", "add topic"],
    answer: "Open Subjects in the left menu, type a subject name and add it. Then use Add topic on the subject card to add topics under it. Teacher subjects also get their own class code automatically.", go: { student: "/student/subjects", teacher: "/teacher/subjects" }, related: ["material", "classcode"] },

  { id: "material", roles: ["all"], title: "How do I add study material?", keywords: ["material", "study material", "add notes", "upload", "content", "resources", "pdf", "link"],
    answer: "Open Study Material in the left menu, choose the subject and topic, then type or paste your notes. Students use the material to generate summaries and practice questions. Teachers use it to generate quiz questions.", go: { student: "/student/material", teacher: "/teacher/material" }, related: ["summary", "questions"] },

  { id: "summary", roles: ["student"], title: "How do I get a summary?", keywords: ["summary", "summarize", "summarise", "short notes", "revision"],
    answer: "Add your study material first. Then open Summary in the left menu, pick the subject and topic, and generate the summary.", go: "/student/summary", related: ["material"] },

  { id: "questions", roles: ["student"], title: "How do I get practice questions?", keywords: ["practice question", "questions", "generate questions", "practice", "ask me"],
    answer: "Add your study material first. Then open Questions in the left menu, choose the subject and topic, and generate practice questions to revise from.", go: "/student/questions", related: ["material", "quiz"] },

  { id: "createclass", roles: ["teacher"], title: "How do I create a class?", keywords: ["create class", "new class", "make class", "add class", "start class", "create a class"],
    answer: "Open Classes in the left menu, type a class name and section, and click Create class. Every subject you add also gets a class automatically. Open the class to post announcements, work and notes.", go: "/teacher/classes", related: ["classcode", "post"] },

  { id: "classcode", roles: ["teacher"], title: "Where is the class code?", keywords: ["class code", "code of class", "share code", "invite", "students join", "where is code", "get code", "my code"],
    answer: "Your Subjects page shows a Class code on every subject card, with a Copy button. The Classes page and the top of each class show it too. Share it with your students. They enter it under Classes to join.", go: "/teacher/subjects", related: ["createclass"] },

  { id: "golive", roles: ["teacher"], title: "How do I start a live class?", keywords: ["live class", "go live", "start live", "meet", "google meet", "online class", "video class", "start class", "lecture"],
    answer: "1. Open your Dashboard and find Live classes.\n2. Click Start live class beside the subject. Google Meet opens in a new tab.\n3. Copy the meeting link from the address bar.\n4. Paste it into the box and click Go live.\nStudents in that class get a Join live class pop-up. Click End class when you finish. You need a Google account to host a Meet.", go: "/teacher", related: ["classcode"] },

  { id: "post", roles: ["teacher"], title: "How do I post work or announcements?", keywords: ["post", "announcement", "announce", "assignment", "give homework", "add work", "classwork", "share material"],
    answer: "Open a class. In the Stream or Classwork tab use the buttons at the top: Announcement, Material, Assignment or Quiz. Fill in the details (and a due date for assignments) and click Post.", related: ["grade", "attach"] },

  { id: "quizmake", roles: ["teacher"], title: "How do I create a quiz?", keywords: ["create quiz", "make quiz", "new quiz", "generate quiz", "generate from material", "manual quiz", "manually", "add questions", "build quiz"],
    answer: "Open Create Quiz in the left menu. You have two tabs:\n• Generate from material: pick a subject and material, and StudyMate makes the questions.\n• Create manually: choose subject and topic, type each question, add 4 options and tick the right one. Use + Add question for more.\nSave it, then find it under My Quizzes.", go: "/teacher/create-quiz", related: ["attach"] },

  { id: "attach", roles: ["teacher"], title: "How do I give a quiz to a class?", keywords: ["attach quiz", "assign quiz", "give quiz", "quiz to class", "send quiz", "share quiz", "add quiz to class"],
    answer: "Open the class, click the Quiz button in the Stream or Classwork tab, choose one of your saved quizzes, add a due date and Post. Students then see it in Classwork and can attempt it. Create the quiz first if the list is empty.", related: ["quizmake"] },

  { id: "grade", roles: ["teacher"], title: "How do I grade assignments?", keywords: ["grade", "grading", "marks", "give marks", "feedback", "check assignment", "evaluate", "review work", "submissions"],
    answer: "Open the class, go to Classwork and click the assignment. Each student's submission is listed. Type the marks and feedback, then click Save. The student sees them straight away.", related: ["plagiarism", "gradebook"] },

  { id: "plagiarism", roles: ["teacher"], title: "What does the similarity warning mean?", keywords: ["plagiarism", "similar", "copied", "copy", "originality", "cheat", "warning", "looks original"],
    answer: "StudyMate compares each submission with the others in the same assignment. If more than half of the words match, you see a warning with the other student's name. It is a helpful hint, not proof, so read both answers before deciding.", related: ["grade"] },

  { id: "gradebook", roles: ["teacher"], title: "Where is the gradebook?", keywords: ["gradebook", "all marks", "all grades", "report", "student marks", "table", "results of students"],
    answer: "Open a class and click the Gradebook tab. It lists every student against every assignment and quiz with their marks. A dash means not done yet and an hourglass means waiting to be graded.", related: ["progress"] },

  { id: "people", roles: ["teacher"], title: "How do I see my students?", keywords: ["students", "people", "who joined", "student list", "members", "emails"],
    answer: "Open the class and click the People tab. It shows every student who joined, with their email. Students appear after they join using your class code.", related: ["classcode"] },

  { id: "storage", roles: ["all"], title: "Where is my data saved?", keywords: ["data", "saved", "storage", "lost", "disappeared", "other device", "phone", "different browser", "sync", "clear", "delete data", "incognito"],
    answer: "For now everything is saved inside your own browser on this device. That means:\n• A teacher and student must use the same browser and device to see each other's data.\n• Clearing your browser data, or using incognito mode, removes it.\n• Another device starts empty.\nA real online database is needed to share data between devices.", related: ["join"] },

  { id: "mobile", roles: ["all"], title: "Does it work on a phone?", keywords: ["mobile", "phone", "android", "iphone", "tablet", "app"],
    answer: "Yes. The website adjusts to phone screens. Open it in your phone browser. There is no separate app yet." },

  { id: "dark", roles: ["all"], title: "Can I use dark mode?", keywords: ["dark mode", "dark", "theme", "colors", "colours", "light mode", "night"],
    answer: "StudyMate follows your device. If your phone or computer is set to dark mode, StudyMate switches to its dark theme automatically." },

  { id: "bug", roles: ["all"], title: "Something is not working", keywords: ["error", "bug", "not working", "broken", "blank", "stuck", "problem", "issue", "crash", "white screen", "doesn't work", "doesnt work"],
    answer: "Try these quick fixes:\n• Refresh the page (Ctrl + Shift + R).\n• Log out and log in again.\n• Make sure you are on the right tab (Student or Teacher).\n• Check that you joined the class with the correct code.\nIf it still fails, tell your teacher or project owner exactly what you clicked and what you saw.", related: ["storage"] },
  { id: "notifications", roles: ["all"], title: "What are the notifications?", keywords: ["notification", "notifications", "bell", "alert", "alerts", "reminder"],
    answer: "The 🔔 bell at the top-right tells you about new posts, assignments and quizzes, graded work, new student joins and live classes starting. A red number shows how many are unread. Click Mark all read to clear them. Email alerts are not available yet.", related: ["live"] },

  { id: "leaderboard", roles: ["all"], title: "How do points and badges work?", keywords: ["leaderboard", "points", "badge", "badges", "rank", "top of the class", "streak", "streaks", "achievement"],
    answer: "Open a class and click Leaderboard. You earn your best score on each quiz, plus 20 points for each assignment turned in and up to 30 more for its marks. Badges include Top of the class, First quiz, Perfect score, a 3-day streak and All work done.", related: ["progress", "insights"] },

  { id: "timedquiz", roles: ["all"], title: "How do timed quizzes work?", keywords: ["timed quiz", "time limit", "timer", "countdown", "tab switch", "left the tab", "anti cheat", "shuffle", "auto submit"],
    answer: "Teachers can set a time limit when they post a quiz to a class. Students then see a countdown, and the quiz submits itself at 00:00. Questions and options are shuffled every attempt. If a student leaves the quiz tab, they get a warning and the teacher sees the number of tab switches.", related: ["quiz", "analytics"] },

  { id: "calendar", roles: ["all"], title: "Where is the calendar?", keywords: ["calendar", "month view", "google calendar", "add to calendar", "schedule", "timetable"],
    answer: "Open Calendar in the left menu. It shows every deadline and live class of your classes on a month grid. Click a day to see its items, and use Add to Google Calendar to copy a deadline into your own calendar.", go: { student: "/student/calendar", teacher: "/teacher/calendar" }, related: ["deadline"] },

  { id: "timer", roles: ["student"], title: "What is the Study Timer?", keywords: ["study timer", "pomodoro", "focus", "break", "daily goal", "study streak", "timer"],
    answer: "Study Timer is a Pomodoro timer: 25 minutes of focus, then a 5 or 15 minute break. Every finished focus session counts toward a 60-minute daily goal and your daily streak, and the page shows your last 7 days.", go: "/student/timer", related: ["insights"] },

  { id: "flashcards", roles: ["student"], title: "How do flashcards work?", keywords: ["flashcard", "flashcards", "flash card", "cards", "memorise", "memorize", "revise cards"],
    answer: "Open Flashcards, choose one of your study materials and click Make flashcards. StudyMate turns your notes into question cards and fill-in-the-blank cards. Tap a card to flip it, then choose Got it or Review again. Longer, clearer sentences in your notes make better cards.", go: "/student/flashcards", related: ["material"] },

  { id: "insights", roles: ["student"], title: "What are My Insights?", keywords: ["insights", "weak topic", "weak topics", "weak area", "what to revise", "improve", "strong topics", "report"],
    answer: "My Insights looks at your quiz results. It lists weak topics (under 60% average) with buttons to revise and retake, shows your strong topics, your badges, your activity streak and your recent scores.", go: "/student/insights", related: ["leaderboard"] },

  { id: "attendance", roles: ["all"], title: "How is attendance counted?", keywords: ["attendance", "present", "absent", "who joined", "joined live", "attendance percentage"],
    answer: "Attendance is recorded when a student clicks Join live class, from the pop-up or from the class page. Open a class and click Attendance. Teachers see a table of every live session with a percentage for each student and can export it. Students see their own record.", related: ["export", "golive"] },

  { id: "analytics", roles: ["teacher"], title: "How do I see quiz analytics?", keywords: ["analytics", "quiz analysis", "average score", "hardest question", "which question", "wrong answers", "quiz results of students", "statistics"],
    answer: "Open the class, go to Classwork and click a quiz. You see how many students attempted it, the average, highest and lowest score, each student's result, and the percentage who got each question right. Questions under 50% are marked hard.", related: ["timedquiz", "grade"] },

  { id: "attachments", roles: ["all"], title: "Can I attach files?", keywords: ["attach", "attachment", "upload file", "file upload", "pdf", "image", "photo", "document"],
    answer: "Teachers can attach files (up to 1 MB each) when posting an announcement, material or assignment. Students click a file to download it. Files are stored in your browser for now, so for large files share a Drive link instead.", related: ["post", "storage"] },

  { id: "export", roles: ["teacher"], title: "How do I export marks?", keywords: ["export", "excel", "csv", "download marks", "print", "pdf report", "save as pdf", "spreadsheet"],
    answer: "In a class, open Gradebook or Attendance and click Export Excel (CSV). It downloads a file that opens in Excel or Google Sheets. In Gradebook you can also click Print / Save as PDF.", related: ["gradebook", "attendance"] },

  { id: "questionbank", roles: ["teacher"], title: "What is the Question Bank?", keywords: ["question bank", "saved questions", "reuse questions", "bank"],
    answer: "Question Bank stores questions you can reuse. Every manual quiz you save adds its questions automatically, and you can add more by hand. When you create a manual quiz, click Add from question bank, tick the questions you want and add them.", go: "/teacher/question-bank", related: ["quizmake"] },

  { id: "latepenalty", roles: ["teacher"], title: "How do late penalties and rubrics work?", keywords: ["late penalty", "late submission", "rubric", "criteria", "deadline penalty", "marks drop", "late work"],
    answer: "When you create an assignment, set a Late penalty (% of the marks per day late) and optionally a rubric, one line per criterion like Content:10. When you grade, StudyMate shows how many days late the work was, subtracts the penalty automatically and adds up the rubric marks.", related: ["grade", "post"] },

  { id: "admin", roles: ["all"], title: "What does a college admin do?", keywords: ["admin", "college admin", "approve teacher", "pending", "approval", "suspend", "manage users"],
    answer: "A college admin signs up with the Admin role and the admin key for their college. They approve new teachers (teachers wait for approval once a college has an admin), suspend or remove accounts, and see college-wide numbers. If your teacher account says it is waiting for approval, ask your admin to approve it.", related: ["login"] },

  { id: "photo", roles: ["all"], title: "How do I change my photo or name?", keywords: ["profile photo", "profile picture", "avatar", "change name", "edit profile", "upload photo", "picture"],
    answer: "Click Profile at the top-right. You can upload a photo, change your name and save. Your photo then shows beside Profile in the header.", go: "/profile", related: ["profile"] },

];

export const STARTERS = {
  student: ["join", "live", "quiz", "assignment", "score"],
  teacher: ["createclass", "golive", "quizmake", "grade", "classcode"],
  guest: ["signup", "collegecode", "otp", "login", "what"],
};

const STOP = new Set("a an the is are am to of in on for how do does i my me can you it and or what where when why this that with".split(" "));
const tokens = (t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w));

const visible = (topic, role) => role === "guest" || topic.roles.includes("all") || topic.roles.includes(role);
export const topicById = (id) => TOPICS.find((t) => t.id === id);

export function starterTopics(role) {
  return (STARTERS[role] || STARTERS.guest).map(topicById).filter(Boolean);
}

export function answerFor(input, role) {
  const q = input.toLowerCase().trim();

  if (/^(hi|hii|hello|hey|yo|hola)\b/.test(q)) {
    return { text: "Hi! 👋 I'm the StudyMate helper. Ask me anything about using StudyMate, or tap a question below.", chips: starterTopics(role) };
  }
  if (/\b(thanks|thank you|thx|ty)\b/.test(q)) {
    return { text: "You're welcome! Ask me anything else about StudyMate whenever you like. 🙂", chips: [] };
  }

  const words = tokens(input);
  const scored = TOPICS.filter((t) => visible(t, role))
    .map((topic) => {
      let score = 0;
      topic.keywords.forEach((k) => { if (q.includes(k)) score += 3; });
      words.forEach((w) => {
        if (topic.keywords.some((k) => k.split(" ").includes(w))) score += 1;
        if (topic.title.toLowerCase().includes(w)) score += 1;
      });
      return { topic, score };
    })
    .sort((a, b) => b.score - a.score);

  if (scored[0] && scored[0].score >= 3) {
    const t = scored[0].topic;
    return { text: t.answer, go: t.go, chips: (t.related || []).map(topicById).filter(Boolean) };
  }

  const guesses = scored.filter((s) => s.score > 0).slice(0, 3).map((s) => s.topic);
  return {
    text: "I'm not fully sure what you mean. Did you want one of these? You can also try rephrasing with words like join, quiz, live class, grade or notes.",
    chips: guesses.length ? guesses : starterTopics(role),
  };
}
