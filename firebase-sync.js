// Firebase Integration and Sync for NovaHR
// This file monkey-patches initData and saveAndRefresh to enable real-time cloud database storage.

(function() {
  // 1. Firebase Configuration
  const firebaseConfig = {
    apiKey: "AIzaSyCJGe_MnPLTfSd5fXxEgr9j8Kg34RwXE5k",
    authDomain: "emak-hr.firebaseapp.com",
    projectId: "emak-hr",
    storageBucket: "emak-hr.firebasestorage.app",
    messagingSenderId: "735376650845",
    appId: "1:735376650845:web:ef768610a74d3e7dbe53b4",
    measurementId: "G-DKGH4DWMH0"
  };

  // Initialize Firebase Compat
  firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();

  // Create loading overlay
  const loader = document.createElement('div');
  loader.id = 'firebase-loading-overlay';
  loader.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(15, 23, 42, 0.9);
    backdrop-filter: blur(8px);
    z-index: 99999;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #f8fafc;
    font-family: system-ui, -apple-system, sans-serif;
    direction: rtl;
  `;
  
  const spinner = document.createElement('div');
  spinner.style.cssText = `
    width: 50px;
    height: 50px;
    border: 4px solid rgba(255, 255, 255, 0.1);
    border-top-color: #8b5cf6;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 20px;
  `;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
  
  const loaderText = document.createElement('div');
  loaderText.innerText = 'جاري الاتصال بقاعدة البيانات السحابية ومزامنة البيانات...';
  loaderText.style.fontSize = '18px';
  loaderText.style.fontWeight = 'bold';

  loader.appendChild(spinner);
  loader.appendChild(loaderText);
  document.body.appendChild(loader);

  // Reference to original saveAndRefresh logic for UI updates
  window.saveAndRefreshLocalOnly = function() {
    applySystemLogoAndName();
    applyCustomHeaders();
    setupDropdowns();
    
    // Update active tab UI (Only if user is logged in)
    if (typeof currentUser !== 'undefined' && currentUser) {
      const activeTabItem = document.querySelector('.menu-item.active');
      const activeTab = activeTabItem ? activeTabItem.id.replace('tab-btn-', '') : 'dashboard';
      renderTabContent(activeTab);
      renderNotificationsList();
    }
    
    if (window.lucide) {
      lucide.createIcons();
    }
  };

  // Flag to avoid infinite write loop during onSnapshot updates
  let isUpdatingFromCloud = false;

  // Override initData
  window.initData = async function() {
    try {
      // 1. Fetch initial values from Firestore
      const collections = ['employees', 'leaves', 'projects', 'incidents', 'users', 'activities', 'settings'];
      const docs = {};
      
      for (const col of collections) {
        const docRef = db.collection('nova_hr_data').doc(col);
        const docSnap = await docRef.get();
        if (docSnap.exists) {
          docs[col] = docSnap.data().data;
        } else {
          docs[col] = null;
        }
      }

      // Check if firestore has data, if not, seed it with mockData
      if (!docs['employees'] && !docs['users']) {
        console.log('Firestore is empty. Seeding initial data from mockData...');
        
        // Seed arrays
        docs['employees'] = window.initialEmployees || [];
        docs['leaves'] = window.initialLeaves || [];
        docs['projects'] = window.initialProjects || [];
        docs['incidents'] = window.initialIncidents || [];
        docs['users'] = window.initialUsers || [];
        docs['activities'] = [
          { id: "ACT1", type: "success", text: "تم تهيئة نظام ومقاولات الـ HR بنجاح اليوم.", time: "منذ ساعة" }
        ];
        
        // Seed settings
        docs['settings'] = {
          departments: window.initialDepartments || [],
          branches: window.initialBranches || {},
          contractingDivisions: window.initialContractingDivisions || [],
          customFields: [],
          customHeaders: {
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
          },
          org_name: 'شركة المقاولات والخدمات العامة',
          org_address: 'العاصمة الإدارية، مصر',
          org_tax_id: '100-200-300',
          org_manager: 'أحمد عبد السلام',
          org_egy_law: 'true',
          custom_logo: '',
          login_page_logo: '',
          login_page_name: 'بوابة شؤون الموظفين NovaHR',
          custom_system_name: 'NovaHR',
          ui_tabs_visibility: '{"employees":true,"attendance":true,"leaves":true,"leave-settings":true,"projects":true,"perf-rewards":true}',
          ui_cards_visibility: '{"resignations":true,"attendance":true,"leaves":true,"kpi":true}'
        };

        // Write seeded data to Firestore
        for (const col of collections) {
          await db.collection('nova_hr_data').doc(col).set({ data: docs[col] });
        }
      }

      // Assign Firestore data to global state variables
      isUpdatingFromCloud = true;
      
      employees = docs['employees'] || [];
      leaves = docs['leaves'] || [];
      activities = docs['activities'] || [];
      projects = docs['projects'] || [];
      incidents = docs['incidents'] || [];
      users = docs['users'] || [];

      // Load settings
      const settings = docs['settings'] || {};
      departments = settings.departments || [];
      branches = settings.branches || {};
      contractingDivisions = settings.contractingDivisions || [];
      customFields = settings.customFields || [];
      customHeaders = settings.customHeaders || {};
      if (typeof apartments !== 'undefined') apartments = settings.apartments || [];
      if (typeof attendanceSchedule !== 'undefined') attendanceSchedule = settings.attendanceSchedule || {};

      // Write to localStorage for compatibility and UI cache
      localStorage.setItem('novahr_employees', JSON.stringify(employees));
      localStorage.setItem('novahr_leaves', JSON.stringify(leaves));
      localStorage.setItem('novahr_activities', JSON.stringify(activities));
      localStorage.setItem('novahr_projects', JSON.stringify(projects));
      localStorage.setItem('novahr_incidents', JSON.stringify(incidents));
      localStorage.setItem('novahr_users', JSON.stringify(users));
      
      localStorage.setItem('novahr_depts', JSON.stringify(departments));
      localStorage.setItem('novahr_branches', JSON.stringify(branches));
      localStorage.setItem('novahr_contracting', JSON.stringify(contractingDivisions));
      localStorage.setItem('novahr_custom_fields', JSON.stringify(customFields));
      localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));

      if (settings.org_name) localStorage.setItem('novahr_org_name', settings.org_name);
      if (settings.org_address) localStorage.setItem('novahr_org_address', settings.org_address);
      if (settings.org_tax_id) localStorage.setItem('novahr_org_tax_id', settings.org_tax_id);
      if (settings.org_manager) localStorage.setItem('novahr_org_manager', settings.org_manager);
      if (settings.org_egy_law) localStorage.setItem('novahr_org_egy_law', settings.org_egy_law);
      if (settings.custom_logo) localStorage.setItem('novahr_custom_logo', settings.custom_logo);
      else localStorage.removeItem('novahr_custom_logo');
      if (settings.login_page_logo) localStorage.setItem('novahr_login_page_logo', settings.login_page_logo);
      else localStorage.removeItem('novahr_login_page_logo');
      if (settings.login_page_name) localStorage.setItem('novahr_login_page_name', settings.login_page_name);
      if (settings.custom_system_name) localStorage.setItem('novahr_custom_system_name', settings.custom_system_name);
      if (settings.ui_tabs_visibility) localStorage.setItem('novahr_ui_tabs_visibility', settings.ui_tabs_visibility);
      if (settings.ui_cards_visibility) localStorage.setItem('novahr_ui_cards_visibility', settings.ui_cards_visibility);

      isUpdatingFromCloud = false;

      // Apply changes to UI
      saveAndRefreshLocalOnly();

      // Remove loading overlay
      loader.remove();

      // 2. Set up real-time listener for Firestore modifications
      setupRealtimeListeners();

    } catch (error) {
      console.error('Error during Firestore initialization:', error);
      loaderText.innerText = 'حدث خطأ أثناء الاتصال بقاعدة البيانات السحابية. يرجى التحقق من اتصال الإنترنت.';
      spinner.style.borderTopColor = '#ef4444';
      spinner.style.animationPlayState = 'paused';
    }
  };

  // Override saveAndRefresh
  window.saveAndRefresh = async function() {
    // 1. Instantly update UI and localStorage (Optimistic update)
    localStorage.setItem('novahr_employees', JSON.stringify(employees));
    localStorage.setItem('novahr_leaves', JSON.stringify(leaves));
    localStorage.setItem('novahr_activities', JSON.stringify(activities));
    localStorage.setItem('novahr_projects', JSON.stringify(projects));
    localStorage.setItem('novahr_incidents', JSON.stringify(incidents));
    localStorage.setItem('novahr_users', JSON.stringify(users));
    
    localStorage.setItem('novahr_depts', JSON.stringify(departments));
    localStorage.setItem('novahr_branches', JSON.stringify(branches));
    localStorage.setItem('novahr_contracting', JSON.stringify(contractingDivisions));
    localStorage.setItem('novahr_custom_fields', JSON.stringify(customFields));
    localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));

    saveAndRefreshLocalOnly();

    // 2. Push to Firestore asynchronously
    if (isUpdatingFromCloud) return;

    try {
      const settingsData = {
        departments: departments,
        branches: branches,
        contractingDivisions: contractingDivisions,
        customFields: customFields,
        customHeaders: customHeaders,
        apartments: typeof apartments !== 'undefined' ? apartments : [],
        attendanceSchedule: typeof attendanceSchedule !== 'undefined' ? attendanceSchedule : {},
        org_name: localStorage.getItem('novahr_org_name') || '',
        org_address: localStorage.getItem('novahr_org_address') || '',
        org_tax_id: localStorage.getItem('novahr_org_tax_id') || '',
        org_manager: localStorage.getItem('novahr_org_manager') || '',
        org_egy_law: localStorage.getItem('novahr_org_egy_law') || 'true',
        custom_logo: localStorage.getItem('novahr_custom_logo') || '',
        login_page_logo: localStorage.getItem('novahr_login_page_logo') || '',
        login_page_name: localStorage.getItem('novahr_login_page_name') || '',
        custom_system_name: localStorage.getItem('novahr_custom_system_name') || '',
        ui_tabs_visibility: localStorage.getItem('novahr_ui_tabs_visibility') || '',
        ui_cards_visibility: localStorage.getItem('novahr_ui_cards_visibility') || ''
      };

      await Promise.all([
        db.collection('nova_hr_data').doc('employees').set({ data: employees }),
        db.collection('nova_hr_data').doc('leaves').set({ data: leaves }),
        db.collection('nova_hr_data').doc('activities').set({ data: activities }),
        db.collection('nova_hr_data').doc('projects').set({ data: projects }),
        db.collection('nova_hr_data').doc('incidents').set({ data: incidents }),
        db.collection('nova_hr_data').doc('users').set({ data: users }),
        db.collection('nova_hr_data').doc('settings').set({ data: settingsData })
      ]);
      console.log('Data successfully saved to Firestore Cloud!');
    } catch (err) {
      console.error('Error saving data to Firestore:', err);
    }
  };

  function setupRealtimeListeners() {
    const collections = ['employees', 'leaves', 'projects', 'incidents', 'users', 'activities', 'settings'];
    
    collections.forEach(col => {
      db.collection('nova_hr_data').doc(col).onSnapshot(docSnap => {
        if (!docSnap.exists) return;
        
        // Skip updating if we just wrote the data locally
        if (docSnap.metadata.hasPendingWrites) return;
        
        isUpdatingFromCloud = true;
        const val = docSnap.data().data;
        
        if (col === 'employees') {
          employees = val || [];
          localStorage.setItem('novahr_employees', JSON.stringify(employees));
        } else if (col === 'leaves') {
          leaves = val || [];
          localStorage.setItem('novahr_leaves', JSON.stringify(leaves));
        } else if (col === 'activities') {
          activities = val || [];
          localStorage.setItem('novahr_activities', JSON.stringify(activities));
        } else if (col === 'projects') {
          projects = val || [];
          localStorage.setItem('novahr_projects', JSON.stringify(projects));
        } else if (col === 'incidents') {
          incidents = val || [];
          localStorage.setItem('novahr_incidents', JSON.stringify(incidents));
        } else if (col === 'users') {
          users = val || [];
          localStorage.setItem('novahr_users', JSON.stringify(users));
        } else if (col === 'settings') {
          const settings = val || {};
          departments = settings.departments || [];
          branches = settings.branches || {};
          contractingDivisions = settings.contractingDivisions || [];
          customFields = settings.customFields || [];
          customHeaders = settings.customHeaders || {};
          if (typeof apartments !== 'undefined') apartments = settings.apartments || [];
          if (typeof attendanceSchedule !== 'undefined') attendanceSchedule = settings.attendanceSchedule || {};

          localStorage.setItem('novahr_depts', JSON.stringify(departments));
          localStorage.setItem('novahr_branches', JSON.stringify(branches));
          localStorage.setItem('novahr_contracting', JSON.stringify(contractingDivisions));
          localStorage.setItem('novahr_custom_fields', JSON.stringify(customFields));
          localStorage.setItem('novahr_custom_headers', JSON.stringify(customHeaders));

          if (settings.org_name) localStorage.setItem('novahr_org_name', settings.org_name);
          if (settings.org_address) localStorage.setItem('novahr_org_address', settings.org_address);
          if (settings.org_tax_id) localStorage.setItem('novahr_org_tax_id', settings.org_tax_id);
          if (settings.org_manager) localStorage.setItem('novahr_org_manager', settings.org_manager);
          if (settings.org_egy_law) localStorage.setItem('novahr_org_egy_law', settings.org_egy_law);
          
          if (settings.custom_logo) localStorage.setItem('novahr_custom_logo', settings.custom_logo);
          else localStorage.removeItem('novahr_custom_logo');
          
          if (settings.login_page_logo) localStorage.setItem('novahr_login_page_logo', settings.login_page_logo);
          else localStorage.removeItem('novahr_login_page_logo');
          
          if (settings.login_page_name) localStorage.setItem('novahr_login_page_name', settings.login_page_name);
          if (settings.custom_system_name) localStorage.setItem('novahr_custom_system_name', settings.custom_system_name);
          if (settings.ui_tabs_visibility) localStorage.setItem('novahr_ui_tabs_visibility', settings.ui_tabs_visibility);
          if (settings.ui_cards_visibility) localStorage.setItem('novahr_ui_cards_visibility', settings.ui_cards_visibility);
        }
        
        isUpdatingFromCloud = false;
        
        // Refresh the UI to show incoming cloud changes
        saveAndRefreshLocalOnly();
      }, err => {
        console.error(`Error in snapshot listener for ${col}:`, err);
      });
    });
  }
})();
