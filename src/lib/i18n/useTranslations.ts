// This is a simple translation helper
// In a real app, you'd use next-intl or similar

type Locale = 'en' | 'ar';

// Static translation data
const translations: Record<Locale, Record<string, any>> = {
  en: {
    'common.appName': 'Senaba',
    'common.home': 'Home',
    'common.login': 'Login',
    'common.register': 'Register',
    'common.logout': 'Logout',
    'common.profile': 'Profile',
    'common.settings': 'Settings',
    'common.dashboard': 'Dashboard',
    'hero.title': 'Connect Local Talents with Opportunities',
    'hero.subtitle': 'Senaba is a platform for micro-business opportunities and skill-based tasks',
    'hero.cta': 'Get Started',
    'offers.title': 'Latest Offers',
    'offers.noOffers': 'No offers available',
    'offers.viewDetails': 'View Details',
    'offers.createOffer': 'Create Offer',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.name': 'Full Name',
    'auth.phone': 'Phone Number',
    'auth.loginTitle': 'Login to Senaba',
    'auth.registerTitle': 'Create Your Account',
    'billing.title': 'Billing & Payments',
    'billing.upgradePremium': 'Upgrade to Premium',
  },
  ar: {
    'common.appName': 'سنابة',
    'common.home': 'الرئيسية',
    'common.login': 'دخول',
    'common.register': 'تسجيل',
    'common.logout': 'خروج',
    'common.profile': 'الملف الشخصي',
    'common.settings': 'الإعدادات',
    'common.dashboard': 'لوحة التحكم',
    'hero.title': 'ربط المواهب المحلية بالفرص',
    'hero.subtitle': 'سنابة منصة للفرص التجارية الصغيرة والمهام القائمة على المهارات',
    'hero.cta': 'ابدأ الآن',
    'offers.title': 'أحدث العروض',
    'offers.noOffers': 'لا توجد عروض متاحة',
    'offers.viewDetails': 'عرض التفاصيل',
    'offers.createOffer': 'إنشاء عرض',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.name': 'الاسم الكامل',
    'auth.phone': 'رقم الهاتف',
    'auth.loginTitle': 'دخول إلى سنابة',
    'auth.registerTitle': 'أنشئ حسابك',
    'billing.title': 'الفواتير والدفع',
    'billing.upgradePremium': 'الترقية إلى القسط الممتاز',
  },
};

function getNestedValue(obj: any, key: string): string {
  return obj[key] || key;
}

export function useTranslations(locale: Locale = 'en') {
  const localeTranslations = translations[locale] || translations.en;

  return (key: string): string => {
    return getNestedValue(localeTranslations, key);
  };
}
