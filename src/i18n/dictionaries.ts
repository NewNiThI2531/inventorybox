export const locales = ["th", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "th";

export const dictionaries = {
  th: {
    common: {
      backToDashboard: "กลับไป Dashboard",
      backToHome: "กลับหน้าแรก",
      language: "ภาษา",
      mockMode: "โหมดข้อมูลจริง",
      settings: "ตั้งค่า",
      logout: "ออกจากระบบ",
      loggingOut: "กำลังออกจากระบบ...",
    },
    app: {
      name: "InventoryBox",
      tagline: "แดชบอร์ดส่วนตัว",
    },
    login: {
      privateWorkspace: "พื้นที่ส่วนตัว",
      privateAccess: "Private access",
      heading: "จัดการข้อมูลส่วนตัวในที่เดียว",
      title: "เข้าสู่ระบบ",
      description: "เข้าสู่ InventoryBox ด้วยรหัสผ่านส่วนตัวของคุณ",
      password: "รหัสผ่าน",
      passwordPlaceholder: "กรอกรหัสผ่าน",
      submit: "เข้าสู่ระบบ",
      showPassword: "แสดง",
      hidePassword: "ซ่อน",
      submitting: "กำลังเข้าสู่ระบบ...",
      protectedNote: "ข้อมูลของคุณถูกป้องกันด้วยรหัสผ่านส่วนตัว",
      connectError: "ไม่สามารถเชื่อมต่อระบบ Login ได้",
      invalidPassword: "รหัสผ่านไม่ถูกต้อง",
      missingPassword: "ยังไม่ได้ตั้งค่า APP_PASSWORD",
      previewTitle: "จัดการของใช้ โน้ต รายจ่าย และบิลรายเดือนในที่เดียว",
      previewDescription:
        "หน้า dashboard ส่วนตัวสำหรับเปิดใช้งานออนไลน์จากที่ไหนก็ได้ พร้อม Supabase และ Cloudinary สำหรับข้อมูลใช้งานจริง",
    },
    dashboard: {
      today: "วันนี้ใน InventoryBox",
      title: "ภาพรวมของใช้ โน้ต รายจ่าย และบิลของคุณ",
      description:
        "ข้อมูลในหน้านี้อ่านจากฐานข้อมูลจริง และพร้อมใช้งานออนไลน์หลัง deploy",
      addItem: "โหมดซื้อของ",
      quickAccess: "ทางลัด",
      quickAccessDescription: "ไปยังหมวดที่ใช้บ่อย",
      todayFocus: "โฟกัสวันนี้",
      lowStock: "ของใกล้หมด",
      billsDue: "บิลใกล้ครบกำหนด",
      monthlySpend: "รายจ่ายเดือนนี้",
      recentItems: "ของใช้ล่าสุด",
      upcomingBills: "บิลที่ใกล้ถึงกำหนด",
      summary: {
        itemsDetail: "รายการของใช้ทั้งหมด",
        notesDetail: "โน้ตและงานทั้งหมด",
        expensesDetail: "บาทในเดือนนี้",
        billsDetail: "รายการที่ยังไม่จ่าย",
      },
      links: {
        items: "ของใช้ส่วนตัว",
        notes: "โน้ตและบันทึก",
        expenses: "รายจ่ายประจำวัน",
        bills: "บิลรายเดือน",
        running: "สรุประยะวิ่งรายปี",
        workouts: "ตารางออกกำลังกาย",
      },
    },
    landing: {
      navFeatures: "ฟีเจอร์",
      navPreview: "ตัวอย่าง",
      login: "เข้าสู่ระบบ",
      eyebrow: "Personal Dashboard",
      title: "จัดการของใช้ โน้ต บิล ผลวิ่ง และข้อมูลส่วนตัวในที่เดียว",
      description:
        "InventoryBox คือเว็บส่วนตัวสำหรับบันทึกข้อมูลในชีวิตประจำวัน พร้อม Dashboard Preview ก่อนเข้าสู่ระบบ และระบบฐานข้อมูลสำหรับใช้งานจริง",
      loginCta: "เข้าสู่ Dashboard",
      previewCta: "ดูตัวอย่าง",
      demoEyebrow: "Demo Preview",
      previewTitle: "Dashboard Preview",
      stats: {
        items: "ของใช้ทั้งหมด",
        notes: "โน้ตทั้งหมด",
        running: "ระยะวิ่งปีนี้",
        bills: "รายการต้องจ่าย",
      },
      featuresTitle: "ทุกอย่างที่ใช้บ่อยในชีวิตประจำวัน",
      featuresDescription: "ออกแบบให้เป็น dashboard ส่วนตัวที่ใช้งานจริงได้",
      features: {
        items: {
          title: "ของใช้ส่วนตัว",
          text: "บันทึกของใช้ รูปภาพ หมวดหมู่ และรายการที่เคยซื้อไว้ดูตอนช้อป",
        },
        notes: {
          title: "โน้ตและงาน",
          text: "จดบันทึก ตั้งวันที่ต้องทำ และทำ checklist สำหรับสิ่งที่ต้องติดตาม",
        },
        running: {
          title: "ผลวิ่ง",
          text: "สรุประยะทางรายปี รายเดือน รายวัน พร้อมโซน เวลา และเพซ",
        },
        bills: {
          title: "บิลรายเดือน",
          text: "ติดตามบิล ค่าใช้จ่ายประจำ และรายการที่ใกล้ถึงกำหนดจ่าย",
        },
      },
    },
  },
  en: {
    common: {
      backToDashboard: "Back to dashboard",
      backToHome: "Back to home",
      language: "Language",
      mockMode: "Production mode",
      settings: "Settings",
      logout: "Logout",
      loggingOut: "Logging out...",
    },
    app: {
      name: "InventoryBox",
      tagline: "Personal dashboard",
    },
    login: {
      privateWorkspace: "Private workspace",
      privateAccess: "Private access",
      heading: "Manage your personal data in one place",
      title: "Login",
      description: "Access InventoryBox with your personal password.",
      password: "Password",
      passwordPlaceholder: "Enter password",
      submit: "Login",
      showPassword: "Show",
      hidePassword: "Hide",
      submitting: "Signing in...",
      protectedNote: "Your inventory data stays protected with your personal password.",
      connectError: "Could not connect to the login system.",
      invalidPassword: "Invalid password",
      missingPassword: "APP_PASSWORD is not configured",
      previewTitle: "Manage items, notes, expenses, and monthly bills in one place",
      previewDescription:
        "A private dashboard you can open online from anywhere, backed by Supabase and Cloudinary for production use.",
    },
    dashboard: {
      today: "Today in InventoryBox",
      title: "Overview of your items, notes, expenses, and bills",
      description:
        "This page reads from the production database and is ready for online deployment.",
      addItem: "Shop Mode",
      quickAccess: "Quick access",
      quickAccessDescription: "Open the sections you use most",
      todayFocus: "Today focus",
      lowStock: "Low stock",
      billsDue: "Bills due",
      monthlySpend: "Monthly spend",
      recentItems: "Recent items",
      upcomingBills: "Upcoming bills",
      summary: {
        itemsDetail: "Total saved items",
        notesDetail: "Total notes and tasks",
        expensesDetail: "THB this month",
        billsDetail: "Unpaid records",
      },
      links: {
        items: "Personal items",
        notes: "Notes and records",
        expenses: "Daily expenses",
        bills: "Monthly bills",
        running: "Yearly running summary",
        workouts: "Workout schedule",
      },
    },
    landing: {
      navFeatures: "Features",
      navPreview: "Preview",
      login: "Login",
      eyebrow: "Personal Dashboard",
      title: "Manage items, notes, bills, running records, and personal data in one place",
      description:
        "InventoryBox is a private daily-use dashboard with a public preview before login and production-ready data storage.",
      loginCta: "Login to Dashboard",
      previewCta: "View Preview",
      demoEyebrow: "Demo Preview",
      previewTitle: "Dashboard Preview",
      stats: {
        items: "Total items",
        notes: "Total notes",
        running: "Running this year",
        bills: "Bills due",
      },
      featuresTitle: "Everything you use often, organized together",
      featuresDescription: "Designed as a real personal dashboard for daily use",
      features: {
        items: {
          title: "Personal items",
          text: "Track items, photos, categories, and shopping references.",
        },
        notes: {
          title: "Notes and tasks",
          text: "Write notes, schedule tasks, and keep checklists in one place.",
        },
        running: {
          title: "Running records",
          text: "Review yearly, monthly, and daily distance with zones, time, and pace.",
        },
        bills: {
          title: "Monthly bills",
          text: "Track recurring bills, expenses, and upcoming due dates.",
        },
      },
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function isLocale(value: string | undefined): value is Locale {
  return value === "th" || value === "en";
}

export function getDictionary(locale: Locale) {
  return dictionaries[locale];
}
