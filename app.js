// منطق العمل والتحكم البرمجي الشامل لنظام NovaHR - الإصدار الرابع الشامل والمصحح

// 1. إدارة البيانات وحالة النظام (State Management)
let employees = [];
let leaves = [];
let activities = [];
let projects = [];
let incidents = [];
let users = []; // كائن موحد للمستخدمين (مسؤولين ومشرفين)

let departments = [];
let branches = {};
let contractingDivisions = [];
let customFields = []; // الحقول المخصصة الديناميكية

// مسميات العناوين الافتراضية للواجهة
const defaultHeaders = {
  "brand-name": "NovaHR",
  "dashboard": "لوحة التحكم",
  "employees": "سجل الموظفين",
  "attendance": "الحضور والانصراف",
  "leaves": "طلب الإجازات",
  "projects": "المشاريع ومراكز التكلفة",
  "disciplinary": "الجزاءات والمكافآت",
  "emp-btn": "تعيين موظف/عامل جديد",
  "th-id": "الرقم الوظيفي",
  "th-name": "الموظف / العامل",
  "th-title": "المسمى الوظيفي",
  "th-type": "نوع التوظيف",
  "th-dept": "القسم والفروع",
  "th-contracting": "قسم المقاولات",
  "th-salary": "الراتب الأساسي / اليومية",
  "th-status": "الحالة"
};

let customHeaders = {};

let currentUser = null; // المستخدم الحالي المسجل دخوله
let currentTheme = 'dark';
let selectedDate = new Date().toISOString().split('T')[0];

// تبويب سجل الموظفين الحالي (dir: دليل الموظفين، docs: متابعة المستندات)
let currentEmployeeTab = 'dir'; 

// قائمة المستندات الكاملة للموظف (14 مستند)
const staffDocsList = {
  birthCert: "أصل شهادة الميلاد",
  graduationCert: "أصل المؤهل الدراسي",
  criminalRecord: "صحيفة الحالة الجنائية (الفيش والتشبيه)",
  laborCard: "كعب العمل (مكتب القوى العاملة)",
  photos: "عدد 8 صور شخصية",
  insurancePrintout: "برنت تأميني موضح به الموقف التأميني",
  militaryCert: "شهادة المعاملة العسكرية (الموقف من التجنيد)",
  syndicateCard: "كارنية النقابة (مهندس/محاسب/محامي)",
  professionalLicense: "كارنيه مزاولة المهنة",
  skillCert: "شهادة قياس مستوى المهارة",
  driverLicense: "رخصة القيادة المهنية (سائق)",
  medical111: "الكشف الطبي الابتدائي (استمارة 111)",
  experienceCerts: "شهادات الخبرة السابقة",
  idCopy: "صورة بطاقة الرقم القومي"
};

// قائمة مستندات العمال (3 مستندات فقط)
const laborDocsList = {
  birthCert: "شهادة الميلاد",
  idCopy: "صورة بطاقة الرقم القومي",
  criminalRecord: "صحيفة الحالة الجنائية (الفيش والتشبيه)"
};

// دالة البدء الرئيسية عند تحميل الصفحة
window.addEventListener('DOMContentLoaded', () => {
  initData();
  initTheme();
  setupSidebarClickClose();
  setupDropdownCloseListener();
  
  // ضبط حقول التواريخ الافتراضية
  const dateInput1 = document.getElementById('emp-hire-date');
  const dateInput2 = document.getElementById('attendance-filter-date');
  const dateInput3 = document.getElementById('leave-start');
  const dateInput4 = document.getElementById('leave-end');
  
  if (dateInput1) dateInput1.value = selectedDate;
  if (dateInput2) dateInput2.value = selectedDate;
  if (dateInput3) dateInput3.value = selectedDate;
  if (dateInput4) dateInput4.value = selectedDate;
  
  // تحميل ميزة تذكرني
  loadRememberMe();

  // التحقق من حالة الجلسة وتحديث الواجهة
  checkLoginSession();
  
  lucide.createIcons();
});

// تهيئة البيانات من localStorage أو استخدام البيانات الافتراضية
function initData() {
  const localEmployees = localStorage.getItem('novahr_employees');
  const localLeaves = localStorage.getItem('novahr_leaves');
  const localActivities = localStorage.getItem('novahr_activities');
  const localProjects = localStorage.getItem('novahr_projects');
  const localIncidents = localStorage.getItem('novahr_incidents');
  const localUsers = localStorage.getItem('novahr_users');
  const localHeaders = localStorage.getItem('novahr_custom_headers');
  const localCustomFields = localStorage.getItem('novahr_custom_fields');
  
  const localDepts = localStorage.getItem('novahr_depts');
  const localBranches = localStorage.getItem('novahr_branches');
  const localContracting = localStorage.getItem('novahr_contracting');

  if (localDepts) departments = JSON.parse(localDepts);
  else {
    departments = window.initialDepartments || [];
    localStorage.setItem('novahr_depts', JSON.stringify(departments));
  }

  if (localBranches) branches = JSON.parse(localBranches);
  else {
    branches = window.initialBranches || {};
    localStorage.setItem('novahr_branches', JSON.stringify(branches));
  }

  if (localContracting) contractingDivisions = JSON.parse(localContracting);
  else {
    contractingDivisions = window.initialContractingDivisions || [];
    localStorage.setItem('novahr_contracting', JSON.stringify(contractingDivisions));
  }

  if (localEmployees) employees = JSON.parse(localEmployees);
  else {
    employees = window.initialEmployees || [];
    localStorage.setItem('novahr_employees', JSON.stringify(employees));
  }

  if (localLeaves) leaves = JSON.parse(localLeaves);
  else {
    leaves = window.initialLeaves || [];
    localStorage.setItem('novahr_leaves', JSON.stringify(leaves));
  }

  if (localProjects) projects = JSON.parse(localProjects);
  else {
    projects = window.initialProjects || [];
    localStorage.setItem('novahr_projects', JSON.stringify(projects));
  }

  if (localIncidents) incidents = JSON.parse(localIncidents);
  else {
    incidents = window.initialIncidents || [];
    localStorage.setItem('novahr_incidents', JSON.stringify(incidents));
  }

  if (localUsers) users = JSON.parse(localUsers);
  else {
    users = window.initialUsers || [];
    localStorage.setItem('novahr_users', JSON.stringify(users));
  }

  if (localCustomFields) customFields = JSON.parse(localCustomFields);
  else {
    customFields = [];
    localStorage.setItem('novahr_custom_fields', JSON.stringify(customFields));
  }

  if (localHeaders) customHeaders = JSON.parse(localHeaders);
  else {
    customHeaders = { ...defaultHeaders };
    localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));
  }

  if (localActivities) activities = JSON.parse(localActivities);
  else {
    activities = [
      { id: "ACT1", type: "success", text: "تم تهيئة نظام ومقاولات الـ HR بنجاح اليوم.", time: "منذ ساعة" }
    ];
    localStorage.setItem('novahr_activities', JSON.stringify(activities));
  }

  // تطبيق الهوية والشعار المخصص
  applySystemLogoAndName();
  applyCustomHeaders();
}

// حفظ التغييرات وتحديث شاشات العرض
function saveAndRefresh() {
  localStorage.setItem('novahr_employees', JSON.stringify(employees));
  localStorage.setItem('novahr_leaves', JSON.stringify(leaves));
  localStorage.setItem('novahr_activities', JSON.stringify(activities));
  localStorage.setItem('novahr_projects', JSON.stringify(projects));
  localStorage.setItem('novahr_incidents', JSON.stringify(incidents));
  localStorage.setItem('novahr_users', JSON.stringify(users));
  localStorage.setItem('novahr_custom_fields', JSON.stringify(customFields));
  
  localStorage.setItem('novahr_depts', JSON.stringify(departments));
  localStorage.setItem('novahr_branches', JSON.stringify(branches));
  localStorage.setItem('novahr_contracting', JSON.stringify(contractingDivisions));
  
  applySystemLogoAndName();
  applyCustomHeaders();
  setupDropdowns();
  
  // تحديث التبويب النشط حالياً
  const activeTabItem = document.querySelector('.menu-item.active');
  const activeTab = activeTabItem ? activeTabItem.id.replace('tab-btn-', '') : 'dashboard';
  renderTabContent(activeTab);
  
  renderNotificationsList();
  
  lucide.createIcons();
}

// تهيئة القوائم المنسدلة واستمارات التسجيل ديناميكياً
function setupDropdowns() {
  // تصفية الموظفين المتاحين للمشرف بناءً على المشروع
  const activeEmployees = employees.filter(emp => emp.status === 'Active' || emp.status === 'Onboarding');
  const visibleEmployees = currentUser && currentUser.role === 'Moderator'
    ? activeEmployees.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)))
    : activeEmployees;

  const leaveEmpSelect = document.getElementById('leave-emp-select');
  const quickAttendSelect = document.getElementById('quick-attend-emp-select');
  const quickCheckoutSelect = document.getElementById('quick-checkout-emp-select');
  const incidentEmpSelect = document.getElementById('incident-emp-select');
  
  if (visibleEmployees.length > 0) {
    const empOptionsHtml = visibleEmployees.map(emp => `<option value="${emp.id}">${emp.name} (${emp.id})</option>`).join('');
    const leaveEmpOptionsHtml = visibleEmployees.filter(emp => emp.employmentType !== 'Labor').map(emp => `<option value="${emp.id}">${emp.name} (${emp.id})</option>`).join('');
    
    if (leaveEmpSelect) leaveEmpSelect.innerHTML = leaveEmpOptionsHtml || '<option value="">لا يوجد موظفون (Staff) متاحون</option>';
    if (quickAttendSelect) quickAttendSelect.innerHTML = empOptionsHtml;
    if (quickCheckoutSelect) quickCheckoutSelect.innerHTML = empOptionsHtml;
    if (incidentEmpSelect) incidentEmpSelect.innerHTML = empOptionsHtml;
  } else {
    const fallback = '<option value="">لا يوجد موظفون متاحون</option>';
    if (leaveEmpSelect) leaveEmpSelect.innerHTML = fallback;
    if (quickAttendSelect) quickAttendSelect.innerHTML = fallback;
    if (quickCheckoutSelect) quickCheckoutSelect.innerHTML = fallback;
    if (incidentEmpSelect) incidentEmpSelect.innerHTML = fallback;
  }

  // ملء القوائم المنسدلة الخاصة بالمشاريع والتحويل المضافة حديثاً
  const addEmpProj = document.getElementById('emp-project-assign');
  const editEmpProj = document.getElementById('edit-emp-project-assign');
  const transferTargetProj = document.getElementById('transfer-target-project');
  
  let projOptionsHtml = '';
  if (projects.length > 0) {
    projOptionsHtml = '<option value="">-- غير محمل على مشروع --</option>' + 
      projects.map(p => `<option value="${p.id}">${p.name} (${p.costCenter})</option>`).join('');
  } else {
    projOptionsHtml = '<option value="">لا توجد بيانات حالياً. يُرجى إضافة مشروع جديد من الإعدادات.</option>';
  }
    
  if (addEmpProj) addEmpProj.innerHTML = projOptionsHtml;
  if (editEmpProj) editEmpProj.innerHTML = projOptionsHtml;
  if (transferTargetProj) transferTargetProj.innerHTML = projOptionsHtml;

  const transferEmpSelect = document.getElementById('transfer-emp-select');
  if (transferEmpSelect) {
    if (activeEmployees.length > 0) {
      transferEmpSelect.innerHTML = '<option value="">-- اختر الموظف / العامل --</option>' + 
        activeEmployees.map(emp => `<option value="${emp.id}">${emp.name} (${emp.id})</option>`).join('');
    } else {
      transferEmpSelect.innerHTML = '<option value="">لا يوجد موظفون متاحون للنقل</option>';
    }
  }
  
  const filterDept = document.getElementById('filter-department');
  const filterBranch = document.getElementById('filter-branch');
  const filterContracting = document.getElementById('filter-contracting');
  
  const addEmpDept = document.getElementById('emp-department');
  const editEmpDept = document.getElementById('edit-emp-department');
  const addEmpContracting = document.getElementById('emp-contracting');
  const editEmpContracting = document.getElementById('edit-emp-contracting');
  const adminBranchDeptSelect = document.getElementById('admin-branch-dept-select');
  
  // فلتر الأقسام
  const deptFallbackHtml = '<option value="">لا توجد بيانات حالياً. يُرجى إضافة إدارة جديدة من الإعدادات.</option>';
  if (filterDept) {
    filterDept.innerHTML = `<option value="">جميع الأقسام</option>` + 
      departments.map(d => `<option value="${d}">${d}</option>`).join('');
  }
  if (addEmpDept) {
    addEmpDept.innerHTML = departments.length > 0
      ? departments.map(d => `<option value="${d}">${d}</option>`).join('')
      : deptFallbackHtml;
  }
  if (editEmpDept) {
    editEmpDept.innerHTML = departments.length > 0
      ? departments.map(d => `<option value="${d}">${d}</option>`).join('')
      : deptFallbackHtml;
  }
  if (adminBranchDeptSelect) {
    adminBranchDeptSelect.innerHTML = departments.length > 0
      ? departments.map(d => `<option value="${d}">${d}</option>`).join('')
      : deptFallbackHtml;
  }
  
  // فلتر المقاولات
  if (filterContracting) {
    filterContracting.innerHTML = `<option value="">جميع أقسام المقاولات</option>` + 
      contractingDivisions.map(c => `<option value="${c}">${c}</option>`).join('');
  }
  if (addEmpContracting) {
    addEmpContracting.innerHTML = contractingDivisions.map(c => `<option value="${c}">${c}</option>`).join('');
  }
  if (editEmpContracting) {
    editEmpContracting.innerHTML = contractingDivisions.map(c => `<option value="${c}">${c}</option>`).join('');
  }
  
  // تفعيل الفروع الفرعية
  onEmpDeptChange('add');
  onEmpDeptChange('edit');
  
  if (filterBranch) {
    let allBranches = [];
    Object.values(branches).forEach(bList => allBranches = allBranches.concat(bList));
    const uniqueBranches = [...new Set(allBranches)];
    filterBranch.innerHTML = `<option value="">جميع الفروع</option>` + 
      uniqueBranches.map(b => `<option value="${b}">${b}</option>`).join('');
  }

  // تصفية وعرض قائمة المشاريع للمشرف عند تسجيله
  const cfgUserProjectsSelect = document.getElementById('cfg-user-projects-selection');
  if (cfgUserProjectsSelect) {
    cfgUserProjectsSelect.innerHTML = projects.map(p => `
      <label style="display:flex; align-items:center; gap:8px;">
        <input type="checkbox" class="cfg-user-project-check" value="${p.id}">
        <span>${p.name} (${p.costCenter})</span>
      </label>
    `).join('');
  }

  // تهيئة مسوغات التعيين في النماذج
  toggleFormDocsFields('add');
  toggleFormDocsFields('edit');
}

// دالة لتعديل الفروع عند تغيير القسم المختار
function onEmpDeptChange(mode) {
  const deptSelect = document.getElementById(mode === 'add' ? 'emp-department' : 'edit-emp-department');
  const branchSelect = document.getElementById(mode === 'add' ? 'emp-branch' : 'edit-emp-branch');
  
  if (!deptSelect || !branchSelect) return;
  
  const selectedDept = deptSelect.value;
  const deptBranches = branches[selectedDept] || [];
  
  branchSelect.innerHTML = deptBranches.map(b => `<option value="${b}">${b}</option>`).join('');
  
  if (deptBranches.length === 0) {
    branchSelect.innerHTML = `<option value="">لا يوجد فروع</option>`;
  }
}

// عرض مسوغات التعيين ديناميكياً
function toggleFormDocsFields(mode) {
  const empTypeEl = document.getElementById(mode === 'add' ? 'emp-type' : 'edit-emp-type');
  if (!empTypeEl) return;
  const empType = empTypeEl.value;
  const container = document.getElementById(mode === 'add' ? 'add-emp-docs-container' : 'edit-emp-docs-container');
  if (!container) return;
  
  container.innerHTML = '';
  
  // اختيار قائمة المستندات
  const docsList = empType === 'Labor' ? laborDocsList : staffDocsList;
  
  let html = '<div class="form-grid">';
  
  Object.keys(docsList).forEach(key => {
    const label = docsList[key];
    const isStaff = empType === 'Staff';
    
    html += `
      <div class="form-group" style="border: 1px solid rgba(255,255,255,0.02); padding: 10px; border-radius:8px; background: rgba(255,255,255,0.01);">
        <label class="form-label" style="font-weight:700; font-size:12px;">${label}</label>
        <select class="form-control" id="${mode}-doc-status-${key}" style="margin-bottom:8px;" onchange="toggleDocExpiryInput('${mode}', '${key}')">
          <option value="Pending">معلق (Pending)</option>
          <option value="Submitted">تم التسليم (Submitted)</option>
          <option value="N/A">غير مطلوب (N/A)</option>
        </select>
        
        <div id="${mode}-doc-date-group-${key}" style="display:none; margin-top:8px; display:flex; flex-direction:column; gap:6px;">
          <label class="form-label" style="font-size:11px;">تاريخ انتهاء المستند الصلاحية</label>
          <input type="date" class="form-control" id="${mode}-doc-expiry-${key}" style="padding:6px; font-size:12px;">
          
          ${isStaff ? `
            <label class="form-label" style="font-size:11px; margin-top:4px;">إرفاق ملف المستند (PDF, صور)</label>
            <div class="file-upload-wrapper" style="width:100%;">
              <button type="button" class="file-upload-btn" style="width:100%; justify-content:center; padding:6px;"><i data-lucide="upload" style="width:12px;height:12px;"></i>إرفاق مستند</button>
              <input type="file" class="file-upload-input" onchange="simulateOnboardingDocUpload(this, '${mode}-txt-doc-file-${key}')">
            </div>
            <span id="${mode}-txt-doc-file-${key}" style="font-size:11px; color:var(--success); text-align:center; display:block;"></span>
          ` : ''}
        </div>
      </div>
    `;
  });
  
  html += '</div>';
  container.innerHTML = html;
  
  // تهيئة الحقول المخصصة الديناميكية في النموذج
  renderDynamicCustomFieldsInForm(mode);

  lucide.createIcons();
}

function simulateOnboardingDocUpload(input, textId) {
  if (input.files && input.files[0]) {
    const name = input.files[0].name;
    document.getElementById(textId).textContent = `مرفق: ${name}`;
    document.getElementById(textId).setAttribute('data-filename', name);
    showToast(`تم رفع مستند التعيين بنجاح: ${name}`);
  }
}

function toggleDocExpiryInput(mode, key) {
  const status = document.getElementById(`${mode}-doc-status-${key}`).value;
  const dateGroup = document.getElementById(`${mode}-doc-date-group-${key}`);
  
  if (status === 'Submitted') {
    if (dateGroup) dateGroup.style.display = 'block';
  } else {
    if (dateGroup) dateGroup.style.display = 'none';
  }
}

// تبديل حقل الراتب حسب نوع الأجر (شهري / يومي)
function toggleSalaryTypeInput(mode) {
  const salaryType = document.getElementById(mode === 'add' ? 'emp-salary-type' : 'edit-emp-salary-type').value;
  const label = document.getElementById(mode === 'add' ? 'emp-salary-label' : 'edit-emp-salary-label');
  const salaryInput = document.getElementById(mode === 'add' ? 'emp-salary' : 'edit-emp-salary');
  
  if (salaryType === 'daily') {
    label.textContent = "قيمة اليومية للعامل (بالجنيه)";
    salaryInput.placeholder = "مثال: 200";
    if (mode === 'add') salaryInput.value = 200;
  } else {
    label.textContent = "الراتب الشهري الأساسي";
    salaryInput.placeholder = "مثال: 6000";
    if (mode === 'add') salaryInput.value = 6000;
  }
}

// إشعار عائم Toast
function showToast(message, type = 'success') {
  const toast = document.getElementById('app-toast');
  const toastMsg = document.getElementById('toast-message');
  const toastIcon = document.getElementById('toast-icon-status');
  
  if (!toast || !toastMsg || !toastIcon) return;
  toastMsg.textContent = message;
  
  if (type === 'success') {
    toastIcon.setAttribute('data-lucide', 'check-circle');
    toastIcon.style.color = 'var(--success)';
    toast.style.borderColor = 'var(--success)';
  } else if (type === 'error') {
    toastIcon.setAttribute('data-lucide', 'x-circle');
    toastIcon.style.color = 'var(--danger)';
    toast.style.borderColor = 'var(--danger)';
  } else if (type === 'warning') {
    toastIcon.setAttribute('data-lucide', 'alert-circle');
    toastIcon.style.color = 'var(--warning)';
    toast.style.borderColor = 'var(--warning)';
  } else {
    toastIcon.setAttribute('data-lucide', 'info');
    toastIcon.style.color = 'var(--info)';
    toast.style.borderColor = 'var(--info)';
  }
  
  lucide.createIcons();
  toast.classList.add('active');
  
  setTimeout(() => {
    toast.classList.remove('active');
  }, 4000);
}

// إضافة نشاط وتنبيه في شريط الإشعارات
function logActivity(text, type = 'info', visibility = 'all') {
  const newActivity = {
    id: 'ACT' + Date.now(),
    type: type,
    text: text,
    time: "الآن",
    visibility: visibility
  };
  activities.unshift(newActivity);
  if (activities.length > 20) activities.pop();
  
  const notifyDot = document.getElementById('notify-dot');
  if (notifyDot) notifyDot.style.display = 'block';
}


// ==================== 2. نظام تسجيل الدخول والصلاحيات والمصادقة (Authentication) ====================
function handleLogin() {
  // إخفاء رسالة الخطأ السابقة
  const errMsg = document.getElementById('login-error-msg');
  if (errMsg) {
    errMsg.style.display = 'none';
    errMsg.classList.remove('login-error-visible');
  }

  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value;
  const remember = document.getElementById('login-remember').checked;
  
  const user = users.find(u => u.email === email && u.password === pass);
  if (user) {
    currentUser = { ...user };
    saveRememberMe(email, pass, remember);
    sessionStorage.setItem('novahr_session', JSON.stringify(currentUser));
    checkLoginSession();
    showToast(`مرحباً بك يا ${user.name}! تم تسجيل الدخول بنجاح.`);
    return;
  }
  
  // إظهار رسالة الخطأ المنسقة
  if (errMsg) {
    errMsg.style.display = 'flex';
    errMsg.classList.add('login-error-visible');
  }
  showToast("خطأ: البريد الإلكتروني أو كلمة المرور غير صحيحة!", "error");
}

function saveRememberMe(email, password, remember) {
  if (remember) {
    localStorage.setItem('novahr_remembered', JSON.stringify({ email, password }));
  } else {
    localStorage.removeItem('novahr_remembered');
  }
}

function loadRememberMe() {
  const remembered = localStorage.getItem('novahr_remembered');
  if (remembered) {
    const data = JSON.parse(remembered);
    document.getElementById('login-email').value = data.email;
    document.getElementById('login-password').value = data.password;
    document.getElementById('login-remember').checked = true;
  }
}

function checkLoginSession() {
  const session = sessionStorage.getItem('novahr_session');
  const loginScreen = document.getElementById('login-screen');
  const mainLayout = document.getElementById('app-main-layout');
  
  if (session) {
    currentUser = JSON.parse(session);
    if (loginScreen) loginScreen.style.display = 'none';
    if (mainLayout) mainLayout.style.display = 'flex';
    
    document.getElementById('display-user-name').textContent = currentUser.name;
    document.getElementById('display-user-role').textContent = currentUser.role === 'Admin' ? "مسؤول النظام (Admin)" : "مشرف النظام (Moderator)";
    
    // تحميل الصورة الشخصية إذا كانت موجودة
    const avatarEl = document.getElementById('current-user-avatar');
    if (avatarEl) {
      if (currentUser.avatar) {
        avatarEl.innerHTML = `<img src="${currentUser.avatar}" class="header-user-avatar" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
      } else {
        avatarEl.textContent = currentUser.name.charAt(0);
      }
    }

    applyAccessControl();
    if (currentUser.permissions.includes('dashboard')) {
      switchTab('dashboard');
    } else if (currentUser.permissions.length > 0) {
      switchTab(currentUser.permissions[0]);
    }
  } else {
    if (loginScreen) loginScreen.style.display = 'flex';
    if (mainLayout) mainLayout.style.display = 'none';
  }
}

function applyAccessControl() {
  const menuItems = document.querySelectorAll('.sidebar-menu .menu-item');
  const pageVisibilities = JSON.parse(localStorage.getItem('novahr_ui_tabs_visibility') || '{"employees":true,"attendance":true,"leaves":true,"leave-settings":true,"projects":true,"perf-rewards":true}');
  
  menuItems.forEach(item => {
    const tabId = item.id.replace('tab-btn-', '');
    
    // فحص الصلاحيات ووجود التبويب
    const hasPerm = (currentUser && currentUser.role === 'Admin') || (currentUser && currentUser.permissions.includes(tabId));
    const isTabEnabled = pageVisibilities[tabId] !== false; // تفعيل الصفحة إدارياً
    
    if (hasPerm && (tabId === 'dashboard' || tabId === 'admin' || isTabEnabled)) {
      item.style.display = 'flex';
    } else {
      item.style.display = 'none';
    }
  });
  
  const adminTabBtn = document.getElementById('tab-btn-admin');
  if (adminTabBtn) {
    adminTabBtn.style.display = currentUser.role === 'Admin' ? 'flex' : 'none';
  }
}

function handleLogout() {
  if (confirm("هل تريد تسجيل الخروج والعودة لبوابة الدخول؟")) {
    sessionStorage.removeItem('novahr_session');
    currentUser = null;
    checkLoginSession();
    showToast("تم تسجيل الخروج بنجاح.", "warning");
  }
}


// ==================== 3. التحكم في التبويبات والتجاوب (Navigation) ====================
function switchTab(tabId) {
  if (currentUser && currentUser.role !== 'Admin' && !currentUser.permissions.includes(tabId)) {
    showToast("عذراً، لا تمتلك الصلاحيات الكافية للوصول لهذا التبويب.", "error");
    return;
  }

  toggleSidebar(false);
  
  document.querySelectorAll('.tab-page').forEach(page => page.classList.remove('active'));
  document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
  
  const pageTarget = document.getElementById(`tab-page-${tabId}`);
  const btnTarget = document.getElementById(`tab-btn-${tabId}`);
  if (pageTarget) pageTarget.classList.add('active');
  if (btnTarget) btnTarget.classList.add('active');
  
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');
  
  const titles = {
    dashboard: [customHeaders["dashboard"] || "لوحة التحكم", "ملخص عام لأداء الشركة وحالة الموظفين اليوم."],
    employees: [customHeaders["employees"] || "سجل ملفات الموظفين والعمالة", "إدارة الموظفين والعمالة، مع تتبع وصلاحيات مسوغات التعيين."],
    attendance: [customHeaders["attendance"] || "سجل الحضور والانصراف", "مراقبة توقيتات الدخول والخروج اليومية ومعدلات الغياب."],
    leaves: [customHeaders["leaves"] || "طلبات الإجازات", "تقديم ومراجعة طلبات إجازات وغيابات الموظفين."],
    "leave-settings": [customHeaders["leave-settings"] || "إعدادات الإجازات", "رصيد ومخصص الإجازات السنوية والمرحلة والراحات طبقاً لقانون العمل."],
    projects: [customHeaders["projects"] || "المشاريع ومراكز التكلفة", "إدارة مشروعات المقاولات وتكلفة ميزانية أجور الموظفين والعمالة."],
    "perf-rewards": [customHeaders["perf-rewards"] || "الأداء والحوافز", "سجل العقوبات والخصومات اليومية ومكافآت التميز والتقدير وتقييم الأداء والـ KPIs."],
    admin: ["الإعدادات الإدارية", "توزيع صلاحيات المشرفين وهيكل الأقسام والمقاولات وبيانات المنشأة."]
  };
  
  if (titles[tabId] && headerTitle && headerSubtitle) {
    headerTitle.textContent = titles[tabId][0];
    headerSubtitle.textContent = titles[tabId][1];
  }
  
  renderTabContent(tabId);
}

function renderTabContent(tabId) {
  switch(tabId) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'employees':
      toggleEmployeeView(currentEmployeeTab);
      break;
    case 'attendance':
      loadAttendanceTable();
      break;
    case 'leaves':
      renderLeavesTable();
      break;
    case 'leave-settings':
      renderLeaveBalances();
      break;
    case 'projects':
      renderProjectsList();
      break;
    case 'perf-rewards':
      switchPerformanceSubTab(currentPerformanceSubTab || 'disciplinary');
      break;
    case 'insurance':
      renderInsurancePage();
      break;
    case 'housing':
      renderHousingPage();
      break;
    case 'admin':
      switchSubConfig('identity');
      break;
  }
  lucide.createIcons();
}

let currentPerformanceSubTab = 'disciplinary';

function switchPerformanceSubTab(subTab) {
  currentPerformanceSubTab = subTab;
  
  const btnDisc = document.getElementById('btn-sub-tab-disciplinary');
  const btnPerf = document.getElementById('btn-sub-tab-performance');
  const discContent = document.getElementById('perf-sub-disciplinary');
  const perfContent = document.getElementById('perf-sub-performance');
  
  if (subTab === 'disciplinary') {
    if (btnDisc) btnDisc.classList.add('active');
    if (btnPerf) btnPerf.classList.remove('active');
    if (discContent) discContent.style.display = 'block';
    if (perfContent) perfContent.style.display = 'none';
    renderIncidentsTable();
  } else {
    if (btnDisc) btnDisc.classList.remove('active');
    if (btnPerf) btnPerf.classList.add('active');
    if (discContent) discContent.style.display = 'none';
    if (perfContent) perfContent.style.display = 'block';
    renderPerformanceTable();
  }
  lucide.createIcons();
}

function toggleSidebar(open) {
  const sidebar = document.getElementById('app-sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (sidebar) {
    if (open) {
      sidebar.classList.add('open');
      sidebar.classList.add('active');
      if (overlay) overlay.classList.add('active');
    } else {
      sidebar.classList.remove('open');
      sidebar.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
    }
  }
}

function setupSidebarClickClose() {
  document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('app-sidebar');
    const burgerBtn = document.querySelector('.hamburger-btn');
    if (sidebar && sidebar.classList.contains('open')) {
      if (!sidebar.contains(e.target) && (!burgerBtn || !burgerBtn.contains(e.target))) {
        sidebar.classList.remove('open');
      }
    }
  });
}

function toggleDropdown(id) {
  document.querySelectorAll('.dropdown-menu').forEach(menu => {
    if (menu.id !== id) menu.classList.remove('active');
  });
  
  const menu = document.getElementById(id);
  if (menu) {
    menu.classList.toggle('active');
    if (id === 'dropdown-notifications' && menu.classList.contains('active')) {
      const notifyDot = document.getElementById('notify-dot');
      if (notifyDot) notifyDot.style.display = 'none';
      renderNotificationsList();
    }
  }
}

function setupDropdownCloseListener() {
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-dropdown')) {
      document.querySelectorAll('.dropdown-menu').forEach(menu => menu.classList.remove('active'));
    }
  });
}

function getVisibleActivities() {
  if (!currentUser) return [];
  if (currentUser.role === 'Admin') {
    return activities;
  }
  return activities.filter(act => {
    if (!act.visibility || act.visibility === 'all') return true;
    if (act.visibility === 'system') return false;
    if (act.visibility.startsWith('project:')) {
      const projId = act.visibility.replace('project:', '');
      return currentUser.allowedProjects.includes(projId);
    }
    return false;
  });
}

function renderNotificationsList() {
  const list = document.getElementById('notifications-list');
  if (!list) return;
  
  const visibleActs = getVisibleActivities();
  if (visibleActs.length === 0) {
    list.innerHTML = `<p style="text-align:center; padding: 16px; color:var(--text-muted); font-size:12px;">لا توجد تنبيهات جديدة.</p>`;
    return;
  }
  
  list.innerHTML = visibleActs.slice(0, 7).map(act => `
    <div class="dropdown-item-link" style="border-bottom: 1px solid rgba(255,255,255,0.02)">
      <div class="activity-dot ${act.type || 'info'}" style="width:8px; height:8px;"></div>
      <div style="flex-grow:1;">
        <p style="font-size:12px; font-weight:500; margin:0;">${act.text}</p>
        <span style="font-size:10px; color:var(--text-muted);">${act.time}</span>
      </div>
    </div>
  `).join('');
}

function clearNotifications() {
  if (currentUser.role !== 'Admin') {
    showToast("عذراً، مسح سجل التنبيهات متاح فقط للمسؤولين.", "error");
    return;
  }
  activities = [];
  saveAndRefresh();
  showToast("تم إفراغ سجل التنبيهات.");
}


// ==================== 4. لوحة التحكم والإحصائيات التفاعلية (Dashboard) ====================
function renderDashboard() {
  // عرض تاريخ اليوم والميلادي والهجري والترحيب
  const today = new Date();
  const daysAr = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  
  const dateEl = document.getElementById('dashboard-date-today');
  if (dateEl) {
    dateEl.textContent = daysAr[today.getDay()] + '، ' + today.getDate() + ' ' + monthsAr[today.getMonth()] + ' ' + today.getFullYear();
  }
  
  const hijriEl = document.getElementById('dashboard-date-hijri');
  if (hijriEl) {
    try {
      hijriEl.textContent = today.toLocaleDateString('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }) + ' هـ';
    } catch(e) {
      hijriEl.textContent = '';
    }
  }
  
  const greetEl = document.getElementById('dashboard-greeting');
  if (greetEl && currentUser) {
    greetEl.textContent = 'مرحباً، ' + currentUser.name + ' (' + (currentUser.role === 'Admin' ? 'مسؤول عام' : 'مشرف') + ')';
  }

  const visibleProjects = currentUser.role === 'Admin' 
    ? projects 
    : projects.filter(p => currentUser.allowedProjects.includes(p.id));
    
  const activeEmps = employees.filter(e => e.status !== 'Terminated');
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => visibleProjects.some(p => p.assignedEmployees.includes(emp.id)));

  document.getElementById('metric-total-emp').textContent = visibleEmps.length;
  
  // حضور اليوم للمشروعات المسؤولة فقط
  let presentCount = 0;
  const inServiceEmps = visibleEmps.filter(e => e.status === 'Active' || e.status === 'Onboarding');
  inServiceEmps.forEach(emp => {
    const todayLog = emp.attendanceLogs.find(log => log.date === selectedDate);
    if (todayLog && (todayLog.status === 'On-Time' || todayLog.status === 'Late' || todayLog.status === 'Excused')) {
      presentCount++;
    }
  });
  const attendanceRate = inServiceEmps.length > 0 ? Math.round((presentCount / inServiceEmps.length) * 100) : 0;
  document.getElementById('metric-attendance-today').textContent = `${attendanceRate}%`;
  
  const attendanceStatusTxt = document.getElementById('metric-attendance-status-txt');
  if (attendanceRate >= 90) {
    attendanceStatusTxt.textContent = "نسبة حضور ممتازة اليوم";
    attendanceStatusTxt.parentElement.style.color = "var(--success)";
  } else if (attendanceRate >= 70) {
    attendanceStatusTxt.textContent = "حضور متوسط اليوم";
    attendanceStatusTxt.parentElement.style.color = "var(--warning)";
  } else {
    attendanceStatusTxt.textContent = "نسبة غياب مرتفعة اليوم";
    attendanceStatusTxt.parentElement.style.color = "var(--danger)";
  }
  
  const pendingLeavesCount = leaves.filter(l => l.status === 'Pending' && (currentUser.role === 'Admin' || visibleEmps.some(e => e.id === l.employeeId))).length;
  document.getElementById('metric-pending-leaves').textContent = pendingLeavesCount;
  
  const terminatedCount = employees.filter(e => e.status === 'Terminated' && (currentUser.role === 'Admin' || visibleEmps.some(ve => ve.id === e.id))).length;
  document.getElementById('metric-total-resignations').textContent = terminatedCount;
  
  const evaluatedEmployees = visibleEmps.filter(e => e.kpis && e.kpis.average > 0);
  const averageKpiScore = evaluatedEmployees.length > 0 
    ? Math.round(evaluatedEmployees.reduce((acc, emp) => acc + emp.kpis.average, 0) / evaluatedEmployees.length) 
    : 0;
  document.getElementById('metric-average-kpi').textContent = `${averageKpiScore}%`;

  // إخفاء/تفعيل كروت لوحة التحكم بناءً على خيارات إعدادات الواجهة
  const cardsVisibility = JSON.parse(localStorage.getItem('novahr_ui_cards_visibility') || '{"resignations":true,"attendance":true,"leaves":true,"kpi":true}');
  
  document.getElementById('dash-card-resignations').style.display = cardsVisibility.resignations !== false ? 'flex' : 'none';
  document.getElementById('dash-card-attendance').style.display = cardsVisibility.attendance !== false ? 'flex' : 'none';
  document.getElementById('dash-card-pending-leaves').style.display = cardsVisibility.leaves !== false ? 'flex' : 'none';
  document.getElementById('dash-card-kpi').style.display = cardsVisibility.kpi !== false ? 'flex' : 'none';

  renderAttendanceChart();

  const activitiesContainer = document.getElementById('dashboard-activities');
  const visibleActs = getVisibleActivities();
  activitiesContainer.innerHTML = visibleActs.slice(0, 5).map(act => `
    <div class="activity-item">
      <div class="activity-dot ${act.type || 'info'}"></div>
      <div class="activity-details">
        <div class="activity-text">${act.text}</div>
        <div class="activity-time">${act.time}</div>
      </div>
    </div>
  `).join('');
}

function handleResignationsClick() {
  switchTab('employees');
  toggleEmployeeView('dir');
  const statusFilter = document.getElementById('filter-status');
  if (statusFilter) {
    statusFilter.value = 'Terminated';
    filterEmployees();
  }
}

function renderAttendanceChart() {
  const chartContainer = document.getElementById('attendance-bar-chart');
  if (!chartContainer) return;
  
  const last5Days = [];
  for (let i = 4; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last5Days.push(d.toISOString().split('T')[0]);
  }
  
  const activeEmps = employees.filter(e => e.status === 'Active' || e.status === 'Onboarding');
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  let chartHtml = '';
  
  last5Days.forEach(dateStr => {
    let dayPresent = 0;
    visibleEmps.forEach(emp => {
      const log = emp.attendanceLogs.find(l => l.date === dateStr);
      if (log && (log.status === 'On-Time' || log.status === 'Late' || log.status === 'Excused')) {
        dayPresent++;
      }
    });
    
    const rate = visibleEmps.length > 0 ? Math.round((dayPresent / visibleEmps.length) * 100) : 0;
    const dateObj = new Date(dateStr);
    const dayName = dateObj.toLocaleDateString('ar-EG', { weekday: 'short' });
    
    chartHtml += `
      <div class="chart-bar-wrapper">
        <div class="chart-bar" style="height: ${rate}%;">
          <span class="chart-bar-tooltip">${rate}% حضور (${dayPresent}/${visibleEmps.length})</span>
        </div>
        <span class="chart-label">${dayName}</span>
      </div>
    `;
  });
  
  chartContainer.innerHTML = chartHtml;
}


// ==================== 5. سجل الموظفين ومسوغات التعيين والاحتساب التلقائي لسنوات الخدمة (Employees) ====================
function calculateYearsOfService(hireDate, termDate) {
  const start = new Date(hireDate);
  const end = termDate ? new Date(termDate) : new Date();
  if (isNaN(start.getTime())) return 0;
  
  let diffY = end.getFullYear() - start.getFullYear();
  let diffM = end.getMonth() - start.getMonth();
  if (diffM < 0) {
    diffY--;
    diffM += 12;
  }
  // إرجاع عدد السنوات بدقة عشري تقريبي
  return diffY + Math.round((diffM / 12) * 10) / 10;
}

function toggleEmployeeView(view) {
  currentEmployeeTab = view;
  const dirTable = document.getElementById('employees-directory-view-table');
  const docsTable = document.getElementById('onboarding-docs-view-table');
  const btnDir = document.getElementById('btn-toggle-emp-dir');
  const btnDocs = document.getElementById('btn-toggle-onboarding-docs');
  
  if (view === 'dir') {
    if (dirTable) dirTable.style.display = 'block';
    if (docsTable) docsTable.style.display = 'none';
    btnDir.classList.add('btn-primary'); btnDir.classList.remove('btn-secondary');
    btnDocs.classList.add('btn-secondary'); btnDocs.classList.remove('btn-primary');
    filterEmployees();
  } else {
    if (dirTable) dirTable.style.display = 'none';
    if (docsTable) docsTable.style.display = 'block';
    btnDir.classList.add('btn-secondary'); btnDir.classList.remove('btn-primary');
    btnDocs.classList.add('btn-primary'); btnDocs.classList.remove('btn-secondary');
    renderOnboardingDocsTable();
  }
}

// نظام فرز دليل الموظفين
window.employeeSortKey = localStorage.getItem('employee_sort_key') || 'id';
window.employeeSortOrder = localStorage.getItem('employee_sort_order') || 'asc';

window.toggleEmployeeSort = function(key) {
  if (window.employeeSortKey === key) {
    window.employeeSortOrder = window.employeeSortOrder === 'asc' ? 'desc' : 'asc';
  } else {
    window.employeeSortKey = key;
    window.employeeSortOrder = 'asc';
  }
  localStorage.setItem('employee_sort_key', window.employeeSortKey);
  localStorage.setItem('employee_sort_order', window.employeeSortOrder);
  filterEmployees();
}

function updateSortIndicators() {
  document.querySelectorAll('.sort-indicator').forEach(el => el.textContent = '');
  const activeInd = document.getElementById(`sort-ind-${window.employeeSortKey}`);
  if (activeInd) {
    activeInd.textContent = window.employeeSortOrder === 'asc' ? ' 🔼' : ' 🔽';
  }
}

// عرض دليل الموظفين
function renderEmployeesTable(filteredList) {
  const tbody = document.getElementById('employees-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  if (filteredList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 32px;">لا يوجد موظفون يطابقون البحث.</td></tr>`;
    return;
  }
  
  // فرز الموظفين حسب الترتيب المحدد
  filteredList.sort((a, b) => {
    let valA = a[window.employeeSortKey] || '';
    let valB = b[window.employeeSortKey] || '';
    
    // مقارنة خاصة بحقول الرواتب واليوميات
    if (window.employeeSortKey === 'salary') {
      const realA = a.employmentType === 'Labor' ? (a.dailyWage || 0) : (a.salary || 0);
      const realB = b.employmentType === 'Labor' ? (b.dailyWage || 0) : (b.salary || 0);
      return window.employeeSortOrder === 'asc' ? realA - realB : realB - realA;
    }

    if (typeof valA === 'string') {
      return window.employeeSortOrder === 'asc' ? valA.localeCompare(valB, 'ar') : valB.localeCompare(valA, 'ar');
    } else {
      return window.employeeSortOrder === 'asc' ? valA - valB : valB - valA;
    }
  });

  // تحديث مؤشرات الفرز في رؤوس الجدول
  updateSortIndicators();

  filteredList.forEach(emp => {
    let statusClass = 'badge-active';
    let statusTxt = 'نشط';
    if (emp.status === 'Onboarding') { statusClass = 'badge-onboarding'; statusTxt = 'تهيئة'; }
    else if (emp.status === 'Suspended') { statusClass = 'badge-suspended'; statusTxt = 'موقوف'; }
    else if (emp.status === 'Terminated') { statusClass = 'badge-terminated'; statusTxt = 'مستقيل/منتهي'; }
    
    const isLabor = emp.employmentType === 'Labor';
    const typeLabel = isLabor ? 'عامل (Labor)' : 'موظف (Staff)';
    const wageValue = isLabor ? `${emp.dailyWage} ج/يومية` : `${emp.salary.toLocaleString()} ج/شهري`;

    tbody.innerHTML += `
      <tr>
        <td style="font-weight: 700; color: var(--accent-color);">${emp.id}</td>
        <td>
          <div class="employee-cell">
            <div class="employee-cell-avatar">${emp.name.charAt(0)}</div>
            <div class="employee-cell-info">
              <span class="employee-cell-name">${emp.name}</span>
              <span class="employee-cell-title">${emp.email || '--'}</span>
            </div>
          </div>
        </td>
        <td>${emp.title}</td>
        <td><span class="badge" style="background:rgba(6,182,212,0.06); border:1px solid rgba(6,182,212,0.25); color:var(--info);">${typeLabel}</span></td>
        <td>
          <span style="font-size:13px; font-weight:600;">القسم: ${emp.department}</span><br>
          <span style="font-size:11px; color:var(--text-secondary);">الفرع: ${emp.branch || 'غير مسكن'}</span>
        </td>
        <td>
          <span class="badge" style="background:rgba(245,158,11,0.06); border:1px solid rgba(245,158,11,0.15); color: #f59e0b; font-size:12px;">
            ${emp.contractingDivision || 'غير مسكن'}
          </span>
        </td>
        <td style="font-weight: 700;">${wageValue}</td>
        <td><span class="badge ${statusClass}">${statusTxt}</span></td>
        <td>
          <div class="action-buttons">
            <button class="btn btn-secondary btn-mini" onclick="viewEmployeeProfile('${emp.id}')" title="عرض الملف">
              <i data-lucide="eye" style="width: 14px; height: 14px;"></i>
            </button>
            <button class="btn btn-secondary btn-mini" onclick="openEditEmployee('${emp.id}')" title="تعديل">
              <i data-lucide="edit-3" style="width: 14px; height: 14px; color: var(--warning);"></i>
            </button>
            ${emp.status !== 'Terminated' ? `
              <button class="btn btn-secondary btn-mini" onclick="terminateEmployee('${emp.id}')" title="إنهاء الخدمة">
                <i data-lucide="user-minus" style="width: 14px; height: 14px; color: var(--danger);"></i>
              </button>
            ` : `
              <button class="btn btn-secondary btn-mini" onclick="reactivateEmployee('${emp.id}')" title="تفعيل">
                <i data-lucide="user-check" style="width: 14px; height: 14px; color: var(--success);"></i>
              </button>
            `}
          </div>
        </td>
      </tr>
    `;
  });
}

// عرض ومتابعة مسوغات التعيين وصلاحيتها
function renderOnboardingDocsTable() {
  const tbody = document.getElementById('onboarding-docs-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const query = document.getElementById('search-employees').value.toLowerCase().trim();
  const activeEmps = employees;
  
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  const filtered = visibleEmps.filter(emp => emp.name.toLowerCase().includes(query) || emp.id.toLowerCase().includes(query));
  
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align: center; color: var(--text-muted); padding: 32px;">لا يوجد سجلات مسوغات مطابقة.</td></tr>`;
    return;
  }

  // فرز الموظفين تصاعدياً بالرقم الوظيفي
  filtered.sort((a, b) => a.id.localeCompare(b.id));

  filtered.forEach(emp => {
    const docs = emp.onboardingDocs || {};
    const criminalStatus = getDocBadgeHtml(docs.criminalRecord);
    const idCardStatus = getDocBadgeHtml(docs.idCopy);
    const insStatus = emp.employmentType === 'Staff' ? getDocBadgeHtml(docs.insurancePrintout) : '<span style="color:var(--text-muted)">غير مطلوب</span>';
    const medicalStatus = emp.employmentType === 'Staff' ? getDocBadgeHtml(docs.medical111) : '<span style="color:var(--text-muted)">غير مطلوب</span>';
    const militaryStatus = emp.employmentType === 'Staff' ? getDocBadgeHtml(docs.militaryCert) : '<span style="color:var(--text-muted)">غير مطلوب</span>';
    
    let professionalStatus = '<span style="color:var(--text-muted)">غير مطلوب</span>';
    if (emp.employmentType === 'Staff') {
      if (docs.professionalLicense && docs.professionalLicense.status !== 'N/A') {
        professionalStatus = getDocBadgeHtml(docs.professionalLicense);
      } else if (docs.driverLicense && docs.driverLicense.status !== 'N/A') {
        professionalStatus = getDocBadgeHtml(docs.driverLicense) + ' (رخصة مهنية)';
      } else {
        professionalStatus = '<span style="color:var(--text-muted)">سليم (أوراق عامة)</span>';
      }
    }

    tbody.innerHTML += `
      <tr>
        <td style="font-weight:700; color:var(--accent-color);">${emp.id}</td>
        <td style="font-weight:600;">${emp.name}</td>
        <td><span class="badge" style="background:rgba(139,92,246,0.06); color:var(--accent-color);">${emp.employmentType === 'Labor' ? 'عامل' : 'موظف'}</span></td>
        <td>${criminalStatus}</td>
        <td>${idCardStatus}</td>
        <td>${insStatus}</td>
        <td>${medicalStatus}</td>
        <td>${militaryStatus}</td>
        <td>${professionalStatus}</td>
        <td>
          <button class="btn btn-primary btn-mini" onclick="openEditEmployee('${emp.id}')">تحديث المستندات</button>
        </td>
      </tr>
    `;
  });
  lucide.createIcons();
}

function getDocBadgeHtml(doc) {
  if (!doc || doc.status === 'Pending' || doc.status === 'Missing') {
    return `<span class="doc-tracking-badge doc-missing">معلق</span>`;
  }
  if (doc.status === 'N/A') {
    return `<span class="doc-tracking-badge" style="color:var(--text-muted);">غير مطلوب</span>`;
  }
  
  // فحص الصلاحية والتواريخ
  if (doc.expiryDate) {
    const today = new Date();
    const expiry = new Date(doc.expiryDate);
    const timeDiff = expiry.getTime() - today.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (daysDiff < 0) {
      return `<span class="doc-tracking-badge doc-expired" title="منتهي الصلاحية!">منتهي</span>`;
    } else if (daysDiff <= 30) {
      return `<span class="doc-tracking-badge doc-pending" title="ينتهي خلال ${daysDiff} يوماً">يوشك على الانتهاء</span>`;
    }
  }
  return `<span class="doc-tracking-badge doc-valid">سليم وصالح</span>`;
}

function filterEmployees() {
  const query = document.getElementById('search-employees').value.toLowerCase().trim();
  const department = document.getElementById('filter-department').value;
  const branch = document.getElementById('filter-branch').value;
  const contracting = document.getElementById('filter-contracting').value;
  const status = document.getElementById('filter-status').value;
  
  const activeEmps = employees;
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  if (currentEmployeeTab === 'dir') {
    const filtered = visibleEmps.filter(emp => {
      const matchesSearch = emp.name.toLowerCase().includes(query) || 
                            emp.title.toLowerCase().includes(query) || 
                            emp.id.toLowerCase().includes(query);
      const matchesDept = department === '' ? true : emp.department === department;
      const matchesBranch = branch === '' ? true : emp.branch === branch;
      const matchesContracting = contracting === '' ? true : emp.contractingDivision === contracting;
      
      // التصفية للموظفين النشطين افتراضياً
      let matchesStatus = true;
      if (status === '') {
        matchesStatus = emp.status !== 'Terminated'; // النشطين فقط افتراضياً
      } else if (status === 'All') {
        matchesStatus = true; // الكل
      } else {
        matchesStatus = emp.status === status;
      }
      
      return matchesSearch && matchesDept && matchesBranch && matchesContracting && matchesStatus;
    });
    renderEmployeesTable(filtered);
  } else {
    renderOnboardingDocsTable();
  }
}

// تعيين موظف/عامل جديد يدعم الرقم الوظيفي المخصص والتحقق من فرادته
function submitAddEmployee() {
  const customId = document.getElementById('emp-id-custom').value.toUpperCase().trim();
  const type = document.getElementById('emp-type').value;
  const name = document.getElementById('emp-name').value.trim();
  const title = document.getElementById('emp-title').value.trim();
  const department = document.getElementById('emp-department').value;
  const branch = document.getElementById('emp-branch').value;
  const contracting = document.getElementById('emp-contracting').value;
  const salaryType = document.getElementById('emp-salary-type').value;
  const salaryVal = parseFloat(document.getElementById('emp-salary').value) || 0;
  const transportAllowance = parseFloat(document.getElementById('emp-transport-allowance').value) || 0;
  const hireDate = document.getElementById('emp-hire-date').value;
  const age = parseInt(document.getElementById('emp-age').value) || 25;
  const email = document.getElementById('emp-email').value.trim();
  const phone = document.getElementById('emp-phone').value.trim();
  const annualLeaves = parseInt(document.getElementById('emp-leaves').value) || 21;
  const carriedOver = parseFloat(document.getElementById('emp-carried-over').value) || 0;

  if (!name || !title) {
    alert("يرجى ملء الحقول الإلزامية الاسم والمسمى.");
    return;
  }

  // التحقق من الرقم الوظيفي الفريد
  let targetId = customId;
  if (!targetId) {
    const nextIdNum = employees.length + 1;
    targetId = `EMP${String(nextIdNum).padStart(3, '0')}`;
  } else {
    const duplicate = employees.find(e => e.id === targetId);
    if (duplicate) {
      alert(`خطأ: الرقم الوظيفي "${targetId}" مكرر ومسجل لموظف آخر.`);
      return;
    }
  }

  // حساب الرصيد السنوي والشهري
  let annualQuota = annualLeaves;
  if (age >= 50) annualQuota = Math.max(30, annualQuota);
  
  // قراءة مستندات التعيين
  const docData = {};
  const activeDocsList = type === 'Labor' ? laborDocsList : staffDocsList;
  
  Object.keys(activeDocsList).forEach(key => {
    const status = document.getElementById(`add-doc-status-${key}`).value;
    const expiry = document.getElementById(`add-doc-expiry-${key}`) ? document.getElementById(`add-doc-expiry-${key}`).value : "";
    const txtFileEl = document.getElementById(`add-txt-doc-file-${key}`);
    const simulatedFileName = txtFileEl ? txtFileEl.getAttribute('data-filename') || "" : "";

    docData[key] = {
      status: status,
      expiryDate: status === 'Submitted' ? expiry : "",
      renewalDate: status === 'Submitted' ? expiry : "",
      fileName: simulatedFileName
    };
  });

  // قراءة قيم الحقول المخصصة الديناميكية
  const customFieldsData = {};
  customFields.forEach(cf => {
    const input = document.getElementById(`add-emp-cf-${cf.key}`);
    if (input) {
      customFieldsData[cf.key] = input.value.trim();
    }
  });

  const newEmp = {
    id: targetId,
    name: name,
    title: title,
    employmentType: type,
    department: department,
    branch: branch,
    contractingDivision: contracting,
    email: email,
    phone: phone,
    salaryType: salaryType,
    salary: salaryType === 'daily' ? (salaryVal * 26) : salaryVal,
    dailyWage: salaryType === 'daily' ? salaryVal : 0,
    transportAllowance: transportAllowance,
    hireDate: hireDate,
    age: age,
    yearsOfService: calculateYearsOfService(hireDate, null),
    status: "Active",
    leaveBalance: {
      annual: type === 'Labor' ? 0 : annualQuota,
      sick: type === 'Labor' ? 0 : 10,
      emergency: type === 'Labor' ? 0 : 5,
      comp: 0,
      publicHoliday: 0,
      unpaid: 0
    },
    carriedOverLeaves: type === 'Labor' ? 0 : carriedOver,
    leaveStats: {
      monthAdded: type === 'Labor' ? 0 : Math.round((annualQuota / 12) * 100) / 100,
      monthConsumed: 0,
      yearConsumed: 0
    },
    onboardingDocs: docData,
    kpis: {
      average: 80, quality: 80, productivity: 80, attendance: 100, cooperation: 80,
      punctuality: 80, problemSolving: 80, communication: 80, taskCompletion: 80, safety: 80
    },
    performanceReviews: [],
    attendanceLogs: [],
    penalties: [],
    rewards: [],
    customFieldsData: customFieldsData
  };

  employees.push(newEmp);
  
  const selectedProjId = document.getElementById('emp-project-assign').value;
  if (selectedProjId) {
    const proj = projects.find(p => p.id === selectedProjId);
    if (proj) {
      if (!proj.assignedEmployees) proj.assignedEmployees = [];
      if (!proj.assignedEmployees.includes(targetId)) {
        proj.assignedEmployees.push(targetId);
      }
      logActivity(`تسكين الموظف الجديد ${name} على مشروع ${proj.name}.`, 'success', `project:${proj.id}`);
    }
  }

  logActivity(`تعيين ${type === 'Labor' ? 'عامل' : 'موظف'} جديد: ${name} (${targetId}).`, 'success');
  showToast(`تم تعيين ${name} بنجاح!`);
  
  document.getElementById('form-add-employee').reset();
  closeModal('modal-add-employee');
  saveAndRefresh();
}

function terminateEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (emp) {
    if (confirm(`هل أنت متأكد من رغبتك في تسجيل إنهاء خدمة/استقالة "${emp.name}"؟`)) {
      emp.status = 'Terminated';
      emp.termDate = selectedDate; // تسجيل تاريخ ترك العمل لحساب مدة الخدمة بدقة
      logActivity(`تم إنهاء خدمة الموظف: ${emp.name} (${emp.id})`, 'danger');
      showToast(`تم تسجيل إنهاء الخدمة للموظف ${emp.name}`, 'warning');
      saveAndRefresh();
    }
  }
}

function reactivateEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (emp) {
    emp.status = 'Active';
    delete emp.termDate;
    logActivity(`إعادة تفعيل خدمة: ${emp.name} (${emp.id})`, 'success');
    showToast(`تم تنشيط حساب الموظف.`);
    saveAndRefresh();
  }
}

// صلاحية حذف الموظف نهائياً للمسؤول فقط
function deleteEmployeePermanently() {
  const id = document.getElementById('edit-emp-id').value || (document.getElementById('profile-viewer-content').querySelector('.profile-meta-value') ? document.getElementById('profile-viewer-content').querySelector('.profile-meta-value').textContent : '');
  if (!id) return;
  
  const emp = employees.find(e => e.id === id);
  if (emp) {
    if (confirm(`تحذير حرج: هل أنت متأكد من رغبتك في حذف بيانات الموظف "${emp.name}" بالكامل ونهائياً من النظام؟ لا يمكن التراجع عن هذا الإجراء.`)) {
      const idx = employees.findIndex(e => e.id === id);
      if (idx !== -1) {
        employees.splice(idx, 1);
        logActivity(`حذف نهائي لبيانات الموظف: ${emp.name} (${id})`, 'danger');
        showToast(`تم حذف بيانات الموظف نهائياً من النظام.`, 'warning');
        closeModal('modal-view-profile');
        closeModal('modal-edit-employee');
        saveAndRefresh();
      }
    }
  }
}

function openEditEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (emp) {
    document.getElementById('edit-emp-id').value = emp.id;
    document.getElementById('edit-emp-type').value = emp.employmentType;
    document.getElementById('edit-emp-name').value = emp.name;
    document.getElementById('edit-emp-title').value = emp.title;
    document.getElementById('edit-emp-department').value = emp.department;
    
    onEmpDeptChange('edit');
    document.getElementById('edit-emp-branch').value = emp.branch || '';
    document.getElementById('edit-emp-contracting').value = emp.contractingDivision || '';
    
    document.getElementById('edit-emp-salary-type').value = emp.salaryType || 'monthly';
    toggleSalaryTypeInput('edit');
    document.getElementById('edit-emp-salary').value = emp.salaryType === 'daily' ? emp.dailyWage : emp.salary;
    
    document.getElementById('edit-emp-transport-allowance').value = emp.transportAllowance || 0;
    document.getElementById('edit-emp-status').value = emp.status;
    document.getElementById('edit-emp-age').value = emp.age || 25;
    document.getElementById('edit-emp-email').value = emp.email || '';
    document.getElementById('edit-emp-phone').value = emp.phone || '';
    document.getElementById('edit-emp-leaves').value = emp.leaveBalance.annual;
    document.getElementById('edit-emp-carried-over').value = emp.carriedOverLeaves || 0;
    
    toggleFormDocsFields('edit');
    
    const assignedProj = projects.find(p => p.assignedEmployees.includes(emp.id));
    const editProjSelect = document.getElementById('edit-emp-project-assign');
    if (editProjSelect) {
      editProjSelect.value = assignedProj ? assignedProj.id : '';
    }
    
    const activeDocsList = emp.employmentType === 'Labor' ? laborDocsList : staffDocsList;
    const docs = emp.onboardingDocs || {};
    
    Object.keys(activeDocsList).forEach(key => {
      const doc = docs[key];
      if (doc) {
        document.getElementById(`edit-doc-status-${key}`).value = doc.status || 'Pending';
        toggleDocExpiryInput('edit', key);
        if (doc.status === 'Submitted' && doc.expiryDate) {
          const expInput = document.getElementById(`edit-doc-expiry-${key}`);
          if (expInput) expInput.value = doc.expiryDate;
        }
      }
    });

    // تعبئة قيم الحقول المخصصة للتعديل
    customFields.forEach(cf => {
      const input = document.getElementById(`edit-emp-cf-${cf.key}`);
      if (input) {
        input.value = emp.customFieldsData ? (emp.customFieldsData[cf.key] || '') : '';
      }
    });
    
    openModal('modal-edit-employee');
  }
}

function submitEditEmployee() {
  const id = document.getElementById('edit-emp-id').value;
  const name = document.getElementById('edit-emp-name').value.trim();
  const title = document.getElementById('edit-emp-title').value.trim();
  const department = document.getElementById('edit-emp-department').value;
  const branch = document.getElementById('edit-emp-branch').value;
  const contracting = document.getElementById('edit-emp-contracting').value;
  const salaryType = document.getElementById('edit-emp-salary-type').value;
  const salaryVal = parseFloat(document.getElementById('edit-emp-salary').value) || 0;
  const transportAllowance = parseFloat(document.getElementById('edit-emp-transport-allowance').value) || 0;
  const status = document.getElementById('edit-emp-status').value;
  const age = parseInt(document.getElementById('edit-emp-age').value) || 25;
  const email = document.getElementById('edit-emp-email').value.trim();
  const phone = document.getElementById('edit-emp-phone').value.trim();
  const annualLeaves = parseInt(document.getElementById('edit-emp-leaves').value) || 21;
  const carriedOver = parseFloat(document.getElementById('edit-emp-carried-over').value) || 0;

  const emp = employees.find(e => e.id === id);
  if (emp) {
    emp.name = name;
    emp.title = title;
    emp.department = department;
    emp.branch = branch;
    emp.contractingDivision = contracting;
    emp.salaryType = salaryType;
    emp.salary = salaryType === 'daily' ? (salaryVal * 26) : salaryVal;
    emp.dailyWage = salaryType === 'daily' ? salaryVal : 0;
    emp.transportAllowance = transportAllowance;
    emp.status = status;
    emp.age = age;
    emp.email = email;
    emp.phone = phone;
    emp.leaveBalance.annual = annualLeaves;
    emp.carriedOverLeaves = carriedOver;
    
    // إعادة احتساب سنوات الخدمة في حال تغيير التعيين أو تركه
    emp.yearsOfService = calculateYearsOfService(emp.hireDate, emp.status === 'Terminated' ? (emp.termDate || selectedDate) : null);

    const activeDocsList = emp.employmentType === 'Labor' ? laborDocsList : staffDocsList;
    const docData = {};
    
    Object.keys(activeDocsList).forEach(key => {
      const statusVal = document.getElementById(`edit-doc-status-${key}`).value;
      const expiryVal = document.getElementById(`edit-doc-expiry-${key}`) ? document.getElementById(`edit-doc-expiry-${key}`).value : "";
      const txtFileEl = document.getElementById(`edit-txt-doc-file-${key}`);
      const simulatedFileName = txtFileEl ? txtFileEl.getAttribute('data-filename') || "" : "";

      docData[key] = {
        status: statusVal,
        expiryDate: statusVal === 'Submitted' ? expiryVal : "",
        renewalDate: statusVal === 'Submitted' ? expiryVal : "",
        fileName: statusVal === 'Submitted' ? (simulatedFileName || (emp.onboardingDocs[key] ? emp.onboardingDocs[key].fileName : "")) : ""
      };
    });
    emp.onboardingDocs = docData;

    // حفظ الحقول المخصصة
    const customFieldsData = {};
    customFields.forEach(cf => {
      const input = document.getElementById(`edit-emp-cf-${cf.key}`);
      if (input) {
        customFieldsData[cf.key] = input.value.trim();
      }
    });
    emp.customFieldsData = customFieldsData;

    // تحديث المشروع المسكن عليه
    const selectedProjId = document.getElementById('edit-emp-project-assign').value;
    projects.forEach(p => {
      if (p.assignedEmployees) {
        p.assignedEmployees = p.assignedEmployees.filter(empId => empId !== id);
      }
    });
    if (selectedProjId) {
      const proj = projects.find(p => p.id === selectedProjId);
      if (proj) {
        if (!proj.assignedEmployees) proj.assignedEmployees = [];
        if (!proj.assignedEmployees.includes(id)) {
          proj.assignedEmployees.push(id);
        }
        logActivity(`تسكين/تحميل الموظف ${name} على مشروع ${proj.name}.`, 'info', `project:${proj.id}`);
      }
    }

    logActivity(`تحديث ملف ومسوغات تعيين: ${name} (${id})`, 'info');
    showToast("تم تحديث البيانات والمستندات بنجاح!");
    closeModal('modal-edit-employee');
    saveAndRefresh();
  }
}

// رندرة الحقول المخصصة ديناميكياً داخل النماذج
function renderDynamicCustomFieldsInForm(mode) {
  const container = document.getElementById(mode === 'add' ? 'add-emp-custom-fields-container' : 'edit-emp-custom-fields-container');
  if (!container) return;
  
  if (customFields.length === 0) {
    container.innerHTML = '';
    return;
  }
  
  container.innerHTML = customFields.map(cf => `
    <div class="form-group">
      <label class="form-label">${cf.label}</label>
      <input type="text" class="form-control" id="${mode}-emp-cf-${cf.key}" placeholder="ادخل قيمة ${cf.label}">
    </div>
  `).join('');
}

// عرض ملف الموظف الكامل
function viewEmployeeProfile(id) {
  const emp = employees.find(e => e.id === id);
  if (!emp) return;
  
  const content = document.getElementById('profile-viewer-content');
  
  let statusClass = 'badge-active';
  let statusTxt = 'نشط';
  if (emp.status === 'Onboarding') { statusClass = 'badge-onboarding'; statusTxt = 'تحت التهيئة'; }
  else if (emp.status === 'Suspended') { statusClass = 'badge-suspended'; statusTxt = 'موقوف'; }
  else if (emp.status === 'Terminated') { statusClass = 'badge-terminated'; statusTxt = 'مستقيل/منتهي'; }

  // سجل الحضور
  let attendanceRows = '';
  if (emp.attendanceLogs && emp.attendanceLogs.length > 0) {
    attendanceRows = emp.attendanceLogs.slice(0, 5).map(log => {
      let logStatusClass = 'attendance-on-time';
      let logStatusTxt = 'منضبط';
      if (log.status === 'Late') { logStatusClass = 'attendance-late'; logStatusTxt = `متأخر (${log.checkIn})`; }
      else if (log.status === 'Absent') { logStatusClass = 'attendance-absent'; logStatusTxt = 'غياب'; }
      else if (log.status === 'Excused') { logStatusClass = 'attendance-excused'; logStatusTxt = 'إجازة/عذر'; }
      
      return `
        <div style="display: flex; justify-content: space-between; font-size: 13px; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.02)">
          <span>${log.date}</span>
          <span>${log.checkIn || '--'} - ${log.checkOut || '--'}</span>
          <span class="attendance-badge ${logStatusClass}">${logStatusTxt}</span>
        </div>
      `;
    }).join('');
  } else {
    attendanceRows = '<p style="color: var(--text-muted); font-size: 13px; text-align: center; padding: 12px 0;">لا يوجد سجل حضور.</p>';
  }

  // سجل الجزاءات والمكافآت
  let incidentLogsHtml = '';
  const empIncidents = incidents.filter(inc => inc.employeeId === id);

  if (empIncidents.length > 0) {
    incidentLogsHtml = empIncidents.map(inc => {
      if (inc.type === 'reward') {
        return `
          <div class="incident-card reward" style="margin-bottom: 10px;">
            <div class="incident-header">
              <span class="incident-title" style="color: var(--success)"><i data-lucide="award" style="width:14px;height:14px;vertical-align:middle;margin-left:4px;"></i>مكافأة مالية</span>
              <span class="incident-date">${inc.date}</span>
            </div>
            <div class="incident-reason">${inc.reason}</div>
            <div class="incident-value amount">+ ${inc.value.toLocaleString()} جنيه</div>
          </div>
        `;
      } else {
        const isDeduct = inc.type === 'penalty-deduct';
        return `
          <div class="incident-card penalty" style="margin-bottom: 10px;">
            <div class="incident-header">
              <span class="incident-title" style="color: var(--danger)"><i data-lucide="shield-alert" style="width:14px;height:14px;vertical-align:middle;margin-left:4px;"></i>${isDeduct ? 'خصم مالي' : 'إنذار كتابي'}</span>
              <span class="incident-date">${inc.date}</span>
            </div>
            <div class="incident-reason">${inc.reason}</div>
            ${isDeduct ? `<div class="incident-value deduction">- خصم ${inc.value} أيام من الراتب</div>` : '<div class="incident-value text-muted">إنذار بدون خصم مالي</div>'}
          </div>
        `;
      }
    }).join('');
  } else {
    incidentLogsHtml = '<p style="color: var(--text-muted); font-size: 13px; text-align: center; padding: 12px 0;">السجل خالي من أي جزاءات أو مكافآت.</p>';
  }

  // مسوغات التعيين المرفقة بالملفات
  let docsAttachedHtml = '';
  const activeDocs = emp.employmentType === 'Labor' ? laborDocsList : staffDocsList;
  Object.keys(activeDocs).forEach(key => {
    const doc = emp.onboardingDocs ? emp.onboardingDocs[key] : null;
    const nameLabel = activeDocs[key];
    let fileLink = '<span style="color:var(--text-muted)">غير مرفق</span>';
    if (doc && doc.status === 'Submitted') {
      fileLink = doc.fileName 
        ? `<span style="color:var(--success); font-weight:600;"><i data-lucide="file-check" style="width:12px;height:12px;vertical-align:middle;margin-left:4px;"></i>${doc.fileName}</span>`
        : `<span style="color:var(--info);">مرفق (بدون ملف)</span>`;
    }
    docsAttachedHtml += `
      <div style="display:flex; justify-content:space-between; font-size:12px; border-bottom:1px dashed rgba(255,255,255,0.02); padding:6px 0;">
        <span>${nameLabel}</span>
        <span>${fileLink}</span>
      </div>
    `;
  });

  // الحقول المخصصة المضافة
  let customFieldsAttachedHtml = '';
  customFields.forEach(cf => {
    const val = emp.customFieldsData ? (emp.customFieldsData[cf.key] || '--') : '--';
    customFieldsAttachedHtml += `
      <div class="profile-meta-item">
        <span class="profile-meta-label">${cf.label}:</span>
        <span class="profile-meta-value" style="color:var(--info); font-weight:600;">${val}</span>
      </div>
    `;
  });

  // الاحتساب التلقائي لسنوات الخدمة
  const calculatedService = calculateYearsOfService(emp.hireDate, emp.status === 'Terminated' ? emp.termDate : null);

  const totalLeavesQuota = (emp.leaveBalance.annual || 0) + (emp.carriedOverLeaves || 0);

  content.innerHTML = `
    <div class="profile-panel">
      <div class="profile-sidebar">
        <div class="profile-avatar-large">${emp.name.charAt(0)}</div>
        <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 4px;">${emp.name}</h3>
        <p style="color: var(--accent-color); font-size: 14px; font-weight: 600; margin-bottom: 12px;">${emp.title}</p>
        
        <span class="badge ${statusClass}" style="margin-bottom: 20px;">${statusTxt}</span>
        
        <div class="profile-meta">
          <div class="profile-meta-item">
            <span class="profile-meta-label">الرقم الوظيفي:</span>
            <span class="profile-meta-value" style="color:var(--accent-color); font-weight:800;">${emp.id}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">نوع التوظيف:</span>
            <span class="profile-meta-value">${emp.employmentType === 'Labor' ? 'عامل يومية' : 'موظف شهري'}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">القسم الرئيسي:</span>
            <span class="profile-meta-value">${emp.department}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">الفرع الفرعي:</span>
            <span class="profile-meta-value">${emp.branch || 'غير مسكن'}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">قسم المقاولات:</span>
            <span class="profile-meta-value">${emp.contractingDivision || 'غير مسكن'}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">تاريخ التعيين:</span>
            <span class="profile-meta-value">${emp.hireDate}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">مدة الخدمة الفعلية:</span>
            <span class="profile-meta-value" style="color:var(--success); font-weight:700;">${calculatedService} سنة</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">الراتب / اليومية:</span>
            <span class="profile-meta-value">${emp.salaryType === 'daily' ? `${emp.dailyWage} ج/يومية` : `${emp.salary.toLocaleString()} ج`}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">البريد الإلكتروني:</span>
            <span class="profile-meta-value">${emp.email || '--'}</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">رقم الهاتف:</span>
            <span class="profile-meta-value" style="color:var(--info); font-weight:600;">${emp.phone || '--'}</span>
          </div>
          
          <!-- الحقول المخصصة المضافة -->
          ${customFieldsAttachedHtml}
        </div>

        <h4 style="font-size: 14px; text-align: right; margin: 20px 0 10px 0; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 8px;">مخصص الإجازات</h4>
        <div class="profile-meta">
          <div class="profile-meta-item">
            <span class="profile-meta-label">الرصيد المرحل:</span>
            <span class="profile-meta-value" style="color:var(--info);">${emp.carriedOverLeaves || 0} يوم</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">الرصيد السنوي الحالي:</span>
            <span class="profile-meta-value" style="color: var(--success);">${emp.leaveBalance.annual || 0} يوم</span>
          </div>
          <div class="profile-meta-item" style="border-top:1px solid rgba(255,255,255,0.05); padding-top:6px;">
            <span class="profile-meta-label" style="font-weight:700;">إجمالي الرصيد المتاح:</span>
            <span class="profile-meta-value" style="color: var(--success); font-weight:800;">${totalLeavesQuota} يوم</span>
          </div>
          <div class="profile-meta-item">
            <span class="profile-meta-label">رصيد الراحات (Comp):</span>
            <span class="profile-meta-value" style="color: var(--accent-color); font-weight:700;">${emp.leaveBalance.comp || 0} يوم</span>
          </div>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 24px;">
        <!-- ملفات ومسوغات التعيين المرفقة -->
        <div class="dashboard-panel" style="padding:16px;">
          <h4 style="font-size:15px; margin-bottom:12px; font-weight:700;">المستندات ومسوغات التعيين المرفوعة برمجياً</h4>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px 24px; max-height:220px; overflow-y:auto; padding-left:10px;">
            ${docsAttachedHtml}
          </div>
        </div>

        <div class="dashboard-panel" style="padding: 16px;">
          <h4 style="font-size: 15px; margin-bottom: 14px; font-weight: 700; display:flex; justify-content:space-between;">
            <span>تفاصيل تقييم الأداء والـ KPIs المطور</span>
            <span style="color: var(--accent-color)">المعدل الإجمالي: ${emp.kpis ? emp.kpis.average : 0}%</span>
          </h4>
          
          <div class="kpi-container" style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="kpi-row">
              <div class="kpi-info"><span>جودة مخرجات العمل</span><span>${emp.kpis ? emp.kpis.quality : 0}%</span></div>
              <div class="kpi-bar-bg"><div class="kpi-bar-fill" style="width: ${emp.kpis ? emp.kpis.quality : 0}%;"></div></div>
            </div>
            <div class="kpi-row">
              <div class="kpi-info"><span>معدل الإنتاجية وسرعة الإنجاز</span><span>${emp.kpis ? emp.kpis.productivity : 0}%</span></div>
              <div class="kpi-bar-bg"><div class="kpi-bar-fill" style="width: ${emp.kpis ? emp.kpis.productivity : 0}%;"></div></div>
            </div>
            <div class="kpi-row">
              <div class="kpi-info"><span>الالتزام بمواعيد العمل والحضور</span><span>${emp.kpis ? emp.kpis.punctuality : 0}%</span></div>
              <div class="kpi-bar-bg"><div class="kpi-bar-fill" style="width: ${emp.kpis ? emp.kpis.punctuality : 0}%;"></div></div>
            </div>
            <div class="kpi-row">
              <div class="kpi-info"><span>حل المشكلات والتفكير الإبداعي</span><span>${emp.kpis ? emp.kpis.problemSolving : 0}%</span></div>
              <div class="kpi-bar-bg"><div class="kpi-bar-fill" style="width: ${emp.kpis ? emp.kpis.problemSolving : 0}%;"></div></div>
            </div>
            <div class="kpi-row">
              <div class="kpi-info"><span>التعاون والعمل الجماعي</span><span>${emp.kpis ? emp.kpis.cooperation : 0}%</span></div>
              <div class="kpi-bar-bg"><div class="kpi-bar-fill" style="width: ${emp.kpis ? emp.kpis.cooperation : 0}%;"></div></div>
            </div>
            <div class="kpi-row">
              <div class="kpi-info"><span>مهارات الاتصال والتواصل الفعال</span><span>${emp.kpis ? emp.kpis.communication : 0}%</span></div>
              <div class="kpi-bar-bg"><div class="kpi-bar-fill" style="width: ${emp.kpis ? emp.kpis.communication : 0}%;"></div></div>
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div class="dashboard-panel" style="padding: 16px; max-height: 250px; overflow-y: auto;">
            <h4 style="font-size: 14px; margin-bottom: 12px; font-weight: 700; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom:8px;">سجل الحضور الأخير (5 أيام)</h4>
            ${attendanceRows}
          </div>
          <div class="dashboard-panel" style="padding: 16px; max-height: 250px; overflow-y: auto;">
            <h4 style="font-size: 14px; margin-bottom: 12px; font-weight: 700; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom:8px;">سجل الجزاءات والمكافآت التابع</h4>
            <div class="incident-logs">${incidentLogsHtml}</div>
          </div>
        </div>
      </div>
    </div>
  `;
  
  // التحكم بظهور زر الحذف للمسؤول فقط
  const deleteBtn = document.getElementById('btn-delete-emp-permanent');
  if (deleteBtn) {
    deleteBtn.style.display = currentUser.role === 'Admin' ? 'inline-flex' : 'none';
  }

  openModal('modal-view-profile');
  lucide.createIcons();
}


// ==================== 6. الحضور والانصراف ومواعيد المشاريع (Attendance) ====================
function loadAttendanceTable() {
  const tbody = document.getElementById('attendance-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const filterDate = document.getElementById('attendance-filter-date').value;
  const activeEmps = employees.filter(emp => emp.status !== 'Terminated');
  
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  let present = 0, late = 0, absent = 0;
  
  if (visibleEmps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 32px;">لا يوجد سجل حضور للموظفين المتاحين.</td></tr>`;
    return;
  }

  // فرز تصاعدي للرقم الوظيفي
  visibleEmps.sort((a, b) => a.id.localeCompare(b.id));

  visibleEmps.forEach(emp => {
    let log = emp.attendanceLogs.find(l => l.date === filterDate);
    
    let checkInVal = '';
    let checkOutVal = '';
    let statusClass = 'attendance-absent';
    let statusTxt = 'غائب';
    
    if (log) {
      checkInVal = log.checkIn || '';
      checkOutVal = log.checkOut || '';
      
      if (log.status === 'On-Time') { statusClass = 'attendance-on-time'; statusTxt = 'منضبط'; present++; }
      else if (log.status === 'Late') { statusClass = 'attendance-late'; statusTxt = 'متأخر'; present++; late++; }
      else if (log.status === 'Absent') { statusClass = 'attendance-absent'; statusTxt = 'غائب'; absent++; }
      else if (log.status === 'Excused') { statusClass = 'attendance-excused'; statusTxt = 'إجازة/عذر'; present++; }
    } else {
      absent++;
    }

    tbody.innerHTML += `
      <tr>
        <td style="font-weight: 700; color: var(--accent-color);">${emp.id}</td>
        <td>
          <div class="employee-cell">
            <div class="employee-cell-avatar">${emp.name.charAt(0)}</div>
            <span class="employee-cell-name">${emp.name}</span>
          </div>
        </td>
        <td>${emp.department}</td>
        <td>
          <input type="time" class="form-control" style="width: 120px; padding: 6px;" value="${checkInVal}" 
            onchange="updateManualAttendance('${emp.id}', '${filterDate}', 'checkIn', this.value)">
        </td>
        <td>
          <input type="time" class="form-control" style="width: 120px; padding: 6px;" value="${checkOutVal}" 
            onchange="updateManualAttendance('${emp.id}', '${filterDate}', 'checkOut', this.value)">
        </td>
        <td><span class="attendance-badge ${statusClass}">${statusTxt}</span></td>
        <td>
          <button class="btn btn-secondary btn-mini" onclick="markAbsent('${emp.id}', '${filterDate}')">غياب</button>
          <button class="btn btn-secondary btn-mini" onclick="markExcused('${emp.id}', '${filterDate}')">عذر</button>
        </td>
      </tr>
    `;
  });

  document.getElementById('attend-stat-active').textContent = present;
  document.getElementById('attend-stat-late').textContent = late;
  document.getElementById('attend-stat-absent').textContent = absent;
  
  const percentage = visibleEmps.length > 0 ? Math.round((present / visibleEmps.length) * 100) : 0;
  document.getElementById('attend-stat-percentage').textContent = `${percentage}%`;
}

function resetAttendanceDate() {
  document.getElementById('attendance-filter-date').value = selectedDate;
  loadAttendanceTable();
}

function updateManualAttendance(empId, dateStr, type, value) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  let log = emp.attendanceLogs.find(l => l.date === dateStr);
  if (!log) {
    log = { date: dateStr, checkIn: '', checkOut: '', status: 'On-Time' };
    emp.attendanceLogs.unshift(log);
  }
  
  log[type] = value;
  
  if (log.checkIn) {
    let targetCheckIn = "09:00";
    const proj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
    if (proj && proj.checkInTime) {
      targetCheckIn = proj.checkInTime;
    }
    
    const targetHours = parseInt(targetCheckIn.split(':')[0]);
    const targetMinutes = parseInt(targetCheckIn.split(':')[1]);
    
    const hours = parseInt(log.checkIn.split(':')[0]);
    const minutes = parseInt(log.checkIn.split(':')[1]);
    
    log.status = (hours > targetHours || (hours === targetHours && minutes > targetMinutes)) ? 'Late' : 'On-Time';
  }
  
  saveAndRefresh();
  showToast("تم تحديث وقت الحضور/الانصراف يدوياً.");
}

function markAbsent(empId, dateStr) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  let log = emp.attendanceLogs.find(l => l.date === dateStr);
  if (!log) {
    log = { date: dateStr, checkIn: '', checkOut: '', status: 'Absent' };
    emp.attendanceLogs.unshift(log);
  } else {
    log.checkIn = ''; log.checkOut = ''; log.status = 'Absent';
  }
  
  recalculateAttendanceKpi(emp);
  saveAndRefresh();
  showToast(`تم تسجيل غياب الموظف ${emp.name}`, 'warning');
}

function markExcused(empId, dateStr) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  let log = emp.attendanceLogs.find(l => l.date === dateStr);
  if (!log) {
    log = { date: dateStr, checkIn: '', checkOut: '', status: 'Excused' };
    emp.attendanceLogs.unshift(log);
  } else {
    log.checkIn = ''; log.checkOut = ''; log.status = 'Excused';
  }
  saveAndRefresh();
  showToast(`تم تسجيل الموظف ${emp.name} كإجازة بعذر.`);
}

function recalculateAttendanceKpi(emp) {
  const totalDays = emp.attendanceLogs.length;
  if (totalDays === 0) return;
  const absents = emp.attendanceLogs.filter(l => l.status === 'Absent').length;
  const lates = emp.attendanceLogs.filter(l => l.status === 'Late').length;
  
  let score = 100 - (absents * 10) - (lates * 2);
  emp.kpis.attendance = Math.max(0, score);
}

function filterAttendance() {
  const query = document.getElementById('search-attendance').value.toLowerCase().trim();
  const rows = document.getElementById('attendance-table-body').querySelectorAll('tr');
  
  rows.forEach(row => {
    const idText = row.cells[0].textContent.toLowerCase();
    const nameText = row.querySelector('.employee-cell-name').textContent.toLowerCase();
    
    if (nameText.includes(query) || idText.includes(query)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

function getProjectScheduledTimes(proj, dateStr) {
  const defaultTimes = { checkIn: "08:00", checkOut: "17:00", note: "" };
  if (!proj) return defaultTimes;
  if (!proj.weeklySchedule) {
    return {
      checkIn: proj.checkInTime || "08:00",
      checkOut: proj.checkOutTime || "17:00",
      note: ""
    };
  }
  const dateObj = new Date(dateStr);
  const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const dayName = dayNames[dateObj.getDay()];
  const sched = proj.weeklySchedule[dayName] || defaultTimes;
  return {
    checkIn: sched.checkIn || proj.checkInTime || "08:00",
    checkOut: sched.checkOut || proj.checkOutTime || "17:00",
    note: sched.note || ""
  };
}

function quickCheckIn() {
  const empId = document.getElementById('quick-attend-emp-select').value;
  const emp = employees.find(e => e.id === empId);
  
  if (emp) {
    let log = emp.attendanceLogs.find(l => l.date === selectedDate);
    const customTime = document.getElementById('quick-attend-time').value;
    
    let timeStr;
    let hoursVal, minutesVal;
    
    if (customTime) {
      timeStr = customTime;
      hoursVal = parseInt(customTime.split(':')[0]);
      minutesVal = parseInt(customTime.split(':')[1]);
    } else {
      const now = new Date();
      hoursVal = now.getHours();
      minutesVal = now.getMinutes();
      timeStr = `${String(hoursVal).padStart(2, '0')}:${String(minutesVal).padStart(2, '0')}`;
    }
    
    if (log && (log.status === 'On-Time' || log.status === 'Late')) {
      showToast("الموظف مسجل حضور بالفعل اليوم!", 'warning');
      closeModal('modal-quick-attendance');
      return;
    }
    
    const proj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
    const sched = getProjectScheduledTimes(proj, selectedDate);
    let targetCheckIn = sched.checkIn;
    
    let isLate = false;
    if (targetCheckIn) {
      const targetHours = parseInt(targetCheckIn.split(':')[0]);
      const targetMinutes = parseInt(targetCheckIn.split(':')[1]);
      isLate = (hoursVal > targetHours || (hoursVal === targetHours && minutesVal > targetMinutes));
    }
    
    const logStatus = isLate ? 'Late' : 'On-Time';
    
    if (log) {
      log.checkIn = timeStr;
      log.status = logStatus;
    } else {
      log = { date: selectedDate, checkIn: timeStr, checkOut: '', status: logStatus };
      emp.attendanceLogs.unshift(log);
    }
    
    const logVis = proj ? `project:${proj.id}` : 'all';
    logActivity(`حضور سريع: ${emp.name} (${emp.id}) الساعة ${timeStr} (مستهدف اليوم: ${targetCheckIn || 'غير محدد'})`, 'success', logVis);
    showToast(`سجل حضور ${emp.name} اليوم الساعة ${timeStr}`);
    closeModal('modal-quick-attendance');
    saveAndRefresh();
  }
}

function quickCheckOut() {
  const empId = document.getElementById('quick-checkout-emp-select').value;
  const emp = employees.find(e => e.id === empId);
  
  if (emp) {
    let log = emp.attendanceLogs.find(l => l.date === selectedDate);
    const customTime = document.getElementById('quick-checkout-time').value;
    
    let timeStr;
    if (customTime) {
      timeStr = customTime;
    } else {
      const now = new Date();
      timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }
    
    if (!log || log.status === 'Absent') {
      showToast("الموظف لم يسجل حضوراً اليوم ليتمكن من الخروج!", 'error');
      closeModal('modal-quick-checkout');
      return;
    }
    
    log.checkOut = timeStr;
    const proj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
    const logVis = proj ? `project:${proj.id}` : 'all';
    logActivity(`انصراف سريع: ${emp.name} (${emp.id}) الساعة ${timeStr}`, 'info', logVis);
    showToast(`سجل انصراف ${emp.name} اليوم الساعة ${timeStr}`);
    closeModal('modal-quick-checkout');
    saveAndRefresh();
  }
}


// ==================== 7. إدارة الإجازات والترحيل (Leaves) ====================
// ==================== 7. إدارة الإجازات والترحيل (Leaves) ====================
function renderLeavesTable() {
  const tbody = document.getElementById('leaves-table-body');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  // فلترة السجلات للموظفين المسموحين
  const visibleStaff = currentUser.role === 'Admin'
    ? employees.filter(emp => emp.employmentType === 'Staff')
    : employees.filter(emp => emp.employmentType === 'Staff' && projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  const visibleLeaves = leaves.filter(req => currentUser.role === 'Admin' || visibleStaff.some(s => s.id === req.employeeId));
  
  if (visibleLeaves.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 32px;">لا يوجد طلبات إجازة مسجلة.</td></tr>`;
    return;
  }
  
  visibleLeaves.forEach(req => {
    let statusClass = 'badge-onboarding';
    let statusTxt = 'معلق (Pending)';
    if (req.status === 'Approved') { statusClass = 'badge-active'; statusTxt = 'مقبول'; }
    else if (req.status === 'Rejected') { statusClass = 'badge-terminated'; statusTxt = 'مرفوض'; }
    
    let typeTxt = 'سنوية اعتيادية';
    if (req.type === 'comp') typeTxt = 'بدل راحة';
    else if (req.type === 'publicHoliday') typeTxt = 'بدل إجازة رسمية';
    else if (req.type === 'unpaid') typeTxt = 'بدون راتب';
    else if (req.type === 'excused') typeTxt = 'غياب بإذن';
    else if (req.type === 'unexcused') typeTxt = 'غياب بدون إذن';
    else if (req.type === 'sick') typeTxt = 'مرضية';
    else if (req.type === 'emergency') typeTxt = 'طارئة عارضة';

    tbody.innerHTML += `
      <tr>
        <td><span style="font-weight: 600;">${req.employeeName}</span></td>
        <td style="font-weight: 700; color: var(--accent-color);">${req.employeeId}</td>
        <td><span class="badge" style="background:rgba(139,92,246,0.06); border:1px solid rgba(139,92,246,0.15); color:var(--accent-color); font-size:12px;">${typeTxt}</span></td>
        <td>${req.startDate}</td>
        <td>${req.endDate}</td>
        <td>${req.days} يوم</td>
        <td style="max-width: 150px; font-size:12px;" title="${req.reason || ''}">${req.reason || '--'}</td>
        <td><span class="badge ${statusClass}">${statusTxt}</span></td>
        <td>
          ${req.status === 'Pending' ? `
            <div style="display:flex; gap:6px;">
              <button class="btn btn-success btn-mini" onclick="approveLeave('${req.id}')">قبول</button>
              <button class="btn btn-secondary btn-mini" onclick="rejectLeave('${req.id}')" style="color:var(--danger)">رفض</button>
            </div>
          ` : `<span style="color:var(--text-muted); font-size:12px;">مغلق</span>`}
        </td>
      </tr>
    `;
  });
}

function renderLeaveBalances() {
  const balancesTbody = document.getElementById('leave-balances-table-body');
  if (!balancesTbody) return;
  
  balancesTbody.innerHTML = '';
  
  // فلترة الأرصدة للموظفين (Staff) فقط
  const staffEmployees = employees.filter(emp => emp.status !== 'Terminated' && emp.employmentType === 'Staff');
  const visibleStaff = currentUser.role === 'Admin'
    ? staffEmployees
    : staffEmployees.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  // فرز تصاعدي للرقم الوظيفي
  visibleStaff.sort((a, b) => a.id.localeCompare(b.id));

  // جلب إعدادات قانون العمل
  const isEgyLawActive = localStorage.getItem('novahr_org_egy_law') !== 'false';
  const leavesInfoPanel = document.getElementById('leaves-egy-law-info-panel');
  if (leavesInfoPanel) {
    leavesInfoPanel.style.display = isEgyLawActive ? 'block' : 'none';
  }

  visibleStaff.forEach(emp => {
    let legalQuota = emp.leaveBalance.annual;
    let siteBonus = 0;
    
    if (isEgyLawActive) {
      legalQuota = 21;
      const calculatedService = calculateYearsOfService(emp.hireDate, null);
      if (emp.age >= 50 || calculatedService >= 10) legalQuota = 30;
      
      const activeProj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
      if (activeProj && activeProj.isRemote) {
        siteBonus = 7;
      }
    }
    
    const totalQuota = legalQuota + siteBonus;
    
    // إذا كان الموظف في مشروع منطقة نائية، يجب احتساب الإضافة الشهرية التراكمية الدقيقة: (الرصيد الاعتيادي / 12) + (7 / 12)
    const activeProj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
    let monthAdded;
    if (activeProj && activeProj.isRemote) {
      monthAdded = parseFloat((totalQuota / 12).toFixed(2));
    } else {
      monthAdded = emp.leaveStats ? emp.leaveStats.monthAdded : parseFloat((totalQuota / 12).toFixed(2));
    }
    
    const currentMonthStr = selectedDate.substring(0, 7);
    let monthConsumed = 0;
    let yearConsumed = 0;
    
    leaves.forEach(req => {
      if (req.employeeId === emp.id && req.status === 'Approved' && req.type === 'annual') {
        yearConsumed += req.days;
        if (req.startDate.substring(0, 7) === currentMonthStr) {
          monthConsumed += req.days;
        }
      }
    });

    const totalAvailable = (emp.leaveBalance.annual || 0) + (emp.carriedOverLeaves || 0);

    balancesTbody.innerHTML += `
      <tr>
        <td style="font-weight:700; color:var(--accent-color);">${emp.id}</td>
        <td style="font-weight:600;">${emp.name}</td>
        <td>${emp.age || 25} سنة</td>
        <td>${calculateYearsOfService(emp.hireDate, null)} سنة</td>
        <td><span style="font-weight:700;">${totalQuota} أيام</span> ${siteBonus > 0 ? `<small style="color:var(--success);">(+7 موقع)</small>` : ''}</td>
        <td style="color:var(--info); font-weight:700;">+ ${monthAdded}</td>
        <td style="color:var(--warning); font-weight:700;">${monthConsumed} يوم</td>
        <td style="color:var(--danger); font-weight:700;">${yearConsumed} يوم</td>
        <td style="color:var(--info); font-weight:800;">${emp.carriedOverLeaves || 0} يوم</td>
        <td style="color:var(--success); font-weight:800;">${emp.leaveBalance.annual} يوم</td>
        <td style="color:var(--success); font-weight:900; font-size:15px; background:rgba(16,185,129,0.05);">${totalAvailable} يوم</td>
        <td style="font-weight:700; color:var(--warning);">${emp.leaveBalance.comp || 0} يوم</td>
        <td>
          <button class="btn btn-secondary btn-mini" onclick="openEditLeaveBalances('${emp.id}')" title="تعديل الأرصدة">
            <i data-lucide="edit-3" style="width:12px;height:12px;"></i>
          </button>
        </td>
      </tr>
    `;
  });
}

window.runMonthlyLeaveAccrual = function() {
  if (!confirm("هل أنت متأكد من رغبتك في تشغيل دورة احتساب الإجازات الشهرية وإضافة المخصص الشهري لكافة الموظفين؟")) {
    return;
  }
  
  const isEgyLawActive = localStorage.getItem('novahr_org_egy_law') !== 'false';
  let processedCount = 0;
  
  employees.forEach(emp => {
    if (emp.status !== 'Terminated' && emp.employmentType === 'Staff') {
      let legalQuota = emp.leaveBalance.annual;
      let siteBonus = 0;
      
      if (isEgyLawActive) {
        legalQuota = 21;
        const calculatedService = calculateYearsOfService(emp.hireDate, null);
        if (emp.age >= 50 || calculatedService >= 10) legalQuota = 30;
        
        const activeProj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
        if (activeProj && activeProj.isRemote) {
          siteBonus = 7;
        }
      }
      
      const totalQuota = legalQuota + siteBonus;
      
      // احتساب القيمة المضافة الشهرية
      const activeProj = projects.find(p => p.assignedEmployees.includes(emp.id) && p.status === 'Active');
      let monthAdded;
      if (activeProj && activeProj.isRemote) {
        monthAdded = parseFloat((totalQuota / 12).toFixed(2));
      } else {
        monthAdded = emp.leaveStats && emp.leaveStats.monthAdded !== undefined
          ? parseFloat(emp.leaveStats.monthAdded)
          : parseFloat((totalQuota / 12).toFixed(2));
      }
        
      emp.leaveBalance.annual = parseFloat((emp.leaveBalance.annual + monthAdded).toFixed(2));
      processedCount++;
    }
  });
  
  logActivity(`تم تشغيل دورة احتساب الإجازات الشهرية بنجاح لعدد ${processedCount} موظف.`, 'success');
  showToast(`تم إضافة الأرصدة الشهرية بنجاح لـ ${processedCount} موظف.`);
  saveAndRefresh();
}

function openEditLeaveBalances(empId) {
  const emp = employees.find(e => e.id === empId);
  if (emp) {
    document.getElementById('edit-leave-emp-id').value = emp.id;
    document.getElementById('edit-leave-emp-name-lbl').textContent = `${emp.name} (${emp.id})`;
    document.getElementById('edit-leave-annual-val').value = emp.leaveBalance.annual || 0;
    document.getElementById('edit-leave-carried-val').value = emp.carriedOverLeaves || 0;
    document.getElementById('edit-leave-accrued-val').value = emp.leaveStats ? emp.leaveStats.monthAdded : 1.75;
    document.getElementById('edit-leave-year-consumed-val').value = emp.leaveStats ? emp.leaveStats.yearConsumed : 0;
    document.getElementById('edit-leave-comp-val').value = emp.leaveBalance.comp || 0;
    
    openModal('modal-edit-leave-balances');
  }
}

function submitEditLeaveBalances() {
  const empId = document.getElementById('edit-leave-emp-id').value;
  const annual = parseInt(document.getElementById('edit-leave-annual-val').value) || 0;
  const carried = parseInt(document.getElementById('edit-leave-carried-val').value) || 0;
  const accrued = parseFloat(document.getElementById('edit-leave-accrued-val').value) || 0;
  const consumed = parseInt(document.getElementById('edit-leave-year-consumed-val').value) || 0;
  const comp = parseInt(document.getElementById('edit-leave-comp-val').value) || 0;

  const emp = employees.find(e => e.id === empId);
  if (emp) {
    emp.leaveBalance.annual = annual;
    emp.carriedOverLeaves = carried;
    emp.leaveBalance.comp = comp;
    
    if (!emp.leaveStats) emp.leaveStats = {};
    emp.leaveStats.monthAdded = accrued;
    emp.leaveStats.yearConsumed = consumed;

    logActivity(`تعديل يدوي لأرصدة إجازات الموظف ${emp.name} (المرحل: ${carried}، السنوي: ${annual}، الراحات: ${comp})`, 'warning');
    showToast("تم تحديث مخصصات الأرصدة بنجاح!");
    closeModal('modal-edit-leave-balances');
    saveAndRefresh();
  }
}

function submitAddLeave() {
  const empId = document.getElementById('leave-emp-select').value;
  const emp = employees.find(e => e.id === empId);
  const type = document.getElementById('leave-type').value;
  const days = parseInt(document.getElementById('leave-days').value);
  const startDate = document.getElementById('leave-start').value;
  const endDate = document.getElementById('leave-end').value;
  const reason = document.getElementById('leave-reason').value.trim();
  
  if (!emp) return;

  const totalLeavesAvail = (emp.leaveBalance.annual || 0) + (emp.carriedOverLeaves || 0);

  if (type === 'annual') {
    if (totalLeavesAvail < days) {
      if (!confirm(`رصيد الموظف المتاح السنوي + المرحل (${totalLeavesAvail} يوم) أقل من المطلوب (${days} يوم). هل تريد المتابعة؟`)) {
        return;
      }
    }
  } else if (type === 'comp' || type === 'publicHoliday' || type === 'sick' || type === 'emergency') {
    const balance = emp.leaveBalance[type] || 0;
    if (balance < days) {
      if (!confirm(`رصيد الموظف المتبقي (${balance} يوم) أقل من المطلوب (${days} يوم). هل تريد المتابعة؟`)) {
        return;
      }
    }
  }

  const newLeave = {
    id: 'LEV' + Date.now(),
    employeeId: emp.id,
    employeeName: emp.name,
    type: type,
    startDate: startDate,
    endDate: endDate,
    days: days,
    reason: reason,
    status: 'Pending'
  };

  leaves.unshift(newLeave);
  logActivity(`طلب إجازة/غياب جديد للموظف ${emp.name} (${emp.id}) لـ ${days} يوم.`, 'warning');
  showToast("تم تقديم طلب الإجازة بنجاح.");
  
  document.getElementById('form-add-leave').reset();
  closeModal('modal-add-leave');
  saveAndRefresh();
}

function approveLeave(leaveId) {
  const req = leaves.find(l => l.id === leaveId);
  if (!req) return;
  
  const emp = employees.find(e => e.id === req.employeeId);
  if (emp) {
    if (req.type === 'annual') {
      let daysToDeduct = req.days;
      
      // الخصم التراكمي
      if ((emp.carriedOverLeaves || 0) >= daysToDeduct) {
        emp.carriedOverLeaves -= daysToDeduct;
      } else {
        daysToDeduct -= (emp.carriedOverLeaves || 0);
        emp.carriedOverLeaves = 0;
        emp.leaveBalance.annual = Math.max(0, (emp.leaveBalance.annual || 0) - daysToDeduct);
      }
      
      if (!emp.leaveStats) emp.leaveStats = {};
      emp.leaveStats.yearConsumed = (emp.leaveStats.yearConsumed || 0) + req.days;
      
    } else if (req.type === 'comp' || req.type === 'publicHoliday' || req.type === 'sick' || req.type === 'emergency') {
      const currentBalance = emp.leaveBalance[req.type] || 0;
      emp.leaveBalance[req.type] = Math.max(0, currentBalance - req.days);
    }
    
    // تسجيل الحضور والغياب
    const start = new Date(req.startDate);
    const end = new Date(req.endDate);
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      const log = emp.attendanceLogs.find(l => l.date === dateStr);
      const attendanceStatus = req.type === 'unexcused' ? 'Absent' : 'Excused';
      
      if (!log) {
        emp.attendanceLogs.unshift({ date: dateStr, checkIn: '', checkOut: '', status: attendanceStatus });
      } else {
        log.status = attendanceStatus;
      }
    }
    
    req.status = 'Approved';
    logActivity(`تمت الموافقة على طلب إجازة ${emp.name} (${emp.id}) نوع (${req.type})`, 'success');
    showToast(`تم الموافقة على إجازة ${emp.name}`);
    saveAndRefresh();
  }
}

function rejectLeave(leaveId) {
  const req = leaves.find(l => l.id === leaveId);
  if (req) {
    req.status = 'Rejected';
    logActivity(`تم رفض طلب إجازة الموظف: ${req.employeeName} (${req.employeeId})`, 'danger');
    showToast(`تم رفض طلب الإجازة`, 'warning');
    saveAndRefresh();
  }
}

function filterLeaves() {
  const query = document.getElementById('search-leaves').value.toLowerCase().trim();
  const rows = document.getElementById('leaves-table-body').querySelectorAll('tr');
  
  rows.forEach(row => {
    const nameText = row.cells[0].textContent.toLowerCase();
    const idText = row.cells[1].textContent.toLowerCase();
    if (nameText.includes(query) || idText.includes(query)) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}


// ==================== 8. إدارة المشاريع ومراكز التكلفة والبدلات (Projects) ====================
function renderProjectsList() {
  const container = document.getElementById('projects-list-container');
  if (!container) return;
  
  container.innerHTML = '';
  
  const visibleProjects = currentUser.role === 'Admin'
    ? projects
    : projects.filter(p => currentUser.allowedProjects.includes(p.id));

  if (visibleProjects.length === 0) {
    container.innerHTML = `<p style="grid-column: span 3; text-align: center; color: var(--text-muted); padding: 32px;">لا توجد مشاريع مسموح لك بإدارتها حالياً.</p>`;
    return;
  }
  
  visibleProjects.forEach(p => {
    let payrollCost = 0;
    
    const empTags = p.assignedEmployees.map(empId => {
      const emp = employees.find(e => e.id === empId);
      if (!emp) return '';
      
      let cost = emp.salaryType === 'daily' ? (emp.dailyWage * 26) : emp.salary;
      cost += emp.transportAllowance || 0;
      payrollCost += cost;
      
      return `
        <span class="project-user-tag" title="الراتب/اليومية + البدلات: ${cost.toLocaleString()} جنيه">
          ${emp.name} (${emp.id})
        </span>
      `;
    }).join('');
    
    const allowanceVal = payrollCost * ((p.allowanceRate || 10) / 100);
    const totalProjectCost = payrollCost + allowanceVal;
    
    let statusClass = 'badge-active';
    let statusTxt = 'نشط (Active)';
    if (p.status === 'Completed') { statusClass = 'badge-onboarding'; statusTxt = 'مكتمل'; }
    else if (p.status === 'Paused') { statusClass = 'badge-suspended'; statusTxt = 'متوقف'; }

    const targetCheckIn = p.checkInTime || '08:00';
    const targetCheckOut = p.checkOutTime || '17:00';

    container.innerHTML += `
      <div class="project-card">
        <div class="project-header">
          <span class="project-title">${p.name} ${p.isRemote ? `<span class="badge" style="background: rgba(139, 92, 246, 0.15); color: #a78bfa; border: 1px solid rgba(139, 92, 246, 0.3); font-size:11px; padding: 2px 6px; margin-right:8px; display:inline-flex; align-items:center; gap:4px;"><i data-lucide="map-pin" style="width:10px;height:10px;"></i>منطقة نائية</span>` : ''}</span>
          <span class="badge ${statusClass}">${statusTxt}</span>
        </div>
        <p style="font-size:13px; color:var(--text-secondary); margin-bottom:14px; line-height:1.6; min-height:40px;">${p.description}</p>
        
        <div class="project-meta-info" style="background: rgba(255,255,255,0.02); padding: 12px; border-radius: 8px; border: 1px solid var(--glass-border); display:flex; flex-direction:column; gap:6px;">
          <div class="project-meta-item">
            <span>مركز التكلفة (Cost Center):</span>
            <span style="font-weight:700; color:var(--info);">${p.costCenter}</span>
          </div>
          <div class="project-meta-item">
            <span>أوقات العمل المعتمدة:</span>
            <span style="font-weight:700; color:var(--accent-color);">${targetCheckIn} - ${targetCheckOut}</span>
          </div>
          
          ${p.memoFileName ? `
            <div class="project-meta-item" style="color:var(--success);">
              <span>مذكرة المواعيد المرفقة:</span>
              <span style="font-weight:700;"><i data-lucide="file-text" style="width:12px;height:12px;vertical-align:middle;margin-left:4px;"></i>${p.memoFileName}</span>
            </div>
          ` : ''}
          
          <div class="project-meta-item">
            <span>معدل بدلات المشروع:</span>
            <span style="font-weight:700; color:var(--warning);">${p.allowanceRate || 10}%</span>
          </div>
          <div class="project-meta-item" style="margin-top: 6px; border-top: 1px dashed rgba(255,255,255,0.08); padding-top: 6px;">
            <span>تكلفة الرواتب الشهرية المسكنة:</span>
            <span style="font-weight:700;">${payrollCost.toLocaleString()} ج</span>
          </div>
          <div class="project-meta-item">
            <span>قيمة البدلات المضافة:</span>
            <span style="font-weight:700; color:var(--warning);">+ ${allowanceVal.toLocaleString()} ج</span>
          </div>
          <div class="project-meta-item" style="margin-top: 6px; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 6px;">
            <span style="font-weight:800; color:var(--success);">إجمالي تكلفة الموارد البشرية:</span>
            <span style="font-weight:800; color:var(--success); font-size:14px;">${totalProjectCost.toLocaleString()} جنيه</span>
          </div>
        </div>

        <div style="margin-top:12px; font-size:12px; font-weight:700; color:var(--text-muted);">طاقم العمل المسكن على هذا المشروع:</div>
        <div class="project-assigned-users">
          ${empTags || '<span style="font-size:11px; color:var(--text-muted);">لا يوجد طاقم عمل مسكن.</span>'}
        </div>

        <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:20px; border-top: 1px solid rgba(255,255,255,0.05); padding-top:12px;">
          <button class="btn btn-secondary btn-mini" onclick="openEditProjectModal('${p.id}')" style="color:var(--info);">تعديل</button>
          <button class="btn btn-secondary btn-mini" onclick="toggleProjectStatus('${p.id}')">تغيير الحالة</button>
          <button class="btn btn-secondary btn-mini" onclick="openAssignProjectEmpModal('${p.id}')" style="color:var(--accent-color);">تسكين موظف وإرفاق مستندات</button>
          ${currentUser.role === 'Admin' ? `<button class="btn btn-secondary btn-mini" onclick="deleteProject('${p.id}')" style="color:var(--danger);">حذف</button>` : ''}
        </div>
      </div>
    `;
  });
}

function simulateProjectMemoUpload(input) {
  if (input.files && input.files[0]) {
    const name = input.files[0].name;
    const txtSpan = document.getElementById('txt-proj-memo-file-name');
    if (txtSpan) {
      txtSpan.textContent = `مرفق: ${name}`;
      txtSpan.setAttribute('data-filename', name);
    }
    showToast(`تم رفع مذكرة المواعيد للمشروع بنجاح: ${name}`);
  }
}

function submitAddProject() {
  const name = document.getElementById('proj-name').value.trim();
  const costCenter = document.getElementById('proj-cost-center').value.trim();
  const allowance = parseFloat(document.getElementById('proj-allowance').value) || 10;
  const isRemote = document.getElementById('proj-is-remote').checked;
  const desc = document.getElementById('proj-desc').value.trim();
  
  const memoSpan = document.getElementById('txt-proj-memo-file-name');
  const memoFile = memoSpan ? memoSpan.getAttribute('data-filename') || "" : "";

  if (!name || !costCenter) {
    alert("يرجى ملء الاسم ورمز مركز التكلفة.");
    return;
  }

  const weeklySchedule = {
    saturday: { checkIn: document.getElementById('ws-sat-in').value, checkOut: document.getElementById('ws-sat-out').value, note: document.getElementById('ws-sat-note').value.trim() },
    sunday: { checkIn: document.getElementById('ws-sun-in').value, checkOut: document.getElementById('ws-sun-out').value, note: document.getElementById('ws-sun-note').value.trim() },
    monday: { checkIn: document.getElementById('ws-mon-in').value, checkOut: document.getElementById('ws-mon-out').value, note: document.getElementById('ws-mon-note').value.trim() },
    tuesday: { checkIn: document.getElementById('ws-tue-in').value, checkOut: document.getElementById('ws-tue-out').value, note: document.getElementById('ws-tue-note').value.trim() },
    wednesday: { checkIn: document.getElementById('ws-wed-in').value, checkOut: document.getElementById('ws-wed-out').value, note: document.getElementById('ws-wed-note').value.trim() },
    thursday: { checkIn: document.getElementById('ws-thu-in').value, checkOut: document.getElementById('ws-thu-out').value, note: document.getElementById('ws-thu-note').value.trim() },
    friday: { checkIn: document.getElementById('ws-fri-in').value, checkOut: document.getElementById('ws-fri-out').value, note: document.getElementById('ws-fri-note').value.trim() }
  };

  const newProj = {
    id: 'PRJ' + Date.now(),
    name: name,
    description: desc,
    costCenter: costCenter,
    allowanceRate: allowance,
    isRemote: isRemote,
    checkInTime: weeklySchedule.sunday.checkIn || "08:00",
    checkOutTime: weeklySchedule.sunday.checkOut || "17:00",
    weeklySchedule: weeklySchedule,
    memoFileName: memoFile,
    assignedEmployees: [],
    status: 'Active'
  };

  projects.push(newProj);
  logActivity(`تم إنشاء مشروع جديد: ${name} بجدول مواعيد أسبوعي مخصص`, 'success');
  showToast(`تم إضافة مشروع ${name} بنجاح.`);
  
  document.getElementById('form-add-project').reset();
  if (memoSpan) memoSpan.textContent = "";
  closeModal('modal-add-project');
  saveAndRefresh();
}

function deleteProject(id) {
  if (confirm("هل تريد حذف هذا المشروع نهائياً؟")) {
    const idx = projects.findIndex(p => p.id === id);
    if (idx !== -1) {
      logActivity(`حذف مشروع: ${projects[idx].name}`, 'danger');
      projects.splice(idx, 1);
      saveAndRefresh();
      showToast("تم حذف المشروع.");
    }
  }
}

function toggleProjectStatus(id) {
  const p = projects.find(proj => proj.id === id);
  if (p) {
    if (p.status === 'Active') p.status = 'Paused';
    else if (p.status === 'Paused') p.status = 'Completed';
    else p.status = 'Active';
    logActivity(`تم تعديل حالة مشروع ${p.name}`, 'info');
    saveAndRefresh();
  }
}

// دالات تعديل المشروع المضافة حديثاً
function openEditProjectModal(projId) {
  const p = projects.find(proj => proj.id === projId);
  if (!p) return;
  
  document.getElementById('edit-proj-id').value = p.id;
  document.getElementById('edit-proj-name').value = p.name || '';
  document.getElementById('edit-proj-cost-center').value = p.costCenter || '';
  document.getElementById('edit-proj-allowance').value = p.allowanceRate || 10;
  document.getElementById('edit-proj-desc').value = p.description || '';
  document.getElementById('edit-proj-is-remote').checked = p.isRemote || false;
  
  const memoSpan = document.getElementById('edit-txt-proj-memo-file-name');
  if (memoSpan) {
    memoSpan.textContent = p.memoFileName ? `مرفق: ${p.memoFileName}` : '';
    memoSpan.setAttribute('data-filename', p.memoFileName || '');
  }
  
  // ملء جدول المواعيد الأسبوعية
  const ws = p.weeklySchedule || {};
  const days = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri'];
  const fullDays = { sat: 'saturday', sun: 'sunday', mon: 'monday', tue: 'tuesday', wed: 'wednesday', thu: 'thursday', fri: 'friday' };
  
  days.forEach(d => {
    const dayData = ws[fullDays[d]] || { checkIn: '', checkOut: '', note: '' };
    document.getElementById(`edit-ws-${d}-in`).value = dayData.checkIn || '';
    document.getElementById(`edit-ws-${d}-out`).value = dayData.checkOut || '';
    document.getElementById(`edit-ws-${d}-note`).value = dayData.note || '';
  });
  
  openModal('modal-edit-project');
}

function simulateEditProjectMemoUpload(input) {
  if (input.files && input.files[0]) {
    const name = input.files[0].name;
    const txtSpan = document.getElementById('edit-txt-proj-memo-file-name');
    if (txtSpan) {
      txtSpan.textContent = `مرفق: ${name}`;
      txtSpan.setAttribute('data-filename', name);
    }
    showToast(`تم رفع مذكرة المواعيد للمشروع بنجاح: ${name}`);
  }
}

function submitEditProject() {
  const id = document.getElementById('edit-proj-id').value;
  const name = document.getElementById('edit-proj-name').value.trim();
  const costCenter = document.getElementById('edit-proj-cost-center').value.trim();
  const allowance = parseFloat(document.getElementById('edit-proj-allowance').value) || 10;
  const isRemote = document.getElementById('edit-proj-is-remote').checked;
  const desc = document.getElementById('edit-proj-desc').value.trim();
  
  const memoSpan = document.getElementById('edit-txt-proj-memo-file-name');
  const memoFile = memoSpan ? memoSpan.getAttribute('data-filename') || "" : "";
  
  if (!name || !costCenter) {
    alert("يرجى ملء الحقول الإلزامية الاسم ورمز مركز التكلفة.");
    return;
  }
  
  const p = projects.find(proj => proj.id === id);
  if (!p) return;
  
  const weeklySchedule = {
    saturday: { checkIn: document.getElementById('edit-ws-sat-in').value, checkOut: document.getElementById('edit-ws-sat-out').value, note: document.getElementById('edit-ws-sat-note').value.trim() },
    sunday: { checkIn: document.getElementById('edit-ws-sun-in').value, checkOut: document.getElementById('edit-ws-sun-out').value, note: document.getElementById('edit-ws-sun-note').value.trim() },
    monday: { checkIn: document.getElementById('edit-ws-mon-in').value, checkOut: document.getElementById('edit-ws-mon-out').value, note: document.getElementById('edit-ws-mon-note').value.trim() },
    tuesday: { checkIn: document.getElementById('edit-ws-tue-in').value, checkOut: document.getElementById('edit-ws-tue-out').value, note: document.getElementById('edit-ws-tue-note').value.trim() },
    wednesday: { checkIn: document.getElementById('edit-ws-wed-in').value, checkOut: document.getElementById('edit-ws-wed-out').value, note: document.getElementById('edit-ws-wed-note').value.trim() },
    thursday: { checkIn: document.getElementById('edit-ws-thu-in').value, checkOut: document.getElementById('edit-ws-thu-out').value, note: document.getElementById('edit-ws-thu-note').value.trim() },
    friday: { checkIn: document.getElementById('edit-ws-fri-in').value, checkOut: document.getElementById('edit-ws-fri-out').value, note: document.getElementById('edit-ws-fri-note').value.trim() }
  };
  
  p.name = name;
  p.costCenter = costCenter;
  p.allowanceRate = allowance;
  p.description = desc;
  p.isRemote = isRemote;
  p.memoFileName = memoFile;
  p.weeklySchedule = weeklySchedule;
  
  p.checkInTime = weeklySchedule.sunday.checkIn || '08:00';
  p.checkOutTime = weeklySchedule.sunday.checkOut || '17:00';
  
  logActivity(`تم تعديل بيانات وتفاصيل مشروع: ${name}`, 'info');
  showToast(`تم تعديل مشروع ${name} بنجاح.`);
  
  document.getElementById('form-edit-project').reset();
  if (memoSpan) memoSpan.textContent = "";
  closeModal('modal-edit-project');
  saveAndRefresh();
}

function openAssignProjectEmpModal(projId) {
  document.getElementById('assign-proj-id').value = projId;
  document.getElementById('assign-emp-id').value = '';
  
  const proj = projects.find(p => p.id === projId);
  const projNameDisplay = document.getElementById('assign-proj-name-display');
  if (projNameDisplay) {
    projNameDisplay.value = proj ? proj.name : '';
  }
  
  const searchInput = document.getElementById('assign-emp-search');
  if (searchInput) searchInput.value = '';
  
  const matchesList = document.getElementById('assign-emp-matches-list');
  if (matchesList) {
    matchesList.style.display = 'none';
    matchesList.innerHTML = '';
  }
  
  const previewDiv = document.getElementById('assign-emp-details-preview');
  if (previewDiv) previewDiv.style.display = 'none';
  
  document.getElementById('txt-ticket-file').textContent = '';
  document.getElementById('txt-serki-file').textContent = '';
  document.getElementById('txt-leave-file').textContent = '';
  
  openModal('modal-assign-project-emp');
}

function simulateFileUpload(input, textId) {
  if (input.files && input.files[0]) {
    const fileName = input.files[0].name;
    document.getElementById(textId).textContent = `مرفق: ${fileName}`;
    showToast(`تم رفع الملف المادي بنجاح: ${fileName}`);
  }
}

// دالات البحث الذكي وتسكين الموظفين (Smart Search & Project Assignment)
function doSmartAssignSearch() {
  const query = document.getElementById('assign-emp-search').value;
  const matchesList = document.getElementById('assign-emp-matches-list');
  
  if (!matchesList) return;
  
  if (!query.trim()) {
    matchesList.style.display = 'none';
    matchesList.innerHTML = '';
    return;
  }
  
  const normalize = (txt) => {
    if (!txt) return '';
    return txt.replace(/[أإآا]/g, 'ا').replace(/[ةه]/g, 'ه').replace(/[ىي]/g, 'ي').trim().toLowerCase();
  };
  
  const normQuery = normalize(query);
  
  const matches = employees.filter(emp => {
    if (emp.status !== 'Active' && emp.status !== 'Onboarding') return false;
    const normName = normalize(emp.name);
    const normId = normalize(emp.id);
    return normName.includes(normQuery) || normId.includes(normQuery);
  });
  
  if (matches.length === 0) {
    matchesList.style.display = 'block';
    matchesList.innerHTML = `<div style="padding: 10px; color: var(--text-muted); font-size: 12px; text-align: center;">لا توجد تطابقات</div>`;
    return;
  }
  
  matchesList.style.display = 'block';
  matchesList.innerHTML = matches.map(emp => {
    return `
      <div class="match-item" onclick="selectAssignEmployee('${emp.id}')" style="padding: 10px 12px; cursor: pointer; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 13px; color: var(--text-primary); transition: background 0.2s;" onmouseover="this.style.background='rgba(139,92,246,0.1)'" onmouseout="this.style.background='transparent'">
        <div style="display: flex; justify-content: space-between;">
          <span style="font-weight: 700; color: var(--accent-color);">${emp.id}</span>
          <span style="font-weight: 600;">${emp.name}</span>
        </div>
        <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">
          ${emp.title} | ${emp.department}
        </div>
      </div>
    `;
  }).join('');
}

function selectAssignEmployee(id) {
  const emp = employees.find(e => e.id === id);
  if (!emp) return;
  
  document.getElementById('assign-emp-id').value = emp.id;
  document.getElementById('assign-emp-search').value = emp.name;
  
  const matchesList = document.getElementById('assign-emp-matches-list');
  if (matchesList) {
    matchesList.style.display = 'none';
    matchesList.innerHTML = '';
  }
  
  const previewDiv = document.getElementById('assign-emp-details-preview');
  if (previewDiv) {
    previewDiv.style.display = 'block';
    document.getElementById('preview-assign-name').textContent = emp.name;
    document.getElementById('preview-assign-id').textContent = emp.id;
    document.getElementById('preview-assign-title').textContent = emp.title;
    document.getElementById('preview-assign-dept').textContent = emp.department;
  }
}

function submitAssignProjectEmp() {
  const projId = document.getElementById('assign-proj-id').value;
  let empId = document.getElementById('assign-emp-id').value.toUpperCase().trim();
  
  if (!empId) {
    const searchValue = document.getElementById('assign-emp-search').value.trim();
    const match = employees.find(e => e.id.toLowerCase() === searchValue.toLowerCase() || e.name === searchValue);
    if (match) empId = match.id;
  }
  
  if (!empId) {
    alert("يرجى البحث واختيار الموظف أو العامل من قائمة التطابقات.");
    return;
  }
  
  const p = projects.find(proj => proj.id === projId);
  if (!p) return;
  
  const emp = employees.find(e => e.id === empId);
  if (!emp) {
    alert("الرقم الوظيفي غير موجود بالنظام.");
    return;
  }
  
  const ticket = document.getElementById('txt-ticket-file').textContent;
  const serki = document.getElementById('txt-serki-file').textContent;
  const leave = document.getElementById('txt-leave-file').textContent;
  
  if (!ticket || !serki || !leave) {
    if (!confirm("تحذير: لم يتم إرفاق جميع المستندات المطلوبة (تذكرة، سركي، إجازة معتمدة). هل تود تسكين الموظف بدون صرف بدل انتقال حالياً؟")) {
      return;
    }
  }

  if (p.assignedEmployees.includes(emp.id)) {
    alert("الموظف مسكن بالفعل على هذا المشروع.");
    return;
  }
  
  p.assignedEmployees.push(emp.id);
  
  if (ticket && serki && leave) {
    emp.transportAllowance = (emp.transportAllowance || 0) + 500;
    logActivity(`تم تسكين ${emp.name} على مشروع ${p.name} وصرف بدل الانتقال.`, 'success');
  } else {
    logActivity(`تم تسكين ${emp.name} على مشروع ${p.name} بدون تفعيل بدل الانتقال.`, 'warning');
  }
  
  showToast(`تم تسكين الموظف ${emp.name} بنجاح.`);
  closeModal('modal-assign-project-emp');
  saveAndRefresh();
}

function filterProjects() {
  const query = document.getElementById('search-projects').value.toLowerCase().trim();
  const cards = document.querySelectorAll('.project-card');
  
  cards.forEach(card => {
    const title = card.querySelector('.project-title').textContent.toLowerCase();
    const desc = card.querySelector('p').textContent.toLowerCase();
    const cost = card.querySelector('.project-meta-info').textContent.toLowerCase();
    if (title.includes(query) || desc.includes(query) || cost.includes(query)) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
}

// دالات تحويل الموظفين من مشروع لآخر المضافة حديثاً
function onTransferEmpChange() {
  const empId = document.getElementById('transfer-emp-select').value;
  const currentProjInput = document.getElementById('transfer-current-project');
  if (!currentProjInput) return;
  
  if (!empId) {
    currentProjInput.value = '';
    return;
  }
  
  const currentProj = projects.find(p => p.assignedEmployees && p.assignedEmployees.includes(empId));
  if (currentProj) {
    currentProjInput.value = currentProj.name;
    currentProjInput.setAttribute('data-proj-id', currentProj.id);
  } else {
    currentProjInput.value = 'غير مسكن على مشروع';
    currentProjInput.removeAttribute('data-proj-id');
  }
}

function simulateTransferFile(input, spanId) {
  if (input.files && input.files[0]) {
    const name = input.files[0].name;
    const txtSpan = document.getElementById(spanId);
    if (txtSpan) {
      txtSpan.textContent = `مرفق: ${name}`;
      txtSpan.setAttribute('data-filename', name);
    }
    showToast(`تم رفع المستند بنجاح: ${name}`);
  }
}

function submitTransferProjectEmp() {
  const empId = document.getElementById('transfer-emp-select').value;
  const targetProjId = document.getElementById('transfer-target-project').value;
  const notes = document.getElementById('transfer-notes').value.trim();
  
  const memoSpan = document.getElementById('txt-transfer-memo-file');
  const clearanceSpan = document.getElementById('txt-transfer-clearance-file');
  
  const memoFile = memoSpan ? memoSpan.getAttribute('data-filename') || "" : "";
  const clearanceFile = clearanceSpan ? clearanceSpan.getAttribute('data-filename') || "" : "";
  
  if (!empId) {
    alert("يرجى اختيار الموظف أو العامل المراد تحويله.");
    return;
  }
  
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  const currentProjInput = document.getElementById('transfer-current-project');
  const currentProjId = currentProjInput ? currentProjInput.getAttribute('data-proj-id') : null;
  
  if (currentProjId === targetProjId) {
    alert("خطأ: لا يمكن التحويل إلى نفس المشروع الحالي للموظف.");
    return;
  }
  
  // إزالة من المشروع الحالي
  if (currentProjId) {
    const currentProj = projects.find(p => p.id === currentProjId);
    if (currentProj && currentProj.assignedEmployees) {
      currentProj.assignedEmployees = currentProj.assignedEmployees.filter(id => id !== empId);
    }
  }
  
  // إضافة إلى المشروع الجديد
  let targetProjName = "غير محمل على مشروع";
  if (targetProjId) {
    const targetProj = projects.find(p => p.id === targetProjId);
    if (targetProj) {
      if (!targetProj.assignedEmployees) targetProj.assignedEmployees = [];
      if (!targetProj.assignedEmployees.includes(empId)) {
        targetProj.assignedEmployees.push(empId);
      }
      targetProjName = targetProj.name;
    }
  }
  
  // تدوين النشاط بالملفات المرفقة
  let logText = `تم تحويل الموظف ${emp.name} (${emp.id}) إلى مشروع ${targetProjName}.`;
  if (memoFile) logText += ` (مذكرة التحويل: ${memoFile})`;
  if (clearanceFile) logText += ` (إخلاء الطرف: ${clearanceFile})`;
  if (notes) logText += ` | ملاحظات: ${notes}`;
  
  logActivity(logText, 'info');
  if (currentProjId) {
    logActivity(logText, 'info', `project:${currentProjId}`);
  }
  if (targetProjId) {
    logActivity(logText, 'info', `project:${targetProjId}`);
  }
  
  showToast(`تم تحويل الموظف ${emp.name} بنجاح إلى مشروع ${targetProjName}.`);
  
  // إعادة تعيين النموذج
  document.getElementById('form-transfer-project-emp').reset();
  if (memoSpan) memoSpan.textContent = "";
  if (clearanceSpan) clearanceSpan.textContent = "";
  if (currentProjInput) {
    currentProjInput.value = "";
    currentProjInput.removeAttribute('data-proj-id');
  }
  
  saveAndRefresh();
}


// ==================== 9. تبويب الجزاءات والمكافآت (Disciplinary) ====================
function renderIncidentsTable() {
  const tbody = document.getElementById('incidents-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const visibleEmps = currentUser.role === 'Admin'
    ? employees
    : employees.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  const visibleIncidents = incidents.filter(inc => currentUser.role === 'Admin' || visibleEmps.some(e => e.id === inc.employeeId));

  if (visibleIncidents.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">لا يوجد جزاءات أو مكافآت مسجلة حالياً.</td></tr>`;
    return;
  }
  
  visibleIncidents.forEach(inc => {
    let typeTxt = '';
    let badgeClass = '';
    let valTxt = '';
    
    if (inc.type === 'reward') {
      typeTxt = 'مكافأة مالية'; badgeClass = 'badge-active'; valTxt = `+ ${inc.value} جنيه`;
    } else if (inc.type === 'penalty-deduct') {
      typeTxt = 'خصم مالي'; badgeClass = 'badge-terminated'; valTxt = `- خصم ${inc.value} أيام`;
    } else {
      typeTxt = 'إنذار كتابي'; badgeClass = 'badge-suspended'; valTxt = '--';
    }

    tbody.innerHTML += `
      <tr>
        <td><span style="font-weight: 700;">${inc.employeeName}</span></td>
        <td style="font-weight: 700; color: var(--accent-color);">${inc.employeeId}</td>
        <td><span class="badge ${badgeClass}">${typeTxt}</span></td>
        <td style="font-weight:700;">${valTxt}</td>
        <td>
          <span style="font-size:13px;">السبب: ${inc.reason}</span><br>
          <span style="font-size:11px; color:var(--text-muted);">التاريخ: ${inc.date}</span>
        </td>
        <td>
          <button class="btn btn-secondary btn-mini" onclick="deleteIncident('${inc.id}')" style="color:var(--danger)">حذف السجل</button>
        </td>
      </tr>
    `;
  });
}

function submitIncident() {
  const empId = document.getElementById('incident-emp-select').value;
  const type = document.getElementById('incident-type-select').value;
  const value = parseFloat(document.getElementById('incident-value').value) || 0;
  const reason = document.getElementById('incident-reason').value.trim();
  
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  if (!reason) {
    alert("يرجى كتابة سبب الإجراء أو المبرر التفصيلي.");
    return;
  }
  
  const newIncident = {
    id: 'INC' + Date.now(),
    employeeId: emp.id,
    employeeName: emp.name,
    type: type,
    value: type === 'penalty-warning' ? 0 : value,
    date: selectedDate,
    reason: reason
  };
  
  incidents.unshift(newIncident);
  
  if (!emp.penalties) emp.penalties = [];
  if (!emp.rewards) emp.rewards = [];
  
  if (type === 'reward') {
    emp.rewards.unshift({ id: 'REW' + Date.now(), date: selectedDate, type: "مكافأة أداء استثنائية", amount: value, reason: reason });
    if (emp.kpis) {
      emp.kpis.cooperation = Math.min(100, (emp.kpis.cooperation || 80) + 5);
      emp.kpis.average = calculateAvgKpi(emp.kpis);
    }
    logActivity(`تم تسجيل مكافأة بقيمة ${value} ج لـ ${emp.name} (${emp.id})`, 'success');
  } else {
    emp.penalties.unshift({ id: 'PEN' + Date.now(), date: selectedDate, type: type === 'penalty-deduct' ? `خصم مالي (${value} أيام)` : "إنذار كتابي", deduction: type === 'penalty-deduct' ? value : 0, reason: reason });
    if (emp.kpis) {
      emp.kpis.cooperation = Math.max(0, (emp.kpis.cooperation || 80) - (type === 'penalty-deduct' ? 10 : 5));
      emp.kpis.average = calculateAvgKpi(emp.kpis);
    }
    logActivity(`تم تسجيل عقوبة تأديبية بحق الموظف ${emp.name} (${emp.id})`, 'danger');
  }
  
  document.getElementById('incident-value').value = '';
  document.getElementById('incident-reason').value = '';
  
  saveAndRefresh();
  showToast("تم تسجيل الإجراء في النظام.");
}

function deleteIncident(id) {
  if (confirm("هل تريد حذف هذا السجل نهائياً؟")) {
    const idx = incidents.findIndex(inc => inc.id === id);
    if (idx !== -1) {
      logActivity(`حذف سجل جزاء/مكافأة لـ ${incidents[idx].employeeName}`, 'info');
      incidents.splice(idx, 1);
      saveAndRefresh();
      showToast("تم حذف الإجراء.");
    }
  }
}

function toggleIncidentValLabel() {
  const type = document.getElementById('incident-type-select').value;
  const label = document.getElementById('incident-val-label');
  const group = document.getElementById('incident-val-group');
  
  if (type === 'reward') {
    group.style.display = 'block'; label.textContent = "قيمة المكافأة الاستثنائية (بالجنيه)";
  } else if (type === 'penalty-deduct') {
    group.style.display = 'block'; label.textContent = "عدد أيام الخصم من الراتب";
  } else {
    group.style.display = 'none';
  }
}


// ==================== 10. تقييم الأداء والـ KPIs الـ 9 معايير (Performance) ====================
function renderPerformanceTable() {
  const tbody = document.getElementById('performance-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';
  
  const activeEmps = employees.filter(e => e.status !== 'Terminated');
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  if (visibleEmps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">لا يوجد موظفون لتقييم أدائهم.</td></tr>`;
    return;
  }
  
  // فرز تصاعدي للرقم الوظيفي
  visibleEmps.sort((a, b) => a.id.localeCompare(b.id));

  visibleEmps.forEach(emp => {
    const avg = emp.kpis ? emp.kpis.average : 0;
    
    let scoreColor = 'var(--text-primary)';
    let levelText = 'غير مقيّم';
    
    if (avg >= 90) { scoreColor = 'var(--success)'; levelText = 'ممتاز'; }
    else if (avg >= 80) { scoreColor = '#a78bfa'; levelText = 'جيد جداً'; }
    else if (avg >= 65) { scoreColor = 'var(--warning)'; levelText = 'مقبول'; }
    else if (avg > 0) { scoreColor = 'var(--danger)'; levelText = 'ضعيف'; }

    tbody.innerHTML += `
      <tr>
        <td>
          <div class="employee-cell">
            <div class="employee-cell-avatar" style="background:var(--bg-tertiary); color:var(--accent-color); border: 1px solid var(--accent-color);">${emp.name.charAt(0)}</div>
            <span class="employee-cell-name">${emp.name}</span>
          </div>
        </td>
        <td style="font-weight: 700; color: var(--accent-color);">${emp.id}</td>
        <td><span style="font-size:16px; font-weight:800; color:${scoreColor}">${avg}%</span></td>
        <td><span style="font-size:13px; font-weight:600; color:${scoreColor}">${levelText}</span></td>
        <td>
          <span style="font-size:11px; color:var(--text-secondary); line-height:1.5; display:block;">
            جودة: ${emp.kpis ? emp.kpis.quality : 0}% | إنتاجية: ${emp.kpis ? emp.kpis.productivity : 0}% | انضباط: ${emp.kpis ? emp.kpis.punctuality : 0}%<br>
            تواصل: ${emp.kpis ? emp.kpis.communication : 0}% | حل مشكلات: ${emp.kpis ? emp.kpis.problemSolving : 0}% | إنجاز مهام: ${emp.kpis ? (emp.kpis.taskCompletion || 80) : 80}%
          </span>
        </td>
        <td>
          <button class="btn btn-primary btn-mini" onclick="openEvaluationModal('${emp.id}')">تقييم الأداء</button>
        </td>
      </tr>
    `;
  });
}

function openEvaluationModal(empId) {
  const emp = employees.find(e => e.id === empId);
  if (emp) {
    document.getElementById('eval-emp-id').value = emp.id;
    document.getElementById('eval-emp-name-label').textContent = `${emp.name} (${emp.title})`;
    
    document.getElementById('eval-quality').value = emp.kpis ? (emp.kpis.quality || 80) : 80;
    document.getElementById('eval-productivity').value = emp.kpis ? (emp.kpis.productivity || 80) : 80;
    document.getElementById('eval-cooperation').value = emp.kpis ? (emp.kpis.cooperation || 80) : 80;
    document.getElementById('eval-punctuality').value = emp.kpis ? (emp.kpis.punctuality || 80) : 80;
    document.getElementById('eval-problem-solving').value = emp.kpis ? (emp.kpis.problemSolving || 80) : 80;
    document.getElementById('eval-communication').value = emp.kpis ? (emp.kpis.communication || 80) : 80;
    document.getElementById('eval-task-completion').value = emp.kpis ? (emp.kpis.taskCompletion || 80) : 80;
    document.getElementById('eval-safety').value = emp.kpis ? (emp.kpis.safety || 90) : 90;
    document.getElementById('eval-notes').value = '';
    
    openModal('modal-eval-performance');
  }
}

function submitEvaluation() {
  const id = document.getElementById('eval-emp-id').value;
  const quality = parseInt(document.getElementById('eval-quality').value);
  const productivity = parseInt(document.getElementById('eval-productivity').value);
  const cooperation = parseInt(document.getElementById('eval-cooperation').value);
  const punctuality = parseInt(document.getElementById('eval-punctuality').value);
  const problemSolving = parseInt(document.getElementById('eval-problem-solving').value);
  const communication = parseInt(document.getElementById('eval-communication').value);
  const taskCompletion = parseInt(document.getElementById('eval-task-completion').value);
  const safety = parseInt(document.getElementById('eval-safety').value);
  
  const reviewer = document.getElementById('eval-reviewer').value.trim();
  const notes = document.getElementById('eval-notes').value.trim();
  
  const emp = employees.find(e => e.id === id);
  if (emp) {
    emp.kpis = {
      attendance: emp.kpis ? (emp.kpis.attendance || 100) : 100,
      quality, productivity, cooperation, punctuality, problemSolving, communication, taskCompletion, safety
    };
    
    emp.kpis.average = calculateAvgKpi(emp.kpis);
    
    if (!emp.performanceReviews) emp.performanceReviews = [];
    emp.performanceReviews.unshift({ date: selectedDate, reviewer, score: emp.kpis.average, notes });
    
    logActivity(`تم تحديث تقييم أداء الموظف ${emp.name} إلى ${emp.kpis.average}%`, 'success');
    showToast(`تم حفظ تقييم الموظف ${emp.name} بنجاح.`);
    
    closeModal('modal-eval-performance');
    saveAndRefresh();
  }
}

function calculateAvgKpi(kpis) {
  const sum = (kpis.quality || 80) + 
              (kpis.productivity || 80) + 
              (kpis.cooperation || 80) + 
              (kpis.punctuality || 80) + 
              (kpis.problemSolving || 80) + 
              (kpis.communication || 80) + 
              (kpis.taskCompletion || 80) + 
              (kpis.safety || 90) + 
              (kpis.attendance || 100);
  return Math.round(sum / 9);
}


// ==================== 11. إعدادات المسؤول الكبرى والتخصيص (Admin Panel) ====================
function switchSubConfig(sectionId) {
  if (currentUser.role !== 'Admin') {
    showToast("عذراً، الوصول للإعدادات الإدارية متاح فقط للمسؤولين.", "error");
    return;
  }
  
  // إخفاء جميع الأقسام
  document.querySelectorAll('.sub-config-section').forEach(s => s.style.display = 'none');
  
  // تفعيل القسم الحالي
  const target = document.getElementById(`sub-config-${sectionId}`);
  if (target) target.style.display = 'block';
  
  // تحديث أزرار التنقل
  const subBtns = ['identity', 'headers', 'structure', 'users', 'pages', 'org'];
  subBtns.forEach(btnKey => {
    const btn = document.getElementById(`btn-sub-cfg-${btnKey}`);
    if (btn) {
      if (btnKey === sectionId) {
        btn.classList.add('btn-primary'); btn.classList.remove('btn-secondary');
      } else {
        btn.classList.add('btn-secondary'); btn.classList.remove('btn-primary');
      }
    }
  });

  // تعبئة البيانات الفرعية حسب التبويب
  if (sectionId === 'identity') {
    document.getElementById('cfg-brand-name-val').value = localStorage.getItem('novahr_custom_system_name') || 'NovaHR';
    document.getElementById('cfg-login-page-name').value = localStorage.getItem('novahr_login_page_name') || 'بوابة شؤون الموظفين NovaHR';
  } else if (sectionId === 'headers') {
    applyCustomHeaders();
    renderCustomHeadersExtraList();
  } else if (sectionId === 'structure') {
    loadAdminPanelData();
    renderCustomFieldsSettingsList();
  } else if (sectionId === 'users') {
    renderAdminUsersTable();
  } else if (sectionId === 'pages') {
    loadUIPageToggles();
  } else if (sectionId === 'org') {
    loadOrgSettingsForm();
  }
  lucide.createIcons();
}

function handleUserFooterClick() {
  if (currentUser.role === 'Admin') {
    switchTab('admin');
  } else {
    showToast("عذراً، الإعدادات الإدارية حصرية لمدير النظام (Admin) فقط.", "warning");
  }
}
// أ) الشعار وهوية النظام المزدوجة
function uploadSystemLogo(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64 = e.target.result;
      localStorage.setItem('novahr_custom_logo', base64);
      document.getElementById('txt-cfg-logo-name').textContent = `تم تحميل الشعار بنجاح: ${file.name}`;
      showToast("تم رفع وتجهيز الشعار بنجاح! اضغط حفظ لتطبيق التعديلات.");
    };
    reader.readAsDataURL(file);
  }
}

function saveSystemIdentitySettings() {
  const brandVal = document.getElementById('cfg-brand-name-val').value.trim();
  if (!brandVal) {
    alert("يرجى إدخال اسم النظام.");
    return;
  }
  
  localStorage.setItem('novahr_custom_system_name', brandVal);
  customHeaders['brand-name'] = brandVal;
  localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));
  
  logActivity(`تم تحديث اسم وشعار المنشأة إلى: ${brandVal}`, 'success');
  showToast("تم تحديث هوية النظام وحفظها.");
  saveAndRefresh();
}

function resetSystemLogo() {
  if (confirm("هل تريد إزالة الشعار المخصص والعودة للرموز النصية الافتراضية؟")) {
    localStorage.removeItem('novahr_custom_logo');
    document.getElementById('txt-cfg-logo-name').textContent = '';
    showToast("تم حذف الشعار المخصص.");
    saveAndRefresh();
  }
}

function uploadLoginLogo(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      const base64 = e.target.result;
      localStorage.setItem('novahr_login_page_logo', base64);
      document.getElementById('txt-cfg-login-logo-name').textContent = `تم تحميل الشعار بنجاح: ${file.name}`;
      showToast("تم رفع شعار صفحة الدخول! اضغط حفظ لتطبيق التعديلات.");
    };
    reader.readAsDataURL(file);
  }
}

function saveLoginIdentitySettings() {
  const loginVal = document.getElementById('cfg-login-page-name').value.trim();
  if (!loginVal) {
    alert("يرجى إدخال اسم صفحة الدخول.");
    return;
  }
  
  localStorage.setItem('novahr_login_page_name', loginVal);
  logActivity(`تم تحديث اسم صفحة تسجيل الدخول إلى: ${loginVal}`, 'success', 'system');
  showToast("تم تحديث هوية صفحة الدخول بنجاح.");
  saveAndRefresh();
}

function resetLoginLogo() {
  if (confirm("هل تريد إزالة شعار صفحة الدخول المخصص والعودة للرموز الافتراضية؟")) {
    localStorage.removeItem('novahr_login_page_logo');
    document.getElementById('txt-cfg-login-logo-name').textContent = '';
    showToast("تم حذف شعار صفحة الدخول المخصص.");
    saveAndRefresh();
  }
}

function applySystemLogoAndName() {
  const customName = localStorage.getItem('novahr_custom_system_name') || 'NovaHR';
  const customLogo = localStorage.getItem('novahr_custom_logo');
  
  const loginTitle = localStorage.getItem('novahr_login_page_name') || 'بوابة شؤون الموظفين NovaHR';
  const loginLogo = localStorage.getItem('novahr_login_page_logo');
  
  // تحديث التايتل في المتصفح والترويسة
  document.title = customName ? `${customName} - Human Resources` : "EMAK - Human Resources";
  
  const brandTextEl = document.getElementById('lbl-brand-name');
  if (brandTextEl) brandTextEl.textContent = customName;
  
  // تحديث الشعار في الشريط الجانبي
  const sidebarLogoContainer = document.getElementById('brand-logo-container');
  if (sidebarLogoContainer) {
    const sidebarDefault = document.getElementById('brand-logo-default');
    const sidebarImg = document.getElementById('brand-logo-img');
    const logoToUse = customLogo || 'logo.jpg';
    if (logoToUse) {
      if (sidebarDefault) sidebarDefault.style.display = 'none';
      if (sidebarImg) { sidebarImg.src = logoToUse; sidebarImg.style.display = 'block'; }
    } else {
      if (sidebarDefault) sidebarDefault.style.display = 'block';
      if (sidebarImg) sidebarImg.style.display = 'none';
    }
  }

  // تحديث شعار وعنوان بوابة تسجيل الدخول
  const loginLogoContainer = document.getElementById('login-logo-container');
  const loginTitleEl = document.getElementById('lbl-login-title');
  if (loginTitleEl) loginTitleEl.textContent = loginTitle;

  if (loginLogoContainer) {
    const loginDefault = document.getElementById('login-logo-default');
    const loginImg = document.getElementById('login-logo-img');
    const loginLogoToUse = loginLogo || 'logo.jpg';
    if (loginLogoToUse) {
      if (loginDefault) loginDefault.style.display = 'none';
      if (loginImg) { loginImg.src = loginLogoToUse; loginImg.style.display = 'block'; }
    } else {
      if (loginDefault) loginDefault.style.display = 'block';
      if (loginImg) loginImg.style.display = 'none';
    }
  }
}

// ب) الحقول المخصصة الديناميكية
function renderCustomFieldsSettingsList() {
  const list = document.getElementById('admin-custom-fields-list');
  if (!list) return;
  
  if (customFields.length === 0) {
    list.innerHTML = `<p style="text-align:center; padding:12px; font-size:12px; color:var(--text-muted);">لم يتم إضافة أي حقول مخصصة بعد.</p>`;
    return;
  }
  
  list.innerHTML = customFields.map(cf => `
    <div class="admin-list-item">
      <span>${cf.label} (معرف الحقل: ${cf.key})</span>
      <button class="btn btn-secondary btn-mini" onclick="deleteCustomField('${cf.key}')" style="color:var(--danger)">حذف الحقل</button>
    </div>
  `).join('');
}

function addNewCustomField() {
  const label = document.getElementById('new-custom-field-label').value.trim();
  if (!label) {
    alert("يرجى إدخال مسمى الحقل.");
    return;
  }
  
  const key = 'custom_' + Date.now();
  
  customFields.push({ key, label });
  document.getElementById('new-custom-field-label').value = '';
  logActivity(`إضافة حقل مخصص جديد للموظفين: ${label}`, 'success');
  showToast(`تم إضافة الحقل المخصص "${label}"`);
  saveAndRefresh();
}

function deleteCustomField(key) {
  if (confirm("هل تريد حذف هذا الحقل المخصص نهائياً؟ سيتم مسح بيانات هذا الحقل لجميع الموظفين.")) {
    const idx = customFields.findIndex(cf => cf.key === key);
    if (idx !== -1) {
      logActivity(`حذف حقل مخصص: ${customFields[idx].label}`, 'danger');
      customFields.splice(idx, 1);
      
      // مسح البيانات من ملفات الموظفين
      employees.forEach(emp => {
        if (emp.customFieldsData) {
          delete emp.customFieldsData[key];
        }
      });
      
      saveAndRefresh();
    }
  }
}

// ج) إدارة المستخدمين ودعم تعدد المسؤولين
function toggleCfgUserRoleFields() {
  const role = document.getElementById('cfg-user-role').value;
  const modFields = document.getElementById('cfg-user-moderator-fields');
  
  if (role === 'Admin') {
    modFields.style.display = 'none';
  } else {
    modFields.style.display = 'block';
  }
}

function renderAdminUsersTable() {
  const tbody = document.getElementById('admin-users-table-body');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  users.forEach(user => {
    let roleBadge = user.role === 'Admin' 
      ? '<span class="badge" style="background:rgba(16,185,129,0.1); color:var(--success); border:1px solid rgba(16,185,129,0.2)">مسؤول عام (Admin)</span>'
      : '<span class="badge" style="background:rgba(139,92,246,0.1); color:var(--accent-color); border:1px solid rgba(139,92,246,0.2)">مشرف (Moderator)</span>';
      
    let actionsHtml = '';
    
    // منع المستخدم من حذف نفسه
    const isSelf = currentUser && currentUser.email === user.email;
    
    if (!isSelf) {
      actionsHtml = `
        <div style="display:flex; gap:6px;">
          <button class="btn btn-secondary btn-mini" onclick="openEditUserDataModal('${user.id}')">تعديل البيانات</button>
          ${user.role === 'Moderator' ? `<button class="btn btn-secondary btn-mini" onclick="openEditUserPermissionsModal('${user.id}')">تعديل الصلاحيات والمشاريع</button>` : ''}
          <button class="btn btn-secondary btn-mini" onclick="deleteUserAccount('${user.id}')" style="color:var(--danger)">حذف</button>
        </div>
      `;
    } else {
      actionsHtml = '<span style="color:var(--text-muted); font-size:12px;">حسابك الحالي</span>';
    }

    tbody.innerHTML += `
      <tr>
        <td style="font-weight:700;">${user.name}</td>
        <td>${user.email}</td>
        <td>${roleBadge}</td>
        <td>${actionsHtml}</td>
      </tr>
    `;
  });
}

function openEditUserDataModal(userId) {
  const user = users.find(u => u.id === userId);
  if (user) {
    document.getElementById('edit-user-data-id').value = user.id;
    document.getElementById('edit-user-data-name').value = user.name;
    document.getElementById('edit-user-data-email').value = user.email;
    document.getElementById('edit-user-data-pass').value = '';
    openModal('modal-edit-user-data');
  }
}

function submitEditUserData() {
  const userId = document.getElementById('edit-user-data-id').value;
  const name = document.getElementById('edit-user-data-name').value.trim();
  const email = document.getElementById('edit-user-data-email').value.trim();
  const pass = document.getElementById('edit-user-data-pass').value;
  
  if (!name || !email) {
    alert("يرجى إدخال الاسم والبريد الإلكتروني.");
    return;
  }
  
  const user = users.find(u => u.id === userId);
  if (user) {
    const duplicate = users.find(u => u.email === email && u.id !== userId);
    if (duplicate) {
      alert("هذا البريد الإلكتروني مسجل بالفعل لمستعمل آخر.");
      return;
    }
    
    user.name = name;
    user.email = email;
    if (pass) {
      user.password = pass;
    }
    
    logActivity(`تم تحديث بيانات حساب المستخدم: ${name}`, 'success', 'system');
    showToast("تم تحديث بيانات الحساب بنجاح!");
    closeModal('modal-edit-user-data');
    saveAndRefresh();
  }
}

function addSystemUserAccount() {
  const name = document.getElementById('cfg-user-name').value.trim();
  const email = document.getElementById('cfg-user-email').value.trim();
  const pass = document.getElementById('cfg-user-pass').value;
  const role = document.getElementById('cfg-user-role').value;
  
  if (!name || !email || !pass) {
    alert("يرجى تعبئة كافة حقول الاسم والبريد وكلمة المرور.");
    return;
  }

  // التحقق من تكرار الحساب
  const duplicate = users.find(u => u.email === email);
  if (duplicate) {
    alert("هذا البريد الإلكتروني مسجل بالفعل لمستخدم آخر.");
    return;
  }

  let perms = [];
  let allowedProjs = [];
  
  if (role === 'Moderator') {
    const checks = document.querySelectorAll('.cfg-user-perm-check:checked');
    checks.forEach(c => perms.push(c.value));
    
    if (perms.length === 0) {
      alert("يرجى اختيار صلاحية واحدة على الأقل للمشرف.");
      return;
    }
    
    const projChecks = document.querySelectorAll('.cfg-user-project-check:checked');
    projChecks.forEach(pc => allowedProjs.push(pc.value));
  } else {
    // المسؤول يملك الصلاحيات الكاملة
    perms = ["dashboard", "employees", "attendance", "leaves", "leave-settings", "projects", "perf-rewards", "insurance", "housing", "admin"];
  }

  const newUser = {
    id: 'USR' + Date.now(),
    name: name,
    email: email,
    password: pass,
    role: role,
    permissions: perms,
    allowedProjects: allowedProjs
  };

  users.push(newUser);
  logActivity(`تم إنشاء حساب ${role === 'Admin' ? 'مسؤول' : 'مشرف'} جديد: ${name} (${email})`, 'success');
  showToast(`تم إنشاء الحساب بنجاح.`);
  
  document.getElementById('cfg-user-name').value = '';
  document.getElementById('cfg-user-email').value = '';
  document.getElementById('cfg-user-pass').value = '';
  document.querySelectorAll('.cfg-user-perm-check').forEach(c => c.checked = false);
  document.querySelectorAll('.cfg-user-project-check').forEach(c => c.checked = false);
  
  saveAndRefresh();
}

function deleteUserAccount(userId) {
  const target = users.find(u => u.id === userId);
  if (target) {
    if (confirm(`هل أنت متأكد من رغبتك في حذف حساب "${target.name}" بالكامل؟`)) {
      const idx = users.findIndex(u => u.id === userId);
      if (idx !== -1) {
        logActivity(`حذف حساب المستخدم: ${target.name}`, 'danger');
        users.splice(idx, 1);
        saveAndRefresh();
        showToast("تم حذف الحساب بنجاح.");
      }
    }
  }
}

// نافذة تعديل صلاحيات المشرفين المستقلة (المرحلة الرابعة)
function openEditUserPermissionsModal(userId) {
  const user = users.find(u => u.id === userId);
  if (user) {
    document.getElementById('edit-perms-user-id').value = user.id;
    document.getElementById('edit-perms-user-name-lbl').textContent = `${user.name} (${user.email})`;
    
    // رندرة خيارات الصلاحيات
    const permsList = [
      { key: "employees", label: "سجل الموظفين ومسوغات التعيين" },
      { key: "attendance", label: "الحضور والانصراف" },
      { key: "leaves", label: "طلبات الإجازات والأرصدة" },
      { key: "projects", label: "المشاريع ومراكز التكلفة" },
      { key: "disciplinary", label: "الجزاءات والمكافآت" },
      { key: "performance", label: "تقييم الأداء والـ KPIs" }
    ];
    
    const checkboxesContainer = document.getElementById('edit-perms-checkboxes-container');
    checkboxesContainer.innerHTML = permsList.map(p => {
      const checked = user.permissions.includes(p.key) ? 'checked' : '';
      return `
        <label style="display:flex; align-items:center; gap:8px;">
          <input type="checkbox" class="edit-mod-perm-check" value="${p.key}" ${checked}>
          <span>${p.label}</span>
        </label>
      `;
    }).join('');
    
    // رندرة قائمة المشاريع
    const projectsContainer = document.getElementById('edit-perms-projects-container');
    projectsContainer.innerHTML = projects.map(p => {
      const checked = (user.allowedProjects || []).includes(p.id) ? 'checked' : '';
      return `
        <label style="display:flex; align-items:center; gap:8px;">
          <input type="checkbox" class="edit-mod-project-check" value="${p.id}" ${checked}>
          <span>${p.name}</span>
        </label>
      `;
    }).join('');
    
    openModal('modal-edit-user-perms');
  }
}

function submitEditUserPermissions() {
  const userId = document.getElementById('edit-perms-user-id').value;
  const user = users.find(u => u.id === userId);
  
  if (user) {
    const perms = [];
    const checks = document.querySelectorAll('.edit-mod-perm-check:checked');
    checks.forEach(c => perms.push(c.value));
    
    if (perms.length === 0) {
      alert("يرجى اختيار صلاحية واحدة على الأعل للمشرف.");
      return;
    }
    
    const allowedProjs = [];
    const projChecks = document.querySelectorAll('.edit-mod-project-check:checked');
    projChecks.forEach(pc => allowedProjs.push(pc.value));
    
    user.permissions = perms;
    user.allowedProjects = allowedProjs;
    
    logActivity(`تم تعديل صلاحيات ومشاريع المشرف ${user.name}`, 'info');
    showToast("تم تحديث صلاحيات المشرف بنجاح.");
    closeModal('modal-edit-user-perms');
    saveAndRefresh();
  }
}

// د) إعدادات عرض الواجهة والتبويبات
function loadUIPageToggles() {
  const pageVisibilities = JSON.parse(localStorage.getItem('novahr_ui_tabs_visibility') || '{"projects":true,"disciplinary":true,"performance":true}');
  const cardsVisibility = JSON.parse(localStorage.getItem('novahr_ui_cards_visibility') || '{"resignations":true,"attendance":true,"leaves":true,"kpi":true}');
  
  // تفعيل التوجيهات
  document.querySelectorAll('.cfg-tab-visibility').forEach(chk => {
    chk.checked = pageVisibilities[chk.value] !== false;
  });
  
  document.querySelectorAll('.cfg-metric-visibility').forEach(chk => {
    chk.checked = cardsVisibility[chk.value] !== false;
  });
}

function saveUIConfigurations() {
  const pageVisibilities = {};
  document.querySelectorAll('.cfg-tab-visibility').forEach(chk => {
    pageVisibilities[chk.value] = chk.checked;
  });
  
  const cardsVisibility = {};
  document.querySelectorAll('.cfg-metric-visibility').forEach(chk => {
    cardsVisibility[chk.value] = chk.checked;
  });
  
  localStorage.setItem('novahr_ui_tabs_visibility', JSON.stringify(pageVisibilities));
  localStorage.setItem('novahr_ui_cards_visibility', JSON.stringify(cardsVisibility));
  
  logActivity("تم تحديث إعدادات التحكم بالتبويبات والواجهة والبطاقات النشطة.", "success");
  showToast("تم حفظ التعديلات وتطبيق مظهر الواجهات بنجاح.");
  saveAndRefresh();
}

// هـ) معلومات المؤسسة وقانون العمل
function loadOrgSettingsForm() {
  document.getElementById('org-name').value = localStorage.getItem('novahr_org_name') || 'مؤسسة مقاولات البناء الحديث';
  document.getElementById('org-address').value = localStorage.getItem('novahr_org_address') || 'القاهرة الجديدة، مصر';
  document.getElementById('org-tax-id').value = localStorage.getItem('novahr_org_tax_id') || '100-200-300';
  document.getElementById('org-manager-name').value = localStorage.getItem('novahr_org_manager') || 'م. أحمد عبد السلام';
  document.getElementById('org-egy-law-active').checked = localStorage.getItem('novahr_org_egy_law') !== 'false';
}

function saveOrgSettings() {
  const name = document.getElementById('org-name').value.trim();
  const address = document.getElementById('org-address').value.trim();
  const taxId = document.getElementById('org-tax-id').value.trim();
  const manager = document.getElementById('org-manager-name').value.trim();
  const egyLaw = document.getElementById('org-egy-law-active').checked;
  
  localStorage.setItem('novahr_org_name', name);
  localStorage.setItem('novahr_org_address', address);
  localStorage.setItem('novahr_org_tax_id', taxId);
  localStorage.setItem('novahr_org_manager', manager);
  localStorage.setItem('novahr_org_egy_law', egyLaw ? 'true' : 'false');
  
  logActivity("تم تحديث بيانات المؤسسة وإعدادات تفعيل قانون العمل 2025.", "success");
  showToast("تم حفظ معلومات المؤسسة بنجاح!");
  saveAndRefresh();
}

function loadAdminPanelData() {
  const deptList = document.getElementById('admin-dept-list');
  if (deptList) {
    deptList.innerHTML = departments.map(d => `
      <div class="admin-list-item">
        <span>${d}</span>
        <button class="btn btn-secondary btn-mini" onclick="deleteAdminDepartment('${d}')" style="color:var(--danger); padding:4px 8px;">حذف</button>
      </div>
    `).join('');
  }

  loadAdminBranchList();

  const contractingList = document.getElementById('admin-contracting-list');
  if (contractingList) {
    contractingList.innerHTML = contractingDivisions.map(c => `
      <div class="admin-list-item">
        <span>${c}</span>
        <button class="btn btn-secondary btn-mini" onclick="deleteAdminContracting('${c}')" style="color:var(--danger); padding:4px 8px;">حذف</button>
      </div>
    `).join('');
  }
}

function loadAdminBranchList() {
  const deptSelect = document.getElementById('admin-branch-dept-select');
  const branchList = document.getElementById('admin-branch-list');
  if (!deptSelect || !branchList) return;
  
  const selectedDept = deptSelect.value;
  const deptBranches = branches[selectedDept] || [];
  
  branchList.innerHTML = deptBranches.map(b => `
    <div class="admin-list-item">
      <span>${b}</span>
      <button class="btn btn-secondary btn-mini" onclick="deleteAdminBranch('${selectedDept}', '${b}')" style="color:var(--danger); padding:4px 8px;">حذف</button>
    </div>
  `).join('');
}

function addAdminDepartment() {
  const val = document.getElementById('new-admin-dept').value.trim();
  if (!val) return;
  if (departments.includes(val)) {
    alert("هذا القسم موجود بالفعل.");
    return;
  }
  departments.push(val);
  branches[val] = [];
  document.getElementById('new-admin-dept').value = '';
  logActivity(`إضافة قسم للهيكل: ${val}`, 'success');
  saveAndRefresh();
}

function deleteAdminDepartment(dept) {
  const assigned = employees.filter(e => e.department === dept && e.status !== 'Terminated');
  if (assigned.length > 0) {
    alert(`لا يمكن الحذف؛ هناك ${assigned.length} موظف مسكنين على هذا القسم حالياً.`);
    return;
  }
  if (confirm(`هل تريد حذف قسم "${dept}" بجميع فروعه؟`)) {
    const idx = departments.indexOf(dept);
    if (idx !== -1) {
      departments.splice(idx, 1);
      delete branches[dept];
      logActivity(`حذف قسم من الهيكل: ${dept}`, 'danger');
      saveAndRefresh();
    }
  }
}

function addAdminBranch() {
  const dept = document.getElementById('admin-branch-dept-select').value;
  const val = document.getElementById('new-admin-branch').value.trim();
  if (!dept || !val) return;
  if (!branches[dept]) branches[dept] = [];
  if (branches[dept].length >= 10) {
    alert("لا يمكن إضافة أكثر من 10 فروع فرعية تحت القسم الواحد.");
    return;
  }
  if (branches[dept].includes(val)) {
    alert("هذا الفرع موجود بالفعل.");
    return;
  }
  branches[dept].push(val);
  document.getElementById('new-admin-branch').value = '';
  logActivity(`إضافة فرع: ${val} تحت قسم ${dept}`, 'success');
  saveAndRefresh();
}

function deleteAdminBranch(dept, branch) {
  const assigned = employees.filter(e => e.department === dept && e.branch === branch && e.status !== 'Terminated');
  if (assigned.length > 0) {
    alert(`لا يمكن الحذف لوجود ${assigned.length} موظف مسكن عليه.`);
    return;
  }
  if (confirm(`حذف الفرع "${branch}"؟`)) {
    const idx = branches[dept].indexOf(branch);
    if (idx !== -1) {
      branches[dept].splice(idx, 1);
      logActivity(`حذف فرع من الهيكل: ${branch}`, 'danger');
      saveAndRefresh();
    }
  }
}

function addAdminContracting() {
  const val = document.getElementById('new-admin-contracting').value.trim();
  if (!val) return;
  if (contractingDivisions.includes(val)) {
    alert("هذا القسم الإنشائي موجود بالفعل.");
    return;
  }
  contractingDivisions.push(val);
  document.getElementById('new-admin-contracting').value = '';
  logActivity(`إضافة قسم مقاولات جديد: ${val}`, 'success');
  saveAndRefresh();
}

function deleteAdminContracting(val) {
  const assigned = employees.filter(e => e.contractingDivision === val && e.status !== 'Terminated');
  if (assigned.length > 0) {
    alert(`لا يمكن الحذف لوجود ${assigned.length} موظف مسكن عليه.`);
    return;
  }
  if (confirm(`حذف قسم المقاولات "${val}"؟`)) {
    const idx = contractingDivisions.indexOf(val);
    if (idx !== -1) {
      contractingDivisions.splice(idx, 1);
      logActivity(`حذف قسم مقاولات: ${val}`, 'danger');
      saveAndRefresh();
    }
  }
}


// ==================== 12. تعديل الملف الشخصي للمستخدم الحالي (User Profile Editor) ====================
function openCurrentUserProfileModal() {
  if (!currentUser) return;
  document.getElementById('profile-name').value = currentUser.name;
  document.getElementById('profile-email').value = currentUser.email;
  document.getElementById('profile-pass').value = '';
  document.getElementById('profile-role').value = currentUser.role === 'Admin' ? 'مسؤول عام (Admin)' : 'مشرف (Moderator)';
  
  openModal('modal-user-profile');
}

function submitUpdateUserProfile() {
  const name = document.getElementById('profile-name').value.trim();
  const email = document.getElementById('profile-email').value.trim();
  const pass = document.getElementById('profile-pass').value;
  
  if (!name || !email) {
    alert("يرجى إدخال الاسم والبريد الإلكتروني.");
    return;
  }

  // تحديث في جدول المستخدمين
  const user = users.find(u => u.id === currentUser.id);
  if (user) {
    user.name = name;
    user.email = email;
    if (pass) user.password = pass;
    
    // تحديث الجلسة
    currentUser.name = name;
    currentUser.email = email;
    if (pass) currentUser.password = pass;
    sessionStorage.setItem('novahr_session', JSON.stringify(currentUser));
    
    logActivity(`تم تحديث بيانات الملف الشخصي للمستخدم ${name}`, 'success');
    showToast("تم تحديث بيانات ملفك الشخصي بنجاح!");
    closeModal('modal-user-profile');
    saveAndRefresh();
  }
}


// ==================== 13. تخصيص وحفظ العناوين المخصصة والهيدرز ديناميكياً ====================
function applyCustomHeaders() {
  const mappings = {
    "brand-name": "lbl-brand-name",
    "dashboard": "sidebar-lbl-dashboard",
    "employees": "sidebar-lbl-employees",
    "attendance": "sidebar-lbl-attendance",
    "leaves": "sidebar-lbl-leaves",
    "leave-settings": "sidebar-lbl-leave-settings",
    "projects": "sidebar-lbl-projects",
    "perf-rewards": "sidebar-lbl-perf-rewards",
    "emp-btn": "btn-lbl-add-employee",
    "th-id": "th-emp-id",
    "th-name": "th-emp-name",
    "th-title": "th-emp-title",
    "th-type": "th-emp-type",
    "th-dept": "th-emp-dept",
    "th-contracting": "th-emp-contracting",
    "th-salary": "th-emp-salary",
    "th-status": "th-emp-status"
  };

  Object.keys(mappings).forEach(key => {
    const elId = mappings[key];
    const val = customHeaders[key] || defaultHeaders[key];
    const target = document.getElementById(elId);
    if (target) {
      target.textContent = val;
    }
  });

  // تعبئة مدخلات الإعدادات الافتراضية
  const allHdrKeys = [
    "dashboard", "employees", "attendance", "leaves", "leave-settings",
    "projects", "perf-rewards", "th-id", "th-name", "th-title", "th-type",
    "th-dept", "th-contracting", "th-salary", "th-status"
  ];
  
  allHdrKeys.forEach(key => {
    const input = document.getElementById(`lbl-cfg-${key}`);
    if (input) {
      input.value = customHeaders[key] || defaultHeaders[key] || "";
    }
  });
}

function saveCustomHeaders() {
  const allHdrKeys = [
    "dashboard", "employees", "attendance", "leaves", "leave-settings",
    "projects", "perf-rewards", "th-id", "th-name", "th-title", "th-type",
    "th-dept", "th-contracting", "th-salary", "th-status"
  ];
  
  allHdrKeys.forEach(key => {
    const input = document.getElementById(`lbl-cfg-${key}`);
    if (input) {
      customHeaders[key] = input.value.trim() || defaultHeaders[key] || "";
    }
  });

  localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));
  logActivity("تم تحديث وحفظ مسميات العناوين والهيدرز المخصصة.", "success");
  showToast("تم تحديث أسماء الهيدرز والعناوين بنجاح!");
  saveAndRefresh();
}

function resetCustomHeaders() {
  if (confirm("هل تريد إرجاع مسميات العناوين والهيدرز لضبط المصنع الأصلي؟")) {
    customHeaders = { ...defaultHeaders };
    localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));
    logActivity("إعادة تعيين مسميات العناوين لضبط المصنع.", "warning");
    showToast("تم إعادة تعيين العناوين الافتراضية.");
    saveAndRefresh();
  }
}

// إدارة العناوين الإضافية المخصصة
function renderCustomHeadersExtraList() {
  const container = document.getElementById('custom-headers-extra-list');
  if (!container) return;
  
  // تصفية العناوين التي ليست من العناوين الافتراضية
  const extraKeys = Object.keys(customHeaders).filter(key => {
    const defaultKeys = ["brand-name", "dashboard", "employees", "attendance", "leaves", "leave-settings", "projects", "perf-rewards", "emp-btn", "th-id", "th-name", "th-title", "th-type", "th-dept", "th-contracting", "th-salary", "th-status"];
    return !defaultKeys.includes(key);
  });
  
  if (extraKeys.length === 0) {
    container.innerHTML = '<p style="font-size:12px; color:var(--text-muted); text-align:center; padding:10px;">لا يوجد مسميات عناوين مخصصة إضافية حالياً.</p>';
    return;
  }
  
  container.innerHTML = extraKeys.map(key => `
    <div class="admin-list-item" style="display:flex; justify-content:space-between; padding:8px; border-bottom:1px solid rgba(255,255,255,0.02);">
      <span>رمز العنوان: <strong style="color:var(--accent-color);">${key}</strong> | القيمة الحالية: <strong>${customHeaders[key]}</strong></span>
      <button class="btn btn-secondary btn-mini" onclick="deleteCustomHeaderEntry('${key}')" style="color:var(--danger)">حذف</button>
    </div>
  `).join('');
}

function addCustomHeaderEntry() {
  const key = document.getElementById('new-header-key').value.trim().toLowerCase();
  const value = document.getElementById('new-header-value').value.trim();
  
  if (!key || !value) {
    alert("يرجى إدخال رمز العنوان والاسم التوضيحي.");
    return;
  }
  
  const defaultKeys = ["brand-name", "dashboard", "employees", "attendance", "leaves", "leave-settings", "projects", "perf-rewards", "emp-btn", "th-id", "th-name", "th-title", "th-type", "th-dept", "th-contracting", "th-salary", "th-status"];
  if (defaultKeys.includes(key)) {
    alert("هذا الرمز محجوز كعنوان افتراضي بالنظام.");
    return;
  }
  
  customHeaders[key] = value;
  localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));
  
  document.getElementById('new-header-key').value = '';
  document.getElementById('new-header-value').value = '';
  
  logActivity(`إضافة عنوان مخصص جديد للنظام: ${key} = ${value}`, 'success');
  showToast("تم إضافة العنوان المخصص الجديد بنجاح!");
  renderCustomHeadersExtraList();
  applyCustomHeaders();
}

function deleteCustomHeaderEntry(key) {
  if (confirm(`هل تريد حذف العنوان المخصص "${key}" نهائياً؟`)) {
    delete customHeaders[key];
    localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));
    logActivity(`حذف عنوان مخصص للنظام: ${key}`, 'warning');
    showToast("تم حذف العنوان.");
    renderCustomHeadersExtraList();
    applyCustomHeaders();
  }
}

// ==================== 14. تصدير التقارير لملف إكسيل (CSV Export Utility) ====================
function exportTableToExcel(tableId, filename = '') {
  const table = document.getElementById(tableId);
  if (!table) return;
  
  let csv = [];
  const rows = table.querySelectorAll("tr");
  
  for (let i = 0; i < rows.length; i++) {
    let row = [];
    const cols = rows[i].querySelectorAll("td, th");
    
    for (let j = 0; j < cols.length; j++) {
      if (j === cols.length - 1 && cols[j].querySelector('.btn')) {
        continue; // تجاهل حقل العمليات الإجرائية في التصدير
      }
      
      let text = cols[j].textContent.trim().replace(/"/g, '""');
      text = text.replace(/\n/g, ' ');
      row.push('"' + text + '"');
    }
    
    csv.push(row.join(","));
  }
  
  const csvContent = csv.join("\n");
  const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement("a");
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename || 'export'}_${selectedDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("تم تحضير وتنزيل شيت إكسيل بنجاح!");
  }
}

let parsedCSVImportData = [];

function previewImportCSV(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const reader = new FileReader();
    reader.onload = function(e) {
      const text = e.target.result;
      const lines = text.split('\n');
      parsedCSVImportData = [];
      
      const tbody = document.getElementById('import-preview-tbody');
      if (!tbody) return;
      tbody.innerHTML = '';
      
      let rowsHtml = '';
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        // تقسيم CSV
        const parts = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(p => p.replace(/^"|"$/g, '').trim());
        
        if (parts.length < 5) continue;
        
        const rawId = parts[0];
        const rawName = parts[1];
        
        // 8: المرحل، 9: السنوي، 11: الراحات (Comp) في ملف التصدير الافتراضي
        const carriedVal = parseInt(parts[8]) || 0;
        const annualVal = parseInt(parts[9]) || 0;
        const compVal = parseInt(parts[11]) || 0;
        
        const emp = employees.find(e => e.id === rawId);
        let statusHtml = '';
        if (emp) {
          statusHtml = '<span class="import-status-ok">مطابق بنجاح</span>';
          parsedCSVImportData.push({
            id: rawId,
            name: emp.name,
            annual: annualVal,
            carried: carriedVal,
            comp: compVal,
            empRef: emp
          });
        } else {
          statusHtml = '<span class="import-status-err">غير موجود بالنظام</span>';
        }
        
        rowsHtml += `
          <tr>
            <td style="font-weight:700;">${rawId}</td>
            <td>${emp ? emp.name : rawName}</td>
            <td style="color:var(--success); font-weight:700;">${annualVal} يوم</td>
            <td style="color:var(--info); font-weight:700;">${carriedVal} يوم</td>
            <td style="color:var(--warning); font-weight:700;">${compVal} يوم</td>
            <td>${statusHtml}</td>
          </tr>
        `;
      }
      
      tbody.innerHTML = rowsHtml;
      document.getElementById('import-preview-container').style.display = 'block';
      showToast("تم تحليل ملف CSV بنجاح، يرجى مراجعة المعاينة وتأكيد الرفع.");
    };
    reader.readAsText(file);
  }
}

function confirmImportCSV() {
  if (parsedCSVImportData.length === 0) {
    alert("لا توجد بيانات صالحة للاستيراد.");
    return;
  }
  
  let updatedCount = 0;
  parsedCSVImportData.forEach(item => {
    const emp = item.empRef;
    if (emp) {
      emp.leaveBalance.annual = item.annual;
      emp.carriedOverLeaves = item.carried;
      emp.leaveBalance.comp = item.comp;
      updatedCount++;
    }
  });
  
  logActivity(`تم استيراد وتحديث أرصدة إجازات لـ ${updatedCount} موظف بنجاح من شيت Excel.`, 'success', 'system');
  showToast(`تم استيراد وتحديث أرصدة ${updatedCount} موظف بنجاح!`);
  
  closeModal('modal-import-excel');
  document.getElementById('import-preview-container').style.display = 'none';
  document.getElementById('import-csv-file').value = '';
  parsedCSVImportData = [];
  saveAndRefresh();
}

function submitChangePassword() {
  const pass = document.getElementById('admin-new-pass').value;
  if (!pass) {
    alert("يرجى إدخال كلمة المرور الجديدة.");
    return;
  }
  
  const user = users.find(u => u.id === currentUser.id);
  if (user) {
    user.password = pass;
    currentUser.password = pass;
    sessionStorage.setItem('novahr_session', JSON.stringify(currentUser));
    
    showToast("تم تحديث كلمة المرور بنجاح!");
    document.getElementById('admin-new-pass').value = '';
    closeModal('modal-change-password');
    saveAndRefresh();
  }
}

// ==================== 15. مساعدات النوافذ والمظهر (UI & Theme Helpers) ====================
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
}

function initTheme() {
  const savedTheme = localStorage.getItem('novahr_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  currentTheme = savedTheme;
  updateThemeIcon();
}

function toggleTheme() {
  const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nextTheme);
  currentTheme = nextTheme;
  localStorage.setItem('novahr_theme', nextTheme);
  updateThemeIcon();
}

function updateThemeIcon() {
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.setAttribute('data-lucide', currentTheme === 'dark' ? 'moon' : 'sun');
    lucide.createIcons();
  }
}

// ==================== 16. قسم التأمينات الاجتماعية والطبية (EMAK) ====================
let currentInsuranceSubTab = 'social';

function switchInsuranceSubTab(tab) {
  currentInsuranceSubTab = tab;
  const socialContent = document.getElementById('ins-sub-social');
  const medicalContent = document.getElementById('ins-sub-medical');
  const socialBtn = document.getElementById('btn-sub-tab-social-ins');
  const medicalBtn = document.getElementById('btn-sub-tab-medical-ins');

  if (socialContent) socialContent.style.display = tab === 'social' ? 'block' : 'none';
  if (medicalContent) medicalContent.style.display = tab === 'medical' ? 'block' : 'none';
  if (socialBtn) socialBtn.classList.toggle('active', tab === 'social');
  if (medicalBtn) medicalBtn.classList.toggle('active', tab === 'medical');

  renderInsurancePage();
}

function renderInsurancePage() {
  renderSocialInsuranceTable();
  renderMedicalInsuranceTable();
}

function renderSocialInsuranceTable() {
  const tbody = document.getElementById('social-ins-table-body');
  if (!tbody) return;
  
  const query = document.getElementById('search-social-ins')?.value.toLowerCase().trim() || '';
  
  // تصفية الموظفين النشطين (Staff)
  const staffEmps = employees.filter(e => e.status !== 'Terminated' && e.employmentType === 'Staff');
  const visibleEmps = currentUser.role === 'Admin'
    ? staffEmps
    : staffEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  const filtered = visibleEmps.filter(emp => 
    emp.name.toLowerCase().includes(query) || emp.id.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align: center; color: var(--text-muted); padding: 24px;">لا توجد بيانات تأمينات اجتماعية مطابقة.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(emp => {
    const insData = emp.insuranceData || {};
    const subSalary = insData.subscriptionSalary || emp.salary || 0;
    const empShare = (subSalary * 0.11);
    const compShare = (subSalary * 0.1875);
    const total = empShare + compShare;
    
    return `
      <tr>
        <td style="font-weight:700;">${emp.id}</td>
        <td style="font-weight:600;">${emp.name}</td>
        <td>${insData.insuranceNumber || '<span style="color:var(--text-muted);">غير مشترك</span>'}</td>
        <td>${subSalary.toLocaleString()} ج.م</td>
        <td style="color:var(--warning); font-weight:600;">${empShare.toFixed(2)} ج.م</td>
        <td style="color:var(--info); font-weight:600;">${compShare.toFixed(2)} ج.م</td>
        <td style="font-weight:700; color:var(--success);">${total.toFixed(2)} ج.م</td>
        <td>${insData.startDate || '-'}</td>
        <td><span class="badge ${insData.insuranceNumber ? 'badge-active' : 'badge-terminated'}">${insData.insuranceNumber ? 'نشط/مشترك' : 'غير مغطى'}</span></td>
        <td>
          <button class="btn btn-secondary btn-mini" onclick="editSocialInsurance('${emp.id}')" title="تعديل">
            <i data-lucide="edit-3"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
  
  if (window.lucide) lucide.createIcons();
}

function renderMedicalInsuranceTable() {
  const tbody = document.getElementById('medical-ins-table-body');
  if (!tbody) return;
  
  const query = document.getElementById('search-medical-ins')?.value.toLowerCase().trim() || '';
  
  // تصفية جميع الموظفين النشطين
  const activeEmps = employees.filter(e => e.status !== 'Terminated');
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  const filtered = visibleEmps.filter(emp => 
    emp.name.toLowerCase().includes(query) || emp.id.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 24px;">لا توجد بيانات تأمينات طبية مطابقة.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(emp => {
    const med = emp.medicalInsurance || {};
    
    return `
      <tr>
        <td style="font-weight:700;">${emp.id}</td>
        <td style="font-weight:600;">${emp.name}</td>
        <td>${med.company || '-'}</td>
        <td>${med.policyNumber || '<span style="color:var(--text-muted);">غير مغطى</span>'}</td>
        <td>${med.category ? `فئة (${med.category})` : '-'}</td>
        <td>${med.startDate || '-'}</td>
        <td>${med.endDate || '-'}</td>
        <td><span class="badge ${med.policyNumber ? 'badge-active' : 'badge-terminated'}">${med.policyNumber ? 'نشط/مغطى' : 'غير مغطى'}</span></td>
        <td>
          <button class="btn btn-secondary btn-mini" onclick="editMedicalInsurance('${emp.id}')" title="تعديل">
            <i data-lucide="edit-3"></i>
          </button>
        </td>
      </tr>
    `;
  }).join('');
  
  if (window.lucide) lucide.createIcons();
}

function filterSocialInsurance() {
  renderSocialInsuranceTable();
}

function filterMedicalInsurance() {
  renderMedicalInsuranceTable();
}

function editSocialInsurance(empId) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  document.getElementById('edit-social-emp-id').value = emp.id;
  document.getElementById('edit-social-emp-name').textContent = `${emp.name} (${emp.id})`;
  
  const insData = emp.insuranceData || {};
  document.getElementById('edit-social-number').value = insData.insuranceNumber || '';
  document.getElementById('edit-social-salary').value = insData.subscriptionSalary || emp.salary || 0;
  document.getElementById('edit-social-start-date').value = insData.startDate || '';
  
  calculateInsuranceShares();
  openModal('modal-edit-social-ins');
}

function calculateInsuranceShares() {
  const subSalary = parseFloat(document.getElementById('edit-social-salary').value) || 0;
  const empShare = subSalary * 0.11;
  const compShare = subSalary * 0.1875;
  const total = empShare + compShare;
  
  document.getElementById('calc-social-emp-share').textContent = `${empShare.toFixed(2)} ج.م`;
  document.getElementById('calc-social-comp-share').textContent = `${compShare.toFixed(2)} ج.م`;
  document.getElementById('calc-social-total').textContent = `${total.toFixed(2)} ج.م`;
}

function submitSocialInsurance() {
  const empId = document.getElementById('edit-social-emp-id').value;
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  const insuranceNumber = document.getElementById('edit-social-number').value.trim();
  const subscriptionSalary = parseFloat(document.getElementById('edit-social-salary').value) || 0;
  const startDate = document.getElementById('edit-social-start-date').value;
  
  emp.insuranceData = {
    insuranceNumber,
    subscriptionSalary,
    startDate
  };
  
  logActivity(`تم تحديث التأمينات الاجتماعية للموظف: ${emp.name} (${emp.id})`, 'info', 'system');
  showToast(`تم حفظ بيانات التأمين الاجتماعي لـ ${emp.name}`);
  closeModal('modal-edit-social-ins');
  saveAndRefresh();
}

function editMedicalInsurance(empId) {
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  document.getElementById('edit-medical-emp-id').value = emp.id;
  document.getElementById('edit-medical-emp-name').textContent = `${emp.name} (${emp.id})`;
  
  const med = emp.medicalInsurance || {};
  document.getElementById('edit-medical-company').value = med.company || '';
  document.getElementById('edit-medical-policy').value = med.policyNumber || '';
  document.getElementById('edit-medical-category').value = med.category || '';
  document.getElementById('edit-medical-start').value = med.startDate || '';
  document.getElementById('edit-medical-end').value = med.endDate || '';
  
  openModal('modal-edit-medical-ins');
}

function submitMedicalInsurance() {
  const empId = document.getElementById('edit-medical-emp-id').value;
  const emp = employees.find(e => e.id === empId);
  if (!emp) return;
  
  const company = document.getElementById('edit-medical-company').value.trim();
  const policyNumber = document.getElementById('edit-medical-policy').value.trim();
  const category = document.getElementById('edit-medical-category').value;
  const startDate = document.getElementById('edit-medical-start').value;
  const endDate = document.getElementById('edit-medical-end').value;
  
  emp.medicalInsurance = {
    company,
    policyNumber,
    category,
    startDate,
    endDate
  };
  
  logActivity(`تم تحديث التأمين الطبي للموظف: ${emp.name} (${emp.id})`, 'info', 'system');
  showToast(`تم حفظ بوليصة التأمين الطبي لـ ${emp.name}`);
  closeModal('modal-edit-medical-ins');
  saveAndRefresh();
}

// ==================== 17. قسم تقرير السكن الشهري (EMAK) ====================
let apartments = [];

function renderHousingPage() {
  renderHousingCountdown();
  renderHousingCards();
  renderHousingExportTable();
}

function renderHousingCountdown() {
  const now = new Date();
  const day = now.getDate();
  const el = document.getElementById('housing-countdown');
  const msgEl = document.getElementById('housing-countdown-msg');
  if (!el || !msgEl) return;
  
  if (day <= 5) {
    const remaining = 5 - day;
    el.textContent = remaining;
    if (remaining <= 1) {
      el.className = 'countdown-urgent';
      msgEl.textContent = '⚠️ تنبيه عاجل: الموعد النهائي لرفع التقرير اليوم أو غداً (الحد الأقصى يوم 5 من الشهر)!';
    } else {
      el.className = 'countdown-warning';
      msgEl.textContent = 'تحذير: اقترب الموعد النهائي لتقديم التقرير السكني الشهري.';
    }
  } else {
    // حساب الأيام للشهر القادم
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const timeDiff = nextMonth.getTime() - now.getTime();
    const daysUntilNext = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 5;
    
    el.textContent = daysUntilNext;
    el.className = 'countdown-safe';
    msgEl.textContent = 'فترة تقديم التقرير انتهت. التقرير القادم سيبدأ في بداية الشهر الجديد.';
  }
}

function renderHousingCards() {
  const container = document.getElementById('housing-list-container');
  if (!container) return;
  
  const query = document.getElementById('search-housing')?.value.toLowerCase().trim() || '';
  
  // تصفية الشقق السكنية المتاحة بناءً على المشروع للمشرفين
  const visibleApartments = apartments.filter(apt => {
    if (currentUser.role === 'Admin') return true;
    // عرض الشقق التي بها على الأقل ساكن واحد في مشروع مسموح به
    const hasAllowedResident = (apt.residents || []).some(empId => {
      const emp = employees.find(e => e.id === empId);
      if (!emp) return false;
      return projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id));
    });
    return hasAllowedResident;
  });

  const filtered = visibleApartments.filter(apt => 
    apt.name.toLowerCase().includes(query) || 
    apt.number.toLowerCase().includes(query) || 
    (apt.residents || []).some(rId => {
      const emp = employees.find(e => e.id === rId);
      return emp && emp.name.toLowerCase().includes(query);
    })
  );

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 48px; grid-column: 1 / -1;">
        <i data-lucide="home" style="width: 48px; height: 48px; margin-bottom: 12px; stroke-width:1.5;"></i>
        <p>لا توجد شقق سكنية مسجلة حالياً أو مطابقة للبحث.</p>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  container.innerHTML = filtered.map(apt => {
    const residentsHtml = (apt.residents || []).map(rId => {
      const emp = employees.find(e => e.id === rId);
      if (!emp) return '';
      return `
        <div class="resident-item">
          <i data-lucide="user" style="width:14px; height:14px;"></i>
          <span>${emp.name} (${emp.id})</span>
        </div>
      `;
    }).join('');

    return `
      <div class="housing-card">
        <div class="card-header">
          <span class="apartment-name">${apt.name} (شقة ${apt.number})</span>
          <span class="apartment-rent">${apt.rent.toLocaleString()} ج.م / شهر</span>
        </div>
        <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 12px;">العنوان: ${apt.address} | عدد الغرف: ${apt.rooms}</p>
        <h4 style="font-size: 12px; font-weight:700; margin-bottom: 8px; color: var(--accent-color);">الموظفين المسكنين:</h4>
        <div class="residents-list">
          ${residentsHtml || '<span style="color:var(--text-muted); font-size:12px;">لا يوجد موظفون مسكنون حالياً</span>'}
        </div>
        <div style="display:flex; gap:8px; margin-top:16px; justify-content:flex-end;">
          <button class="btn btn-secondary btn-mini" onclick="editApartment('${apt.id}')">تعديل الشقة</button>
          <button class="btn btn-danger btn-mini" style="background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.2); color:var(--danger);" onclick="deleteApartment('${apt.id}')">حذف</button>
        </div>
      </div>
    `;
  }).join('');
  
  if (window.lucide) lucide.createIcons();
}

function renderHousingExportTable() {
  const tbody = document.getElementById('housing-table-export-body');
  if (!tbody) return;
  
  tbody.innerHTML = apartments.map(apt => {
    const residentsNames = (apt.residents || []).map(rId => {
      const emp = employees.find(e => e.id === rId);
      return emp ? `${emp.name} (${emp.id})` : rId;
    }).join(' - ');
    
    return `
      <tr>
        <td>${apt.name}</td>
        <td>${apt.number}</td>
        <td>${apt.address}</td>
        <td>${apt.rooms}</td>
        <td>${apt.rent}</td>
        <td>${residentsNames}</td>
      </tr>
    `;
  }).join('');
}

function filterHousing() {
  renderHousingCards();
}

function openAddApartmentModal() {
  document.getElementById('apartment-id').value = '';
  document.getElementById('form-add-apartment').reset();
  populateApartmentTenantsCheckboxes([]);
  openModal('modal-add-apartment');
}

function populateApartmentTenantsCheckboxes(selectedTenants) {
  const container = document.getElementById('apartment-tenants-checkboxes');
  if (!container) return;
  
  const activeEmps = employees.filter(e => e.status !== 'Terminated');
  const visibleEmps = currentUser.role === 'Admin'
    ? activeEmps
    : activeEmps.filter(emp => projects.some(p => p.assignedEmployees.includes(emp.id) && currentUser.allowedProjects.includes(p.id)));

  container.innerHTML = visibleEmps.map(emp => {
    const isChecked = selectedTenants.includes(emp.id) ? 'checked' : '';
    return `
      <label style="display:flex; align-items:center; gap:8px; margin-bottom:6px; cursor:pointer;">
        <input type="checkbox" name="apt-tenants" value="${emp.id}" ${isChecked}>
        <span>${emp.name} (${emp.id})</span>
      </label>
    `;
  }).join('');
}

function submitApartment() {
  const id = document.getElementById('apartment-id').value;
  const name = document.getElementById('apartment-name').value.trim();
  const number = document.getElementById('apartment-number').value.trim();
  const rooms = parseInt(document.getElementById('apartment-rooms').value) || 0;
  const address = document.getElementById('apartment-address').value.trim();
  const rent = parseFloat(document.getElementById('apartment-rent').value) || 0;
  
  // تجميع الموظفين المحددين
  const checkboxes = document.querySelectorAll('input[name="apt-tenants"]:checked');
  const residents = Array.from(checkboxes).map(cb => cb.value);
  
  if (id) {
    // تعديل
    const apt = apartments.find(a => a.id === id);
    if (apt) {
      apt.name = name;
      apt.number = number;
      apt.rooms = rooms;
      apt.address = address;
      apt.rent = rent;
      apt.residents = residents;
    }
    logActivity(`تم تعديل بيانات السكن للشقة: ${name} (رقم ${number})`, 'info', 'system');
  } else {
    // إضافة شقة جديدة
    const newApt = {
      id: 'APT' + Date.now(),
      name,
      number,
      rooms,
      address,
      rent,
      residents
    };
    apartments.push(newApt);
    logActivity(`تمت إضافة شقة سكنية جديدة: ${name} (رقم ${number})`, 'success', 'system');
  }
  
  showToast('تم حفظ الشقة بنجاح');
  closeModal('modal-add-apartment');
  saveAndRefresh();
}

function editApartment(id) {
  const apt = apartments.find(a => a.id === id);
  if (!apt) return;
  
  document.getElementById('apartment-id').value = apt.id;
  document.getElementById('apartment-name').value = apt.name;
  document.getElementById('apartment-number').value = apt.number;
  document.getElementById('apartment-rooms').value = apt.rooms;
  document.getElementById('apartment-address').value = apt.address;
  document.getElementById('apartment-rent').value = apt.rent;
  
  populateApartmentTenantsCheckboxes(apt.residents || []);
  openModal('modal-add-apartment');
}

function deleteApartment(id) {
  if (confirm('هل أنت متأكد من حذف هذه الشقة السكنية؟')) {
    apartments = apartments.filter(a => a.id !== id);
    logActivity(`تم حذف شقة سكنية من النظام`, 'warning', 'system');
    showToast('تم حذف الشقة بنجاح');
    saveAndRefresh();
  }
}

// ==================== 18. رفع الصورة الشخصية للملف الشخصي (EMAK) ====================
function handleProfilePhotoUpload(input) {
  const file = input.files[0];
  if (!file) return;
  
  if (file.size > 2 * 1024 * 1024) {
    showToast('حجم الصورة يتجاوز الحد الأقصى (2 ميجابايت)', 'error');
    return;
  }
  
  const reader = new FileReader();
  reader.onload = function(e) {
    const base64 = e.target.result;
    
    // تحديث المعاينة في المودال
    const preview = document.getElementById('profile-avatar-preview');
    if (preview) {
      preview.innerHTML = `<img src="${base64}" class="profile-avatar-img" alt="Avatar">`;
    }
    
    // حفظ الصورة الشخصية في المستخدم الحالي
    if (currentUser) {
      currentUser.avatar = base64;
      const uIdx = users.findIndex(u => u.id === currentUser.id);
      if (uIdx !== -1) {
        users[uIdx].avatar = base64;
      }
      
      // حفظ الجلسة محلياً والرفع
      sessionStorage.setItem('novahr_session', JSON.stringify(currentUser));
      
      // تحديث الصورة في الشريط العلوي وجانب الاسم
      const avatarEl = document.getElementById('current-user-avatar');
      if (avatarEl) {
        avatarEl.innerHTML = `<img src="${base64}" class="header-user-avatar" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
      }
      
      showToast('تم رفع الصورة الشخصية بنجاح!');
      saveAndRefresh();
    }
  };
  reader.readAsDataURL(file);
}
