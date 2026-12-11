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
      heading: "จัดการของใช้ง่ายในที่เดียว",
      title: "เข้าสู่ระบบ",
      description: "เข้าสู่ InventoryBox ด้วยรหัสผ่านส่วนตัวของคุณ",
      password: "รหัสผ่าน",
      passwordPlaceholder: "กรอกรหัสผ่าน",
      submit: "เข้าสู่ระบบ",
      showPassword: "แสดง",
      hidePassword: "ซ่อน",
      submitting: "กำลังเข้าสู่ระบบ...",
      protectedNote: "ข้อมูลของคุณถูกป้องกันด้วยรหัสผ่านส่วนตัว",
      forgotPasswordToggle: "ลืมรหัสผ่านหรือเข้าไม่ได้?",
      forgotPasswordHint:
        "InventoryBox ใช้รหัสผ่านจากตัวแปร APP_PASSWORD ในไฟล์ .env.local (เครื่องนี้) และใน Vercel Environment Variables (ออนไลน์) หากต้องการเปลี่ยนใหม่ สามารถอัปเดตค่า APP_PASSWORD แล้ว deploy ใหม่ได้ทันที",
      connectError: "ไม่สามารถเชื่อมต่อระบบ Login ได้",
      invalidPassword: "รหัสผ่านไม่ถูกต้อง",
      missingPassword: "ยังไม่ได้ตั้งค่า APP_PASSWORD",
      previewTitle: "จัดการของใช้\nง่ายในที่เดียว",
      previewDescription: "",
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
    status: {
      actions: {
        tryAgain: "ลองใหม่อีกครั้ง",
        backToHome: "กลับหน้าแรก",
        signIn: "เข้าสู่ระบบ",
        openDashboard: "ไปที่ Dashboard",
        goBack: "ย้อนกลับ",
      },
      meta: {
        referenceCode: "รหัสอ้างอิง",
        lastUpdated: "อัปเดตล่าสุด",
        serviceState: "สถานะระบบ",
        maintenanceNote: "ระบบจะกลับมาให้บริการตามปกติโดยเร็วที่สุด ขออภัยในความไม่สะดวก",
      },
      codes: {
        400: {
          badge: "Bad Request",
          title: "คำขอไม่ถูกต้อง",
          description:
            "ข้อมูลหรือลิงก์ที่ส่งเข้ามาไม่สมบูรณ์ กรุณาตรวจสอบอีกครั้งแล้วลองใหม่",
        },
        401: {
          badge: "Unauthorized",
          title: "กรุณาเข้าสู่ระบบก่อนใช้งาน",
          description:
            "หน้านี้เป็นพื้นที่ส่วนตัวของ InventoryBox กรุณาเข้าสู่ระบบด้วยรหัสผ่านของคุณเพื่อดำเนินการต่อ",
        },
        403: {
          badge: "Forbidden",
          title: "ไม่มีสิทธิ์เข้าถึงหน้านี้",
          description:
            "บัญชีหรือเซสชันปัจจุบันของคุณไม่มีสิทธิ์เปิดดูข้อมูลในส่วนนี้ กรุณาเข้าสู่ระบบใหม่หรือกลับหน้าแรก",
        },
        404: {
          badge: "Not Found",
          title: "ไม่พบหน้าที่คุณต้องการ",
          description:
            "หน้านี้อาจถูกย้าย ลบออก หรือลิงก์อาจไม่ถูกต้อง ลองกลับไปที่หน้าแรกหรือเปิด Dashboard ของคุณ",
        },
        500: {
          badge: "Internal Server Error",
          title: "เกิดข้อผิดพลาดในระบบ",
          description:
            "ระบบไม่สามารถประมวลผลคำขอของคุณได้ในขณะนี้ กรุณาลองใหม่อีกครั้งในอีกสักครู่",
        },
        503: {
          badge: "Maintenance Mode",
          title: "ระบบกำลังปิดปรับปรุงชั่วคราว",
          description:
            "InventoryBox อยู่ระหว่างการบำรุงรักษาและอัปเดตระบบชั่วคราว กรุณารอสักครู่แล้วกดลองใหม่อีกครั้ง",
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
      heading: "Manage your items in one place",
      title: "Login",
      description: "Access InventoryBox with your personal password.",
      password: "Password",
      passwordPlaceholder: "Enter password",
      submit: "Login",
      showPassword: "Show",
      hidePassword: "Hide",
      submitting: "Signing in...",
      protectedNote: "Your inventory data stays protected with your personal password.",
      forgotPasswordToggle: "Forgot password or can't sign in?",
      forgotPasswordHint:
        "InventoryBox uses the APP_PASSWORD environment variable in .env.local (local) and Vercel Environment Variables (production). Update APP_PASSWORD and redeploy anytime to reset it.",
      connectError: "Could not connect to the login system.",
      invalidPassword: "Invalid password",
      missingPassword: "APP_PASSWORD is not configured",
      previewTitle: "Manage your items.\nAll in one place.",
      previewDescription: "",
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
    status: {
      actions: {
        tryAgain: "Try Again",
        backToHome: "Back to Home",
        signIn: "Sign In",
        openDashboard: "Open Dashboard",
        goBack: "Go Back",
      },
      meta: {
        referenceCode: "Reference ID",
        lastUpdated: "Last updated",
        serviceState: "Runtime state",
        maintenanceNote: "We will be back online shortly. Thank you for your patience.",
      },
      codes: {
        400: {
          badge: "Bad Request",
          title: "Invalid request",
          description:
            "The request could not be understood or is missing required parameters. Please check the link and try again.",
        },
        401: {
          badge: "Unauthorized",
          title: "Sign in required",
          description:
            "This section of InventoryBox is private. Sign in with your personal password to continue.",
        },
        403: {
          badge: "Forbidden",
          title: "Access denied",
          description:
            "Your current session does not have permission to view this page. Sign in again or return to the home page.",
        },
        404: {
          badge: "Not Found",
          title: "Page not found",
          description:
            "The page you are looking for may have been moved, removed, or does not exist.",
        },
        500: {
          badge: "Internal Server Error",
          title: "Something went wrong",
          description:
            "An unexpected error occurred while loading this page. Please try again in a moment.",
        },
        503: {
          badge: "Maintenance Mode",
          title: "Temporarily under maintenance",
          description:
            "InventoryBox is currently paused for scheduled maintenance. Please check back and try again shortly.",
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
