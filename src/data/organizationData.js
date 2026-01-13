// Organization and Position Master Data
// TODO: Move this to database for admin management

export const ORGANIZATIONS = {
  committees: {
    label: 'Committees / समित्या',
    options: [
      { value: 'mpcc', label_en: 'Maharashtra Pradesh Congress Committee (MPCC)', label_mr: 'महाराष्ट्र प्रदेश कॉंग्रेस कमिटी' },
      { value: 'dcc', label_en: 'District Congress Committee (DCC)', label_mr: 'जिल्हा कॉंग्रेस कमिटी' },
      { value: 'bcc', label_en: 'Block Congress Committee (BCC)', label_mr: 'ब्लॉक कॉंग्रेस कमिटी' }
    ]
  },
  frontals: {
    label: 'Frontals / आघाड्या',
    options: [
      { value: 'mahila_congress', label_en: 'All India Mahila Congress', label_mr: 'अखिल भारतीय महिला कॉंग्रेस' },
      { value: 'youth_congress', label_en: 'Maharashtra Youth Congress', label_mr: 'महाराष्ट्र प्रदेश युवक कॉंग्रेस' },
      { value: 'nsui', label_en: 'NSUI', label_mr: 'एन एस यू आय' }
    ]
  },
  departments: {
    label: 'Departments / विभाग',
    options: [
      { value: 'research', label_en: 'Research', label_mr: 'संशोधन' },
      { value: 'training', label_en: 'Training', label_mr: 'प्रशिक्षण' },
      { value: 'economics', label_en: 'Economics', label_mr: 'अर्थशास्त्र' },
      { value: 'employment', label_en: 'Employment', label_mr: 'रोजगार' },
      { value: 'social_media', label_en: 'Social Media', label_mr: 'सोशल मीडिया' }
    ]
  },
  cells: {
    label: 'Cells / प्रकोष्ठ',
    options: [
      { value: 'minorities', label_en: 'Minorities', label_mr: 'अल्पसंख्याक' },
      { value: 'scheduled_castes', label_en: 'Scheduled Castes', label_mr: 'अनुसूचित जाती' },
      { value: 'adivasi_congress', label_en: 'Adivasi Congress', label_mr: 'आदिवासी कॉंग्रेस' },
      { value: 'other_backward_classes', label_en: 'Other Backward Classes', label_mr: 'इतर मागासवर्गीय' }
    ]
  }
};

export const POSITIONS = [
  { value: 'president', label_en: 'President', label_mr: 'अध्यक्ष' },
  { value: 'working_president', label_en: 'Working President', label_mr: 'कार्यकारी अध्यक्ष' },
  { value: 'senior_vice_president', label_en: 'Senior Vice President', label_mr: 'वरिष्ठ उपाध्यक्ष' },
  { value: 'vice_president', label_en: 'Vice President', label_mr: 'उपाध्यक्ष' },
  { value: 'senior_spokesperson', label_en: 'Senior Spokesperson', label_mr: 'वरिष्ठ प्रवक्ता' },
  { value: 'general_secretary', label_en: 'General Secretary', label_mr: 'सरचिटणीस' },
  { value: 'secretary', label_en: 'Secretary', label_mr: 'सचिव' },
  { value: 'media_coordinator', label_en: 'Media Coordinator', label_mr: 'माध्यम समन्वयक' },
  { value: 'spokesperson', label_en: 'Spokesperson', label_mr: 'प्रवक्ता' },
  { value: 'media_panelist', label_en: 'Media Panelist', label_mr: 'माध्यम पॅनलिस्ट' },
  { value: 'district_incharge', label_en: 'District In-charge', label_mr: 'जिल्हा प्रभारी' },
  { value: 'assembly_incharge', label_en: 'Assembly In-charge', label_mr: 'विधानसभा प्रभारी' },
  { value: 'treasurer', label_en: 'Treasurer', label_mr: 'कोषाध्यक्ष/ खजिनदार' },
  { value: 'co_treasurer', label_en: 'Co-Treasurer', label_mr: 'सह-कोषाध्यक्ष/ सह-खजिनदार' },
  { value: 'organizer', label_en: 'Organizer', label_mr: 'संघटक' },
  { value: 'member', label_en: 'Member', label_mr: 'सदस्य' },
  { value: 'special_invitee', label_en: 'Special Invitee', label_mr: 'विशेष निमंत्रित' },
  { value: 'office_general_secretary', label_en: 'Office General Secretary', label_mr: 'कार्यालय सरचिटणीस' },
  { value: 'office_secretary', label_en: 'Office Secretary', label_mr: 'कार्यालय सचिव' }
];

export const INDIAN_STATES = [
  { value: 'andhra_pradesh', label: 'Andhra Pradesh' },
  { value: 'arunachal_pradesh', label: 'Arunachal Pradesh' },
  { value: 'assam', label: 'Assam' },
  { value: 'bihar', label: 'Bihar' },
  { value: 'chhattisgarh', label: 'Chhattisgarh' },
  { value: 'goa', label: 'Goa' },
  { value: 'gujarat', label: 'Gujarat' },
  { value: 'haryana', label: 'Haryana' },
  { value: 'himachal_pradesh', label: 'Himachal Pradesh' },
  { value: 'jharkhand', label: 'Jharkhand' },
  { value: 'karnataka', label: 'Karnataka' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'madhya_pradesh', label: 'Madhya Pradesh' },
  { value: 'maharashtra', label: 'Maharashtra' },
  { value: 'manipur', label: 'Manipur' },
  { value: 'meghalaya', label: 'Meghalaya' },
  { value: 'mizoram', label: 'Mizoram' },
  { value: 'nagaland', label: 'Nagaland' },
  { value: 'odisha', label: 'Odisha' },
  { value: 'punjab', label: 'Punjab' },
  { value: 'rajasthan', label: 'Rajasthan' },
  { value: 'sikkim', label: 'Sikkim' },
  { value: 'tamil_nadu', label: 'Tamil Nadu' },
  { value: 'telangana', label: 'Telangana' },
  { value: 'tripura', label: 'Tripura' },
  { value: 'uttar_pradesh', label: 'Uttar Pradesh' },
  { value: 'uttarakhand', label: 'Uttarakhand' },
  { value: 'west_bengal', label: 'West Bengal' },
  // Union Territories
  { value: 'andaman_nicobar', label: 'Andaman and Nicobar Islands' },
  { value: 'chandigarh', label: 'Chandigarh' },
  { value: 'dadra_nagar_haveli_daman_diu', label: 'Dadra and Nagar Haveli and Daman and Diu' },
  { value: 'delhi', label: 'Delhi' },
  { value: 'jammu_kashmir', label: 'Jammu and Kashmir' },
  { value: 'ladakh', label: 'Ladakh' },
  { value: 'lakshadweep', label: 'Lakshadweep' },
  { value: 'puducherry', label: 'Puducherry' }
];

// Sample districts - In production, this should come from an API based on selected state
export const MAHARASHTRA_DISTRICTS = [
  'Ahmednagar', 'Akola', 'Amravati', 'Aurangabad', 'Beed', 'Bhandara', 'Buldhana',
  'Chandrapur', 'Dhule', 'Gadchiroli', 'Gondia', 'Hingoli', 'Jalgaon', 'Jalna',
  'Kolhapur', 'Latur', 'Mumbai City', 'Mumbai Suburban', 'Nagpur', 'Nanded',
  'Nandurbar', 'Nashik', 'Osmanabad', 'Palghar', 'Parbhani', 'Pune', 'Raigad',
  'Ratnagiri', 'Sangli', 'Satara', 'Sindhudurg', 'Solapur', 'Thane', 'Wardha',
  'Washim', 'Yavatmal'
];

