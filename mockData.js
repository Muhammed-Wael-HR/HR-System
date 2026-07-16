// قاعدة بيانات الموارد البشرية والعمالة المحدثة - المرحلة الخامسة (NovaHR)

window.initialDepartments = ["مالية", "إدارية", "آي تي", "تنفيذية", "فنية", "عمالة"];

window.initialBranches = {
  "مالية": ["الحسابات العامة", "الخزينة والتدفقات", "المراجعة الداخلية", "الأجور والرواتب"],
  "إدارية": ["الموارد البشرية", "الشؤون القانونية", "العلاقات العامة", "الخدمات المعاونة"],
  "آي تي": ["الدعم الفني", "تطوير البرمجيات", "إدارة الشبكات", "أمن المعلومات"],
  "تنفيذية": ["إدارة العمليات", "الجودة الشاملة", "التطوير المؤسسي"],
  "فنية": ["التصميم الهندسي", "التخطيط الفني", "المكتب الفني", "الدراسات والتقديرات"],
  "عمالة": ["عمال تشغيل", "فنيو صيانة", "سائقون وخدمات نقل"]
};

window.initialContractingDivisions = ["مشاريع الطرق", "مشاريع الإنشاءات", "أعمال الخرسانة", "شعبة التشطيبات", "أعمال البنية التحتية"];

// المستخدمون الافتراضيون (يدعم كلاً من المسؤولين والمشرفين)
window.initialUsers = [
  {
    id: "USR001",
    name: "أحمد عبد السلام",
    email: "admin@novahr.com",
    password: "admin123",
    role: "Admin", // مسؤول عام كامل الصلاحيات
    permissions: ["dashboard", "employees", "attendance", "leaves", "leave-settings", "projects", "perf-rewards", "insurance", "housing", "admin"],
    allowedProjects: [] // يرى جميع المشاريع تلقائياً
  },
  {
    id: "MOD001",
    name: "مهاب طارق الشيمي",
    email: "moderator1@novahr.com",
    password: "123",
    role: "Moderator", // مشرف بصلاحيات ومشاريع مقيدة
    permissions: ["employees", "leaves", "leave-settings", "perf-rewards"],
    allowedProjects: ["PRJ001"] // مسؤول عن برج النخيل فقط
  },
  {
    id: "MOD002",
    name: "هدى سليمان منصور",
    email: "moderator2@novahr.com",
    password: "123",
    role: "Moderator",
    permissions: ["projects", "perf-rewards", "attendance"],
    allowedProjects: ["PRJ002"] // مسؤولة عن طريق الساحل فقط
  }
];

window.initialProjects = [
  {
    id: "PRJ001",
    name: "برج النخيل الإنشائي",
    description: "أعمال صب الخرسانات والتشطيبات لبرج النخيل الإداري.",
    costCenter: "CC-101-BLD",
    allowanceRate: 15,
    assignedEmployees: ["EMP003", "EMP005"],
    weeklySchedule: {
      saturday: { checkIn: "08:00", checkOut: "17:00", note: "" },
      sunday: { checkIn: "08:00", checkOut: "17:00", note: "" },
      monday: { checkIn: "08:00", checkOut: "17:00", note: "" },
      tuesday: { checkIn: "08:00", checkOut: "17:00", note: "" },
      wednesday: { checkIn: "08:00", checkOut: "17:00", note: "" },
      thursday: { checkIn: "08:00", checkOut: "14:00", note: "نصف يوم" },
      friday: { checkIn: "", checkOut: "", note: "إجازة أسبوعية" }
    },
    memoFileName: "مذكرة_مواعيد_برج_النخيل_معتمدة.pdf",
    status: "Active"
  },
  {
    id: "PRJ002",
    name: "طريق الساحل الدولي الجديد",
    description: "أعمال رصف وتوسعة القطاع الغربي لطريق الساحل الدولي.",
    costCenter: "CC-202-RDS",
    allowanceRate: 20,
    isRemote: true,
    assignedEmployees: ["EMP001", "EMP007"],
    weeklySchedule: {
      saturday: { checkIn: "07:30", checkOut: "16:30", note: "" },
      sunday: { checkIn: "07:30", checkOut: "16:30", note: "" },
      monday: { checkIn: "07:30", checkOut: "16:30", note: "" },
      tuesday: { checkIn: "07:30", checkOut: "16:30", note: "" },
      wednesday: { checkIn: "07:30", checkOut: "16:30", note: "" },
      thursday: { checkIn: "07:30", checkOut: "13:30", note: "نصف يوم" },
      friday: { checkIn: "", checkOut: "", note: "إجازة أسبوعية" }
    },
    memoFileName: "مذكرة_أوقات_طريق_الساحل_2026.pdf",
    status: "Active"
  },
  {
    id: "PRJ003",
    name: "مجمع المدارس التعليمي",
    description: "بناء وتشييد مجمع المدارس التجريبية بالمنطقة الثالثة.",
    costCenter: "CC-303-SCH",
    allowanceRate: 10,
    assignedEmployees: [],
    weeklySchedule: {
      saturday: { checkIn: "08:30", checkOut: "16:00", note: "" },
      sunday: { checkIn: "08:30", checkOut: "16:00", note: "" },
      monday: { checkIn: "08:30", checkOut: "16:00", note: "" },
      tuesday: { checkIn: "08:30", checkOut: "16:00", note: "" },
      wednesday: { checkIn: "08:30", checkOut: "16:00", note: "" },
      thursday: { checkIn: "08:30", checkOut: "14:00", note: "نصف يوم" },
      friday: { checkIn: "", checkOut: "", note: "إجازة أسبوعية" }
    },
    memoFileName: "",
    status: "Paused"
  }
];

window.initialEmployees = [
  {
    id: "EMP001",
    name: "أحمد محمود عبد العزيز",
    title: "مدير تقنية المعلومات (CTO)",
    employmentType: "Staff",
    department: "آي تي",
    branch: "تطوير البرمجيات",
    contractingDivision: "أعمال البنية التحتية",
    email: "a.mahmoud@novahr.com",
    phone: "01012345678",
    salaryType: "monthly",
    salary: 15000,
    dailyWage: 0,
    transportAllowance: 800,
    hireDate: "2024-01-15",
    age: 38,
    yearsOfService: 2, // تُحسب تلقائياً في app.js
    status: "Active",
    leaveBalance: {
      annual: 18, sick: 10, emergency: 5, comp: 4, publicHoliday: 2, unpaid: 0
    },
    carriedOverLeaves: 6,
    leaveStats: {
      monthAdded: 1.75, monthConsumed: 0, yearConsumed: 3
    },
    onboardingDocs: {
      birthCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "birth_cert_ahmed.pdf" },
      idCopy: { status: "Submitted", expiryDate: "2028-11-20", renewalDate: "2028-11-20", fileName: "national_id_ahmed.png" },
      criminalRecord: { status: "Submitted", expiryDate: "2026-09-01", renewalDate: "2026-09-01", fileName: "criminal_record.pdf" },
      graduationCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "graduation_cert.pdf" },
      laborCard: { status: "Submitted", expiryDate: "2029-05-10", renewalDate: "2029-05-10", fileName: "labor_card.pdf" },
      photos: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "photo.jpg" },
      insurancePrintout: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "insurance_print.pdf" },
      militaryCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "military_cert.pdf" },
      syndicateCard: { status: "Submitted", expiryDate: "2027-01-01", renewalDate: "2027-01-01", fileName: "syndicate_card.pdf" },
      professionalLicense: { status: "N/A", expiryDate: "", renewalDate: "" },
      skillCert: { status: "N/A", expiryDate: "", renewalDate: "" },
      driverLicense: { status: "N/A", expiryDate: "", renewalDate: "" },
      medical111: { status: "Submitted", expiryDate: "2028-06-15", renewalDate: "2028-06-15", fileName: "medical_111.pdf" },
      experienceCerts: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "exp_certificate.pdf" }
    },
    kpis: {
      average: 94, quality: 95, productivity: 92, attendance: 98, cooperation: 93,
      punctuality: 96, problemSolving: 94, communication: 92, taskCompletion: 95, safety: 98
    },
    performanceReviews: [
      { date: "2026-03-31", reviewer: "المدير العام", score: 94, notes: "أداء متميز وقيادة ممتازة للفريق التقني." }
    ],
    attendanceLogs: [
      { date: "2026-07-09", checkIn: "08:45", checkOut: "17:00", status: "On-Time" },
      { date: "2026-07-08", checkIn: "08:55", checkOut: "17:15", status: "On-Time" }
    ],
    penalties: [],
    rewards: [
      { id: "REW1", date: "2026-05-10", type: "مكافأة أداء استثنائية", amount: 1500, reason: "إطلاق التحديث الجديد قبل الموعد المحدد." }
    ],
    customFieldsData: {} // لتخزين الحقول المخصصة الديناميكية
  },
  {
    id: "EMP002",
    name: "سارة علي الشريف",
    title: "مهندسة برمجيات أولى (Senior Frontend)",
    employmentType: "Staff",
    department: "آي تي",
    branch: "تطوير البرمجيات",
    contractingDivision: "أعمال البنية التحتية",
    email: "s.ali@novahr.com",
    phone: "01198765432",
    salaryType: "monthly",
    salary: 11000,
    dailyWage: 0,
    transportAllowance: 500,
    hireDate: "2024-06-01",
    age: 29,
    yearsOfService: 2,
    status: "Active",
    leaveBalance: {
      annual: 14, sick: 8, emergency: 4, comp: 2, publicHoliday: 1, unpaid: 0
    },
    carriedOverLeaves: 4,
    leaveStats: {
      monthAdded: 1.75, monthConsumed: 2, yearConsumed: 7
    },
    onboardingDocs: {
      birthCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "birth_sara.pdf" },
      idCopy: { status: "Submitted", expiryDate: "2027-04-12", renewalDate: "2027-04-12", fileName: "id_sara.jpg" },
      criminalRecord: { status: "Submitted", expiryDate: "2026-08-15", renewalDate: "2026-08-15", fileName: "criminal_sara.pdf" },
      graduationCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "grad_sara.pdf" },
      laborCard: { status: "Pending", expiryDate: "", renewalDate: "" },
      photos: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "photos_sara.jpg" },
      insurancePrintout: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "insurance_sara.pdf" },
      militaryCert: { status: "N/A", expiryDate: "", renewalDate: "" },
      syndicateCard: { status: "Submitted", expiryDate: "2026-12-31", renewalDate: "2026-12-31", fileName: "syndicate_sara.pdf" },
      professionalLicense: { status: "N/A", expiryDate: "", renewalDate: "" },
      skillCert: { status: "N/A", expiryDate: "", renewalDate: "" },
      driverLicense: { status: "N/A", expiryDate: "", renewalDate: "" },
      medical111: { status: "Submitted", expiryDate: "2027-09-10", renewalDate: "2027-09-10", fileName: "medical_111_sara.pdf" },
      experienceCerts: { status: "Pending", expiryDate: "", renewalDate: "" }
    },
    kpis: {
      average: 89, quality: 92, productivity: 87, attendance: 90, cooperation: 88,
      punctuality: 85, problemSolving: 92, communication: 90, taskCompletion: 88, safety: 90
    },
    performanceReviews: [],
    attendanceLogs: [],
    penalties: [],
    rewards: [],
    customFieldsData: {}
  },
  {
    id: "EMP003",
    name: "محمد حسن الجيار",
    title: "رئيس قسم المحاسبة",
    employmentType: "Staff",
    department: "مالية",
    branch: "الحسابات العامة",
    contractingDivision: "مشاريع الإنشاءات",
    email: "m.hassan@novahr.com",
    phone: "01234567890",
    salaryType: "monthly",
    salary: 9500,
    dailyWage: 0,
    transportAllowance: 400,
    hireDate: "2013-09-10",
    age: 46,
    yearsOfService: 13,
    status: "Active",
    leaveBalance: {
      annual: 22, sick: 12, emergency: 6, comp: 6, publicHoliday: 3, unpaid: 0
    },
    carriedOverLeaves: 8,
    leaveStats: {
      monthAdded: 2.5, monthConsumed: 1, yearConsumed: 8
    },
    onboardingDocs: {
      birthCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "birth_m.pdf" },
      idCopy: { status: "Submitted", expiryDate: "2029-10-05", renewalDate: "2029-10-05", fileName: "id_m.jpg" },
      criminalRecord: { status: "Submitted", expiryDate: "2026-08-01", renewalDate: "2026-08-01", fileName: "criminal_m.pdf" },
      graduationCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "grad_m.pdf" },
      laborCard: { status: "Submitted", expiryDate: "2028-09-01", renewalDate: "2028-09-01", fileName: "labor_m.pdf" },
      photos: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "photos_m.jpg" },
      insurancePrintout: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "insurance_m.pdf" },
      militaryCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "military_m.pdf" },
      syndicateCard: { status: "Submitted", expiryDate: "2026-12-31", renewalDate: "2026-12-31", fileName: "syndicate_m.pdf" },
      professionalLicense: { status: "N/A", expiryDate: "", renewalDate: "" },
      skillCert: { status: "N/A", expiryDate: "", renewalDate: "" },
      driverLicense: { status: "N/A", expiryDate: "", renewalDate: "" },
      medical111: { status: "Submitted", expiryDate: "2027-05-15", renewalDate: "2027-05-15", fileName: "medical111_m.pdf" },
      experienceCerts: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "exp_m.pdf" }
    },
    kpis: {
      average: 96, quality: 98, productivity: 95, attendance: 96, cooperation: 95,
      punctuality: 98, problemSolving: 92, communication: 96, taskCompletion: 98, safety: 95
    },
    performanceReviews: [],
    attendanceLogs: [],
    penalties: [],
    rewards: [],
    customFieldsData: {}
  },
  {
    id: "EMP007",
    name: "إبراهيم سعيد خلف",
    title: "فني حدادة تسليح",
    employmentType: "Labor",
    department: "عمالة",
    branch: "عمال تشغيل",
    contractingDivision: "أعمال الخرسانة",
    email: "i.saeed@novahr.com",
    phone: "01544332211",
    salaryType: "daily",
    salary: 5200,
    dailyWage: 200,
    transportAllowance: 600,
    hireDate: "2025-03-01",
    age: 33,
    yearsOfService: 1,
    status: "Active",
    leaveBalance: {
      annual: 0, sick: 0, emergency: 0, comp: 0, publicHoliday: 0, unpaid: 0
    },
    carriedOverLeaves: 0,
    leaveStats: {
      monthAdded: 0, monthConsumed: 0, yearConsumed: 0
    },
    onboardingDocs: {
      birthCert: { status: "Submitted", expiryDate: "", renewalDate: "", fileName: "birth_ibrahim.pdf" },
      idCopy: { status: "Submitted", expiryDate: "2026-06-10", renewalDate: "2026-06-10", fileName: "id_ibrahim.png" },
      criminalRecord: { status: "Pending", expiryDate: "", renewalDate: "" }
    },
    kpis: {
      average: 82, quality: 85, productivity: 80, attendance: 85, cooperation: 80,
      punctuality: 80, problemSolving: 78, communication: 80, taskCompletion: 82, safety: 85
    },
    performanceReviews: [],
    attendanceLogs: [],
    penalties: [],
    rewards: [],
    customFieldsData: {}
  }
];

window.initialLeaves = [
  {
    id: "LEV001",
    employeeId: "EMP002",
    employeeName: "سارة علي الشريف",
    type: "annual",
    startDate: "2026-07-15",
    endDate: "2026-07-18",
    days: 4,
    reason: "إجازة عائلية قصيرة السفر",
    status: "Pending"
  },
  {
    id: "LEV002",
    employeeId: "EMP001",
    employeeName: "أحمد محمود عبد العزيز",
    type: "comp",
    startDate: "2026-08-01",
    endDate: "2026-08-02",
    days: 2,
    reason: "طلب إجازة بدل راحة عن عمل يوم الجمعة",
    status: "Approved"
  }
];

window.initialIncidents = [
  {
    id: "INC001",
    employeeId: "EMP001",
    employeeName: "أحمد محمود عبد العزيز",
    type: "reward",
    date: "2026-05-10",
    value: 1500,
    reason: "إطلاق التحديث الجديد قبل الموعد المحدد."
  }
];
