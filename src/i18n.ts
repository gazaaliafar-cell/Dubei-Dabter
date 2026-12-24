import {Language, Unit} from './types';

export const LANGUAGE_LABELS: Record<Language, {native: string; short: string}> = {
  am: {native: 'አማርኛ', short: 'አማ'},
  aa: {native: 'Qafar Af', short: 'AA'},
  en: {native: 'English', short: 'EN'},
};

export interface Dictionary {
  // Exact Blueprint Section 4 Dictionary
  appName: string;
  shopkeeper: string;
  customer: string;
  addCustomer: string;
  recordItem: string;
  quantity: string;
  unit: string;
  unitLabels: Record<Unit, string>;
  priceBirr: string;
  recordCredit: string;
  recordPayment: string;
  remainingBalance: string;
  closeMonth: string;
  home: string;
  reports: string;
  setting: string;
  changeLanguage: string;
  aboutUs: string;
  termsAndConditions: string;
  privacyPolicy: string;
  rateUs: string;

  // Extended operational labels
  currencyShort: string;
  totalCredit: string;
  totalPaid: string;
  customersCount: string;
  activeDebtors: string;
  searchPlaceholder: string;
  all: string;
  unpaid: string;
  settled: string;
  editCustomer: string;
  deleteCustomer: string;
  deleteCustomerConfirm: string;
  customerName: string;
  phoneNumber: string;
  notes: string;
  itemName: string;
  unitPrice: string;
  totalAmount: string;
  date: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  close: string;
  back: string;
  confirm: string;
  credit: string;
  payment: string;
  history: string;
  noCustomersTitle: string;
  noCustomersSubtitle: string;
  noTransactions: string;
  noMatchingCustomers: string;
  loadSampleData: string;
  statement: string;
  shareWhatsApp: string;
  shareSms: string;
  copyStatement: string;
  copied: string;
  printPdf: string;
  exportCsv: string;
  offlineBanner: string;
  localBackupTitle: string;
  localBackupHint: string;
  exportBackup: string;
  importBackup: string;
  backupRestored: string;
  backupError: string;
  installApp: string;
  installOnIOS: string;
  iosGuideTitle: string;
  iosGuideStep1: string;
  iosGuideStep2: string;

  // PIN & Roles
  enterPin: string;
  enterPinSubtitle: string;
  defaultPinHint: string;
  wrongPin: string;
  lockApp: string;
  customerLookupTitle: string;
  customerLookupSubtitle: string;
  lookupPlaceholder: string;
  checkBalance: string;
  lookupNotFound: string;
  readOnlyNotice: string;
  switchToShopkeeper: string;
  switchToCustomerView: string;
  changePin: string;
  currentPin: string;
  newPin: string;
  confirmPin: string;
  pinMismatch: string;
  pinUpdated: string;
  pinMustBe4Digits: string;
  shopDetails: string;
  shopName: string;
  ownerName: string;
  saved: string;
  clear: string;

  // Reports & Monthly Closing
  monthlySummary: string;
  selectMonth: string;
  netMonthlyChange: string;
  collectedRate: string;
  creditVsPayments: string;
  closedMonths: string;
  noClosedMonths: string;
  monthAlreadyClosed: string;
  closeMonthConfirm: string;
  monthClosedSuccess: string;
  customerBalances: string;
  outstandingAtClose: string;
  transactions: string;

  // Legal & Rate Us
  rateUsPrompt: string;
  rateUsThankYou: string;
  sendFeedback: string;
  feedbackPlaceholder: string;
  submitRating: string;
  contactDeveloper: string;
  aboutBody: string;
  privacyPoints: string[];
  termsBody: string;
  editTransaction: string;
  deleteTransactionConfirm: string;
  deleteEntry: string;
  clearAllData: string;
  clearAllConfirm: string;
}

export const DICTIONARY: Record<Language, Dictionary> = {
  en: {
    appName: 'Dubie Debter',
    shopkeeper: 'Shopkeeper',
    customer: 'Customer',
    addCustomer: 'Add Customer',
    recordItem: 'Record Item',
    quantity: 'Quantity',
    unit: 'Unit',
    unitLabels: {
      kg: 'Kilo (Kg)',
      liter: 'Liter',
      gram: 'Gram',
      piece: 'Piece',
    },
    priceBirr: 'Price (Birr)',
    recordCredit: 'Record Credit',
    recordPayment: 'Record Payment',
    remainingBalance: 'Remaining Balance',
    closeMonth: 'Close Month',
    home: 'Home',
    reports: 'Reports',
    setting: 'Setting',
    changeLanguage: 'Change Language',
    aboutUs: 'About Us',
    termsAndConditions: 'Terms and Conditions',
    privacyPolicy: 'Privacy Policy',
    rateUs: 'Rate Us',

    currencyShort: 'Br',
    totalCredit: 'Total Credit',
    totalPaid: 'Total Paid',
    customersCount: 'Customers',
    activeDebtors: 'Unpaid Accounts',
    searchPlaceholder: 'Search customer name or phone...',
    all: 'All',
    unpaid: 'Unpaid',
    settled: 'Settled',
    editCustomer: 'Edit Customer',
    deleteCustomer: 'Delete Customer',
    deleteCustomerConfirm: 'Delete this customer and all their ledger entries?',
    customerName: 'Full Name',
    phoneNumber: 'Phone Number',
    notes: 'Notes',
    itemName: 'Item Name',
    unitPrice: 'Unit Price (Birr)',
    totalAmount: 'Total Amount',
    date: 'Date',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    back: 'Back',
    confirm: 'Confirm',
    credit: 'Credit',
    payment: 'Payment',
    history: 'Ledger History',
    noCustomersTitle: 'Your ledger is ready',
    noCustomersSubtitle: 'Add your first customer to start recording credit sales and payments offline.',
    noTransactions: 'No transactions recorded yet.',
    noMatchingCustomers: 'No customers match your search.',
    loadSampleData: 'Load sample ledger',
    statement: 'Statement',
    shareWhatsApp: 'WhatsApp',
    shareSms: 'SMS',
    copyStatement: 'Copy text',
    copied: 'Copied',
    printPdf: 'Print / PDF',
    exportCsv: 'Export CSV',
    offlineBanner: 'Offline mode — Saved safely on this device.',
    localBackupTitle: 'Offline Backup & Restore',
    localBackupHint: 'All ledger records stay on this device. Export a JSON backup anytime.',
    exportBackup: 'Export Backup',
    importBackup: 'Restore Backup',
    backupRestored: 'Backup restored successfully.',
    backupError: 'Could not read backup file.',
    installApp: 'Install App',
    installOnIOS: 'Install on iOS',
    iosGuideTitle: 'Install on iPhone / iPad',
    iosGuideStep1: 'Tap the Share button in the Safari toolbar.',
    iosGuideStep2: 'Scroll down and tap Add to Home Screen.',

    enterPin: 'Enter Shopkeeper PIN',
    enterPinSubtitle: 'Unlock your shop credit ledger',
    defaultPinHint: 'Default PIN: 1234 (change anytime in Setting)',
    wrongPin: 'Incorrect PIN. Please try again.',
    lockApp: 'Lock Ledger',
    customerLookupTitle: 'Customer Balance Check',
    customerLookupSubtitle: 'Enter your phone number or customer ID to view your balance (read-only).',
    lookupPlaceholder: 'e.g. 0911223344 or C-101',
    checkBalance: 'Check Balance',
    lookupNotFound: 'No account found for that phone number or ID.',
    readOnlyNotice: 'Read-only customer view',
    switchToShopkeeper: 'Shopkeeper Login',
    switchToCustomerView: 'Customer View',
    changePin: 'Change 4-Digit PIN',
    currentPin: 'Current PIN',
    newPin: 'New 4-Digit PIN',
    confirmPin: 'Confirm New PIN',
    pinMismatch: 'New PIN entries do not match.',
    pinUpdated: 'PIN updated successfully.',
    pinMustBe4Digits: 'PIN must be exactly 4 digits.',
    shopDetails: 'Shop Profile',
    shopName: 'Shop Name',
    ownerName: 'Owner Name',
    saved: 'Saved',
    clear: 'Clear',

    monthlySummary: 'Monthly Summary',
    selectMonth: 'Select Month',
    netMonthlyChange: 'Net Balance Added',
    collectedRate: 'Collection Rate',
    creditVsPayments: 'Credit vs Payments (Last 6 Months)',
    closedMonths: 'Closed Months Archive',
    noClosedMonths: 'No months have been closed yet.',
    monthAlreadyClosed: 'Already closed',
    closeMonthConfirm: 'Close this month and save a permanent summary snapshot?',
    monthClosedSuccess: 'Month closed and archived.',
    customerBalances: 'Customer Balances',
    outstandingAtClose: 'Outstanding',
    transactions: 'entries',

    rateUsPrompt: 'How helpful is Dubie Debter for your shop?',
    rateUsThankYou: 'Thank you for rating Dubie Debter!',
    sendFeedback: 'Email Developer',
    feedbackPlaceholder: 'Share feedback or feature suggestions (optional)',
    submitRating: 'Save Rating',
    contactDeveloper: 'Contact Developer',
    aboutBody:
      'Dubie Debter is a digital credit ledger app built for shopkeepers and small businesses to track customer credit sales, payments, and remaining balances offline on their device. Developer/Owner: Gazali Yasin Darsa | Phone: 0910002291 | Email: gazaaliafar@gmail.com',
    privacyPoints: [
      'Information We Collect: Dubie Debter collects and stores only the business records entered by the user, including shopkeeper and customer names, phone numbers, item records, and payment transactions.',
      'Data Storage & Security: Records are stored locally on your device (IndexedDB / LocalStorage) for reliable offline access. We do not sell, rent, or share user or customer data with third parties.',
      'User Control: Users have full control over their records and can edit, export, restore, or delete customer profiles and transactions at any time.',
      'Contact Us: For any privacy inquiries, contact Gazali Yasin Darsa at gazaaliafar@gmail.com or 0910002291.',
    ],
    termsBody:
      'By using Dubie Debter (Magoyta Daftara), the shopkeeper agrees to enter accurate transaction records and keep their PIN secure. The developer (Gazali Yasin Darsa) provides this software as a digital record-keeping tool and is not responsible for disputes between shopkeepers and customers.',
    editTransaction: 'Edit Entry',
    deleteTransactionConfirm: 'Delete this transaction entry?',
    deleteEntry: 'Delete Entry',
    clearAllData: 'Clear All Local Data',
    clearAllConfirm: 'Remove all customers, transactions, and closed months from this device?',
  },
  am: {
    appName: 'ዱቤ ደብተር',
    shopkeeper: 'ባለሱቅ',
    customer: 'ደንበኛ',
    addCustomer: 'ደንበኛ ጨምር',
    recordItem: 'ዕቃ መዝግብ',
    quantity: 'ብዛት',
    unit: 'መለኪያ',
    unitLabels: {
      kg: 'ኪሎ',
      liter: 'ሊትር',
      gram: 'ግራም',
      piece: 'ቁጥር',
    },
    priceBirr: 'ዋጋ (ብር)',
    recordCredit: 'ዱቤ መዝግብ',
    recordPayment: 'ክፍያ መዝግብ',
    remainingBalance: 'ቀሪ ሂሳብ',
    closeMonth: 'ወር ዝጋ',
    home: 'ዋና ገጽ',
    reports: 'ሪፖርቶች',
    setting: 'ቅንብሮች',
    changeLanguage: 'ቋንቋ ቀይር',
    aboutUs: 'ስለ እኛ',
    termsAndConditions: 'ውሎች እና ሁኔታዎች',
    privacyPolicy: 'የግላዊነት ፖሊሲ',
    rateUs: 'ደረጃ ይስጡን',

    currencyShort: 'ብር',
    totalCredit: 'ጠቅላላ ዱቤ',
    totalPaid: 'ጠቅላላ የተከፈለ',
    customersCount: 'ደንበኞች',
    activeDebtors: 'ያልተከፈሉ ሂሳቦች',
    searchPlaceholder: 'የደንበኛ ስም ወይም ስልክ ይፈልጉ...',
    all: 'ሁሉም',
    unpaid: 'ቀሪ ያለበት',
    settled: 'የተከፈለ',
    editCustomer: 'ደንበኛ አስተካክል',
    deleteCustomer: 'ደንበኛ ሰርዝ',
    deleteCustomerConfirm: 'ይህን ደንበኛ እና ሁሉንም መዝገቦቹን መሰረዝ ይፈልጋሉ?',
    customerName: 'ሙሉ ስም',
    phoneNumber: 'ስልክ ቁጥር',
    notes: 'ማስታወሻ',
    itemName: 'የዕቃው ስም',
    unitPrice: 'የአንዱ ዋጋ (ብር)',
    totalAmount: 'ጠቅላላ ዋጋ',
    date: 'ቀን',
    save: 'አስቀምጥ',
    cancel: 'ሰርዝ',
    delete: 'አጥፋ',
    edit: 'አስተካክል',
    close: 'ዝጋ',
    back: 'ተመለስ',
    confirm: 'አረጋግጥ',
    credit: 'ዱቤ',
    payment: 'ክፍያ',
    history: 'የሂሳብ ታሪክ',
    noCustomersTitle: 'ደብተርዎ ዝግጁ ነው',
    noCustomersSubtitle: 'ዱቤ እና ክፍያዎችን ለመመዝገብ የመጀመሪያ ደንበኛዎን ይጨምሩ።',
    noTransactions: 'እስካሁን የተመዘገበ ግብይት የለም።',
    noMatchingCustomers: 'በፍለጋው የተገኘ ደንበኛ የለም።',
    loadSampleData: 'ምሳሌ መዝገብ ጫን',
    statement: 'መግለጫ',
    shareWhatsApp: 'WhatsApp',
    shareSms: 'SMS',
    copyStatement: 'ጽሑፍ ቅዳ',
    copied: 'ተቀድቷል',
    printPdf: 'አትም / PDF',
    exportCsv: 'CSV አውርድ',
    offlineBanner: 'ያለ ኢንተርኔት — መረጃው በስልክዎ ላይ ተቀምጧል።',
    localBackupTitle: 'የመረጃ ምትኬ እና መመለሻ',
    localBackupHint: 'ሁሉም መረጃ በስልክዎ ላይ ይቀመጣል። በፈለጉት ጊዜ ምትኬ ያውርዱ።',
    exportBackup: 'ምትኬ አውርድ',
    importBackup: 'ምትኬ መልስ',
    backupRestored: 'ምትኬው በተሳካ ሁኔታ ተመልሷል።',
    backupError: 'የምትኬ ፋይሉን ማንበብ አልተቻለም።',
    installApp: 'መተግበሪያውን ጫን',
    installOnIOS: 'በ iOS ጫን',
    iosGuideTitle: 'በ iPhone / iPad ላይ መጫኛ',
    iosGuideStep1: 'በ Safari ላይ የ Share ቁልፍን ይጫኑ።',
    iosGuideStep2: 'ወደ ታች በማሸብለል Add to Home Screen የሚለውን ይምረጡ።',

    enterPin: 'የባለሱቅ ፒን ያስገቡ',
    enterPinSubtitle: 'የዱቤ ደብተርዎን ይክፈቱ',
    defaultPinHint: 'ነባሪ ፒን: 1234 (በቅንብሮች መቀየር ይችላሉ)',
    wrongPin: 'የተሳሳተ ፒን። እባክዎ እንደገና ይሞክሩ።',
    lockApp: 'ደብተር ቆልፍ',
    customerLookupTitle: 'የደንበኛ ቀሪ ሂሳብ መፈተሻ',
    customerLookupSubtitle: 'ቀሪ ሂሳብዎን ለማየት ስልክ ቁጥር ወይም መለያ ያስገቡ (ለማንበብ ብቻ)።',
    lookupPlaceholder: 'ምሳሌ፡ 0911223344 ወይም C-101',
    checkBalance: 'ሂሳብ ፈትሽ',
    lookupNotFound: 'በዚህ ስልክ ቁጥር ወይም መለያ የተመዘገበ ደንበኛ አልተገኘም።',
    readOnlyNotice: 'ለማንበብ ብቻ — የደንበኛ እይታ',
    switchToShopkeeper: 'የባለሱቅ መግቢያ',
    switchToCustomerView: 'የደንበኛ እይታ',
    changePin: 'ባለ 4 አሃዝ ፒን ቀይር',
    currentPin: 'የአሁኑ ፒን',
    newPin: 'አዲስ ባለ 4 አሃዝ ፒን',
    confirmPin: 'አዲሱን ፒን ያረጋግጡ',
    pinMismatch: 'አዲሱ ፒን አይመሳሰልም።',
    pinUpdated: 'ፒን በተሳካ ሁኔታ ተቀይሯል።',
    pinMustBe4Digits: 'ፒን 4 አሃዝ ብቻ መሆን አለበት።',
    shopDetails: 'የሱቅ መረጃ',
    shopName: 'የሱቅ ስም',
    ownerName: 'የባለቤት ስም',
    saved: 'ተቀምጧል',
    clear: 'አጽዳ',

    monthlySummary: 'ወርሃዊ ማጠቃለያ',
    selectMonth: 'ወር ይምረጡ',
    netMonthlyChange: 'የተጨመረ ቀሪ ሂሳብ',
    collectedRate: 'የተሰበሰበ መጠን',
    creditVsPayments: 'ዱቤ እና ክፍያ (ያለፉት 6 ወራት)',
    closedMonths: 'የተዘጉ ወራት መዝገብ',
    noClosedMonths: 'እስካሁን የተዘጋ ወር የለም።',
    monthAlreadyClosed: 'ተዘግቷል',
    closeMonthConfirm: 'ይህን ወር ዘግተው ማጠቃለያውን ማስቀመጥ ይፈልጋሉ?',
    monthClosedSuccess: 'ወሩ ተዘግቶ ተቀምጧል።',
    customerBalances: 'የደንበኞች ቀሪ ሂሳብ',
    outstandingAtClose: 'ቀሪ ሂሳብ',
    transactions: 'ግብይቶች',

    rateUsPrompt: 'ዱቤ ደብተር ለሱቅዎ ምን ያህል ጠቃሚ ነው?',
    rateUsThankYou: 'ደረጃ ስለሰጡን እናመሰግናለን!',
    sendFeedback: 'ኢሜይል ላክ',
    feedbackPlaceholder: 'አስተያየትዎን እዚህ ይጻፉ (አማራጭ)',
    submitRating: 'ደረጃ አስቀምጥ',
    contactDeveloper: 'ገንቢውን ያግኙ',
    aboutBody:
      '«ዱቤ ደብተር» ባለሱቆች እና አነስተኛ ነጋዴዎች የደንበኞቻቸውን የዱቤ ሽያጭ፣ ክፍያ እና ቀሪ ሂሳብ በቀላሉ እና በዘመናዊ መንገድ እንዲመዘግቡ የተዘጋጀ መተግበሪያ ነው። ባለቤት/አበልጻጊ፡- Gazali Yasin Darsa | ስልክ፡- 0910002291 | ኢሜይል፡- gazaaliafar@gmail.com',
    privacyPoints: [
      'የምንሰበስበው መረጃ፡ ይህ መተግበሪያ የእርስዎን እና የደንበኞችዎን ስም፣ ስልክ ቁጥር፣ የተወሰዱ ዕቃዎች ዝርዝር እና የክፍያ መረጃዎችን ብቻ ይመዘግባል።',
      'ደህንነትና ማከማቻ፡ መረጃው በስልክዎ ላይ (Offline) በጥንቃቄ ይቀመጣል። ለሶስተኛ ወገን አይተላለፍም።',
      'የተጠቃሚ ቁጥጥር፡ ሁሉንም የደንበኛ መረጃዎች እና ግብይቶች በማንኛውም ጊዜ ማስተካከል፣ ማውረድ ወይም መሰረዝ ይችላሉ።',
      'ለጥያቄ፡ በ gazaaliafar@gmail.com ወይም 0910002291 ያግኙን።',
    ],
    termsBody:
      '«ዱቤ ደብተር» (Magoyta Daftara) ሲጠቀሙ፣ ባለሱቁ ትክክለኛ መረጃ ለመመዝገብ እና የፒን ቁጥሩን በሚስጥር ለመጠበቅ ይስማማል። ገንቢው (Gazali Yasin Darsa) ይህን መተግበሪያ እንደ መረጃ መመዝገቢያ መሣሪያ ያቀርባል እንጂ በባለሱቅ እና በደንበኛ መካከል ለሚፈጠር አለመግባባት ኃላፊነት አይወስድም።',
    editTransaction: 'ግብይት አስተካክል',
    deleteTransactionConfirm: 'ይህን ግብይት መሰረዝ ይፈልጋሉ?',
    deleteEntry: 'ግብይት ሰርዝ',
    clearAllData: 'ሁሉንም መረጃ አጥፋ',
    clearAllConfirm: 'ሁሉንም ደንበኞች እና ግብይቶች ከዚህ ስልክ ማጥፋት ይፈልጋሉ?',
  },
  aa: {
    appName: 'Magoyta Daftara',
    shopkeeper: 'Dukkaanle',
    customer: 'Maqamiil',
    addCustomer: 'Maqamiil Osos',
    recordItem: 'Duyye Kutbe',
    quantity: 'Manga',
    unit: 'Caddo',
    unitLabels: {
      kg: 'Kiilo',
      liter: 'Liitir',
      gram: 'Giraam',
      piece: 'Loowo',
    },
    priceBirr: 'Mellebi (Birri)',
    recordCredit: 'Magoyta Kutbe',
    recordPayment: 'Mekla Kutbe',
    remainingBalance: 'Raqte Lakqo',
    closeMonth: 'Alsa Alif',
    home: 'Qimbo',
    reports: 'Gabbaaqu',
    setting: 'Massos',
    changeLanguage: 'Afa Korsiis',
    aboutUs: 'Nee Wagittaamal',
    termsAndConditions: 'Madqooqi kee Caaloota',
    privacyPolicy: 'Qellitti Imaana',
    rateUs: 'Caglisa Nee',

    currencyShort: 'Birri',
    totalCredit: 'Magoyta Inkih',
    totalPaid: 'Mekla Inkih',
    customersCount: 'Maqamiilitte',
    activeDebtors: 'Raqte Lakqo Le',
    searchPlaceholder: 'Maqamiil migaq hinnay silki gorrish...',
    all: 'Inkih',
    unpaid: 'Raqte',
    settled: 'Mekle',
    editCustomer: 'Maqamiil Bicsi',
    deleteCustomer: 'Maqamiil Bayis',
    deleteCustomerConfirm: 'Ta maqamiil kee kay kutbe inkih bayissa?',
    customerName: 'Migaq',
    phoneNumber: 'Silki Loowo',
    notes: 'Kutbe',
    itemName: 'Duyye Migaq',
    unitPrice: 'Inki Mellebi (Birri)',
    totalAmount: 'Inkih Mellebi',
    date: 'Ayro',
    save: 'Daaqis',
    cancel: 'Bayis',
    delete: 'Bayis',
    edit: 'Bicsi',
    close: 'Alif',
    back: 'Gac',
    confirm: 'Diggoys',
    credit: 'Magoyta',
    payment: 'Mekla',
    history: 'Kutbe Tarik',
    noCustomersTitle: 'Ku daftara bicsime',
    noCustomersSubtitle: 'Magoyta kee mekla kutbaah naharsi maqamiil osos.',
    noTransactions: 'Kutbe matan.',
    noMatchingCustomers: 'Gorrishih geytimte maqamiil matan.',
    loadSampleData: 'Ceelallo Kutbe Osos',
    statement: 'Gabbaaqu',
    shareWhatsApp: 'WhatsApp',
    shareSms: 'SMS',
    copyStatement: 'Kopi',
    copied: 'Kopiyime',
    printPdf: 'Print / PDF',
    exportCsv: 'CSV Oobis',
    offlineBanner: 'Interneetii maleh — ku silki bagul daaqime.',
    localBackupTitle: 'Oyta Daaqis kee Gacis',
    localBackupHint: 'Ku oyta inkih ta silki bagul raqta. Backup JSON oobis.',
    exportBackup: 'Backup Oobis',
    importBackup: 'Backup Gacis',
    backupRestored: 'Backup gacime.',
    backupError: 'Backup fayil yakriyem maduuda.',
    installApp: 'Appi Oobis',
    installOnIOS: 'iOS bagul oobis',
    iosGuideTitle: 'iPhone / iPad bagul oobis',
    iosGuideStep1: 'Safari bagul Share badis.',
    iosGuideStep2: 'Gubal oobeh Add to Home Screen door.',

    enterPin: 'Dukkaanle PIN culus',
    enterPinSubtitle: 'Ku magoyta daftara fak',
    defaultPinHint: 'Naharsi PIN: 1234 (Massos gubal korsiis)',
    wrongPin: 'PIN faxe mali. Qagitaak gibbat.',
    lockApp: 'Daftara Alif',
    customerLookupTitle: 'Maqamiil Raqte Lakqo Wagit',
    customerLookupSubtitle: 'Raqte lakqo tableh ku silki loowo hinnay ID culus (akriye dibuh).',
    lookupPlaceholder: 'Ceelallo: 0911223344 hinnay C-101',
    checkBalance: 'Lakqo Wagit',
    lookupNotFound: 'Ta silki loowoh maqamiil mageytiminna.',
    readOnlyNotice: 'Akriye dibuh — Maqamiil able',
    switchToShopkeeper: 'Dukkaanle Culus',
    switchToCustomerView: 'Maqamiil Able',
    changePin: '4-Loowo PIN Korsiis',
    currentPin: 'Awayih PIN',
    newPin: 'Qusba 4-Loowo PIN',
    confirmPin: 'Qusba PIN Diggoys',
    pinMismatch: 'Qusba PIN inkih mamassowa.',
    pinUpdated: 'PIN korsime.',
    pinMustBe4Digits: 'PIN 4 loowo yakke.',
    shopDetails: 'Dukkaan Oyta',
    shopName: 'Dukkaan Migaq',
    ownerName: 'Dukkaanle Migaq',
    saved: 'Daaqime',
    clear: 'Saytunis',

    monthlySummary: 'Alsa Gabbaaqu',
    selectMonth: 'Alsa Door',
    netMonthlyChange: 'Osomme Raqte Lakqo',
    collectedRate: 'Mekla Caddo',
    creditVsPayments: 'Magoyta kee Mekla (6 Alsa)',
    closedMonths: 'Alifimte Alsa',
    noClosedMonths: 'Alifimte alsa matan.',
    monthAlreadyClosed: 'Alifime',
    closeMonthConfirm: 'Ta alsa alifeh gabbaaqu daaqissa?',
    monthClosedSuccess: 'Alsa alifimeh daaqime.',
    customerBalances: 'Maqamiilitte Raqte Lakqo',
    outstandingAtClose: 'Raqte Lakqo',
    transactions: 'kutbe',

    rateUsPrompt: 'Magoyta Daftara ku dukkaanih mannaak koo cata?',
    rateUsThankYou: 'Nee caglisteemih gadda gey!',
    sendFeedback: 'Imeeli Rub',
    feedbackPlaceholder: 'Ku mabla ukutub',
    submitRating: 'Caglisa Daaqis',
    contactDeveloper: 'Appi Abba Gey',
    aboutBody:
      '«Magoyta Daftara» dukkaanleelaa kee qusba tellemmo abbaayti sinni maqamiilitteh magoyta, meklaa kee raqte lakqo sahlinuk kutbaanah bicisime appi kinni. Appi Abba: Gazali Yasin Darsa | Silki: 0910002291 | Imeeli: gazaaliafar@gmail.com',
    privacyPoints: [
      'Ta appi ku migaqa, ku maqamiilitteh migaaqitte, silki loowoo kee magoytaa kee meklah oyta dubuh kutba.',
      'Ku oyta ku silki bagul (Offline) daaqimta; aki marah matattaba.',
      'Ku oyta inkih bicsa, oobisa hinnay bayisa wayta waqdi duudda.',
      'Nee gey: gazaaliafar@gmail.com / 0910002291.',
    ],
    termsBody:
      'Magoyta Daftara xoqoysimta waqdi, dukkaanle numma oyta kutbuwaah kay PIN dacrisuuh oggola. Appi abba (Gazali Yasin Darsa) ta appi kutbe duddah yaceemik, dukkaanle kee maqamiil fanal takke kootah maasula mali.',
    editTransaction: 'Kutbe Bicsi',
    deleteTransactionConfirm: 'Ta kutbe bayissa?',
    deleteEntry: 'Kutbe Bayis',
    clearAllData: 'Oyta Inkih Bayis',
    clearAllConfirm: 'Inkih maqamiilitte kee kutbe ta silki baguk bayissa?',
  },
};
