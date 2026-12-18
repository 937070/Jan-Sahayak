/* Jan Sahayak (जन सहायक) — Verified Civic Dataset for Bihar & Sitamarhi */

export const CIVIC_DATA = {
  lastUpdated: "12 Dec 2026",

  districts: {
    Sitamarhi: {
      name: "Sitamarhi",
      state: "Bihar",
      blocks: ["Dumra (Sadar)", "Riga", "Pupri", "Bairgania", "Runnisaidpur", "Belsand", "Sursand"],
      coords: { lat: 26.5945, lng: 85.4906 },
      helpline: "06226-250312"
    },
    Muzaffarpur: {
      name: "Muzaffarpur",
      state: "Bihar",
      blocks: ["Mushahari", "Kanti", "Motipur", "Sakra", "Kurhani"],
      coords: { lat: 26.1197, lng: 85.3910 },
      helpline: "0621-2212004"
    },
    Sheohar: {
      name: "Sheohar",
      state: "Bihar",
      blocks: ["Sheohar Sadar", "Piprahi", "Tariyani", "Dumri Katsari"],
      coords: { lat: 26.5162, lng: 85.2932 },
      helpline: "06222-257201"
    },
    Darbhanga: {
      name: "Darbhanga",
      state: "Bihar",
      blocks: ["Darbhanga Sadar", "Bahadurpur", "Benipur", "Jale"],
      coords: { lat: 26.1542, lng: 85.8918 },
      helpline: "06272-240600"
    },
    Madhubani: {
      name: "Madhubani",
      state: "Bihar",
      blocks: ["Rahika", "Jhanjharpur", "Benipatti", "Jainagar"],
      coords: { lat: 26.3537, lng: 86.0717 },
      helpline: "06276-222201"
    },
    Patna: {
      name: "Patna",
      state: "Bihar",
      blocks: ["Patna Sadar", "Danapur", "Phulwari Sharif", "Bihta"],
      coords: { lat: 25.5941, lng: 85.1376 },
      helpline: "0612-2219810"
    }
  },

  notifications: [
    {
      id: "n1",
      title: "PM Scholarship & Post-Matric Portal Open",
      detail: "Apply online via scholarships.gov.in before 31 Dec 2026.",
      time: "Today • Verified",
      unread: true,
      targetView: "services",
      schemeId: "sch-scholarship"
    },
    {
      id: "n2",
      title: "Sitamarhi e-KYC Camp for PM-KISAN",
      detail: "Visit your nearest Block Office / Vasudha Kendra with Aadhaar.",
      time: "2 days ago • Agriculture Dept",
      unread: true,
      targetView: "offices"
    },
    {
      id: "n3",
      title: "RTPS Bihar: Fast-Track Caste & Income Certificates",
      detail: "10-working-day SLA active on serviceonline.bihar.gov.in.",
      time: "10 Dec 2026 • General Admin",
      unread: true,
      targetView: "services",
      schemeId: "sch-certificates"
    }
  ],

  featuredBanners: [
    {
      id: "fb-1",
      badge: "Latest Scheme",
      title: "PM Scholarship 2026",
      subtitle: "Apply Now for Students • Up to ₹36,000/year assistance",
      ctaText: "Apply Now →",
      icon: "🎓",
      schemeId: "sch-scholarship",
      persona: "Students"
    },
    {
      id: "fb-2",
      badge: "Farmer Direct Benefit",
      title: "PM-KISAN & Krishi Subsidy",
      subtitle: "₹6,000 annual support + 50% seed & diesel subsidy in Bihar",
      ctaText: "Apply Now →",
      icon: "🌾",
      schemeId: "sch-farmer",
      persona: "Farmers"
    },
    {
      id: "fb-3",
      badge: "Youth Enterprise",
      title: "Mukhyamantri Udyami Yojana",
      subtitle: "Up to ₹10 Lakh loan + 50% grant for Bihar entrepreneurs",
      ctaText: "View Details →",
      icon: "🏪",
      schemeId: "sch-business",
      persona: "Business"
    },
    {
      id: "fb-4",
      badge: "Online Citizen Docs",
      title: "RTPS Bihar Certificates",
      subtitle: "Apply from home for Caste, Income & Residence certificates",
      ctaText: "Apply Now →",
      icon: "🪪",
      schemeId: "sch-certificates",
      persona: "Common People"
    }
  ],

  schemes: [
    {
      id: "sch-scholarship",
      title: "Scholarships (PM & Post-Matric)",
      shortDesc: "For SC/ST/OBC & all eligible Bihar students",
      category: "Students",
      tags: ["Education", "DBT", "2026 Open"],
      icon: "🎓",
      ctaLabel: "Apply Now",
      ctaPrimary: true,
      portalName: "PMS Bihar (Post-Matric Scholarship)",
      portalUrl: "https://pmsonline.bihar.gov.in",
      secondaryPortalName: "National Scholarship Portal (NSP)",
      secondaryPortalUrl: "https://scholarships.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Permanent resident (domicile) of Bihar",
        "Enrolled in Class 11, 12, Diploma, UG, PG or recognized technical course",
        "Annual family income within prescribed limit (₹2.5 Lakh–₹3 Lakh depending on category)",
        "Aadhaar-seeded active bank account in student's name"
      ],
      documents: [
        "Aadhaar Card & Residence Certificate (RTPS)",
        "Income & Caste Certificate (issued within 1 year)",
        "Bonafide Certificate & Fee Receipt from institution",
        "Previous exam marksheet & Bank Passbook"
      ],
      steps: [
        "Visit pmsonline.bihar.gov.in (for Bihar Post-Matric) or scholarships.gov.in (for Central PM Scholarship).",
        "Complete One-Time Registration (OTR) / Student Registration using Aadhaar & mobile OTP.",
        "Upload Residence, Income, Caste, and Bonafide certificates.",
        "Submit final form and track verification from your institute and district nodal officer."
      ]
    },
    {
      id: "sch-startup",
      title: "Student Startup Support & Credit Card",
      shortDesc: "Get financial help up to ₹4 Lakh & startup seed fund",
      category: "Students",
      tags: ["Higher Ed", "Startup Bihar", "4% / 0-1% Interest"],
      icon: "🚀",
      ctaLabel: "View Details →",
      ctaPrimary: false,
      portalName: "Bihar Student Credit Card (MNSSBY)",
      portalUrl: "https://www.7nishchay-yuvaupmission.bihar.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Bihar resident who has passed Class 12 (or Class 10 for Polytechnic)",
        "Age 25 years or below at application time (30 for PG)",
        "Admitted to NAAC/NBA/NIRF approved institution"
      ],
      documents: [
        "Aadhaar Card & PAN Card of applicant and co-applicant",
        "Class 10 & 12 Marksheets and Admission Letter",
        "Residence Certificate & 2 passport photos",
        "Institution fee structure & bank passbook"
      ],
      steps: [
        "Register on 7nishchay-yuvaupmission.bihar.gov.in.",
        "Select 'Bihar Student Credit Card Yojana' and fill academic details.",
        "Book appointment at Sitamarhi DRCC (District Registration & Counselling Center).",
        "Verify original documents at DRCC for sanction letter issuance."
      ]
    },
    {
      id: "sch-farmer",
      title: "Farmer Support (PM-KISAN & Krishi)",
      shortDesc: "Schemes for farmers: ₹6,000/yr + seed & irrigation subsidy",
      category: "Farmers",
      tags: ["DBT", "Seeds", "e-KYC Required"],
      icon: "🌾",
      ctaLabel: "Apply Now",
      ctaPrimary: true,
      portalName: "PM-KISAN Official Portal",
      portalUrl: "https://pmkisan.gov.in",
      secondaryPortalName: "DBT Agriculture Bihar",
      secondaryPortalUrl: "https://dbtagriculture.bihar.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Landholding farmer family in Bihar (or sharecropper for Krishi Input schemes)",
        "Valid DBT Farmer Registration ID on dbtagriculture.bihar.gov.in",
        "Completed Aadhaar e-KYC and NPCI bank seeding"
      ],
      documents: [
        "Aadhaar Card linked with mobile number",
        "Land Possession Certificate (LPC) / Khata-Khesra jamabandi",
        "Aadhaar-seeded Bank Account Passbook",
        "Farmer Registration Number (13-digit Bihar DBT ID)"
      ],
      steps: [
        "Generate your 13-digit Farmer Registration at dbtagriculture.bihar.gov.in.",
        "Apply for PM-KISAN or Rabi/Kharif Seed Subsidy under 'Online Application'.",
        "Complete Aadhaar e-KYC via OTP or nearest Vasudha Kendra / Block Agriculture Office.",
        "Check installment & subsidy status using your registration number."
      ]
    },
    {
      id: "sch-business",
      title: "Business Loans & Subsidies",
      shortDesc: "Grow your business with Udyami Yojana & PMEGP",
      category: "Business",
      tags: ["MSME", "Up to ₹10 Lakh", "50% Grant"],
      icon: "💼",
      ctaLabel: "View Details →",
      ctaPrimary: false,
      portalName: "Udyam Registration (Business)",
      portalUrl: "https://udyamregistration.gov.in",
      secondaryPortalName: "JanSamarth Loan Portal",
      secondaryPortalUrl: "https://www.jansamarth.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Permanent resident of Bihar aged 18–50 years",
        "Minimum educational qualification: 10+2 / ITI / Polytechnic / Diploma (for Mudra/PMEGP/Udyami)",
        "Proprietorship, Partnership, or Udyam-registered MSME unit in Bihar"
      ],
      documents: [
        "Residence, Caste & Educational Certificates",
        "Aadhaar Card, PAN Card & Udyam Registration (udyamregistration.gov.in)",
        "Project Report (DPR) for proposed manufacturing/service unit",
        "Current Bank Account statement"
      ],
      steps: [
        "Register your MSME on udyamregistration.gov.in and visit jansamarth.in.",
        "Select Business Activity / PMEGP / Mudra Loan and check subsidy eligibility.",
        "Upload project report and KYC documents.",
        "Submit to your Bihar bank branch / District Industries Centre (DIC) for sanction."
      ]
    },
    {
      id: "sch-pension",
      title: "Pension & Welfare",
      shortDesc: "For senior citizens, widows & differently-abled citizens",
      category: "Common People",
      tags: ["Monthly DBT", "Senior Citizens", "Health"],
      icon: "👴",
      ctaLabel: "Apply Now",
      ctaPrimary: true,
      portalName: "SSPMIS Bihar Social Security Pension Portal",
      portalUrl: "https://www.sspmis.bihar.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Mukhyamantri Vridhjan Pension: Bihar resident aged 60+ years (irrespective of BPL status)",
        "Not receiving any regular government salary or pension",
        "Widow / Divyang pensions available under Laxmibai & Bihar Disability schemes"
      ],
      documents: [
        "Aadhaar Card & Voter ID / Age Proof",
        "Bank Passbook with IFSC code",
        "Consent form for Aadhaar verification",
        "Passport-size photograph"
      ],
      steps: [
        "Visit sspmis.bihar.gov.in or your Block RTPS counter.",
        "Select 'MVPY Online Application' and enter Aadhaar & EPIC details.",
        "Upload signed application form and bank passbook scan.",
        "Track approval via Block Development Officer (BDO) & receive ₹400–₹500/month DBT."
      ]
    },
    {
      id: "sch-certificates",
      title: "Aadhaar / PAN / Certificates (RTPS)",
      shortDesc: "Get your Caste, Income, Residence & Character certificates",
      category: "Common People",
      tags: ["RTPS Bihar", "10-Day SLA", "Online"],
      icon: "🪪",
      ctaLabel: "View Details →",
      ctaPrimary: false,
      portalName: "RTPS Bihar (ServicePlus)",
      portalUrl: "https://serviceonline.bihar.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Any resident of Bihar requiring official Caste, Income, Residence, EWS, or Non-Creamy Layer certificate",
        "Valid mobile number for OTP & PDF certificate download"
      ],
      documents: [
        "Aadhaar Card (or Voter ID / Ration Card)",
        "Self-attested Declaration Form (uploaded online)",
        "Land/Income proof (if applying at SDO/DM level)"
      ],
      steps: [
        "Open serviceonline.bihar.gov.in and choose 'General Administration Department'.",
        "Select Residence, Caste, or Income Certificate at Revenue Officer (RO) level.",
        "Fill Sitamarhi (or your district) Block/Panchayat/Ward details and upload Aadhaar.",
        "Download digitally signed PDF certificate via SMS link after verification."
      ]
    },
    {
      id: "sch-kanya",
      title: "Mukhyamantri Kanya Utthan Yojana",
      shortDesc: "Financial incentive for Bihar girl students up to Graduation",
      category: "Students",
      tags: ["Girl Child", "₹25K–₹50K", "Medhasoft"],
      icon: "📚",
      ctaLabel: "Apply Now",
      ctaPrimary: true,
      portalName: "Bihar 7 Nishchay Youth & Education",
      portalUrl: "https://www.7nishchay-yuvaupmission.bihar.gov.in",
      secondaryPortalName: "National Scholarship Portal (NSP)",
      secondaryPortalUrl: "https://scholarships.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Unmarried girl resident of Bihar passing 10+2 (₹25,000) or Graduation (₹50,000)",
        "Result declared by Bihar School Examination Board or recognized Bihar University"
      ],
      documents: [
        "Aadhaar Card & Residence Certificate",
        "12th / Graduation Marksheet & Registration Number",
        "Student's own Aadhaar-linked Bank Account"
      ],
      steps: [
        "Visit 7nishchay-yuvaupmission.bihar.gov.in (or scholarships.gov.in for NSP schemes).",
        "Verify university/board roll number and mobile OTP.",
        "Confirm bank details and submit application before deadline."
      ]
    },
    {
      id: "sch-ration",
      title: "Ration Card & e-PDS Bihar",
      shortDesc: "New ration card, member addition & subsidized food grains",
      category: "Common People",
      tags: ["Food Security", "e-PDS", "NFSA"],
      icon: "🍚",
      ctaLabel: "View Details →",
      ctaPrimary: false,
      portalName: "ePDS Bihar (Ration Card)",
      portalUrl: "https://epds.bihar.gov.in",
      secondaryPortalName: "Bihar Lok Shikayat (Grievance)",
      secondaryPortalUrl: "https://lokshikayat.bihar.gov.in",
      lastVerified: "18 Dec 2026",
      eligibility: [
        "Eligible household resident of Bihar not owning four-wheeler/govt job above threshold",
        "Aadhaar seeded for all family members"
      ],
      documents: [
        "Aadhaar cards of all family members",
        "Residence & Income Certificate (RTPS)",
        "Bank Passbook of Head of Family (eldest woman)",
        "Family group photograph & signed Form-Ka"
      ],
      steps: [
        "Visit epds.bihar.gov.in (or serviceonline.bihar.gov.in) and log in via Jan Parichay.",
        "Click 'Apply for New Ration Card' or 'Correction/Addition'.",
        "Upload family Aadhaar, RTPS certificates, and submit to SDO office."
      ]
    }
  ],

  complaintCategories: [
    {
      id: "police",
      title: "Police / Law & Order / Cyber Fraud",
      subtitle: "Law & Order, FIR delay, Cyber fraud, Women safety",
      icon: "🚔",
      department: "Bihar Police / District SP Office & Local Thana (SHO)",
      portalName: "Bihar Police Citizen Portal",
      portalUrl: "https://police.bihar.gov.in/",
      secondaryPortalName: "National Cyber Crime Portal",
      secondaryPortalUrl: "https://cybercrime.gov.in/",
      trackingUrl: "https://cybercrime.gov.in/",
      slaDays: "24 hrs – 7 days",
      helplines: [
        { label: "Emergency Police / Dial 112", number: "112" },
        { label: "Cyber Fraud Helpline", number: "1930" },
        { label: "Women Helpline", number: "181" }
      ],
      steps: [
        "Open Bihar Police Portal (police.bihar.gov.in) or National Cyber Crime Portal (cybercrime.gov.in) for online financial/cyber fraud.",
        "Register or sign in using your active 10-digit mobile number and OTP verification.",
        "Select your District, Local Thana (Police Station), describe the incident clearly, and upload screenshots, transaction IDs, or supporting proof.",
        "Submit and save your Acknowledgement / Complaint Reference ID to track action status on the portal."
      ],
      documentsRequired: [
        "Aadhaar Card or Government Photo ID",
        "10-digit mobile number for OTP & SMS updates",
        "Incident date, time, location & Thana name",
        "Transaction ID / UTR, screenshots, or written complaint copy (for cyber fraud or FIR)"
      ],
      escalationOfficer: "Superintendent of Police (SP) / IG Tirhut Range",
      escalationNote:
        "If local Thana (SHO) does not register an FIR or take action within the SLA, meet the Superintendent of Police (SP) during Jan Sunwai or submit a formal grievance on Bihar Lok Shikayat (lokshikayat.bihar.gov.in).",
      lastVerified: "18 Dec 2026"
    },
    {
      id: "agriculture",
      title: "Agriculture / Seed Shop",
      subtitle: "Fake seeds, fertilizer overpricing, Krishi subsidy issue",
      icon: "🌱",
      department: "Department of Agriculture, Bihar & District Agriculture Office (DAO)",
      portalName: "DBT Agriculture Bihar Portal",
      portalUrl: "https://dbtagriculture.bihar.gov.in/",
      secondaryPortalName: "Bihar Public Grievance Redressal",
      secondaryPortalUrl: "https://lokshikayat.bihar.gov.in/",
      trackingUrl: "https://lokshikayat.bihar.gov.in/",
      slaDays: "7 working days",
      helplines: [
        { label: "Kisan Call Center", number: "1800-180-1551" },
        { label: "Bihar Lok Shikayat", number: "1800-345-6284" }
      ],
      steps: [
        "Open DBT Agriculture Bihar (dbtagriculture.bihar.gov.in) or Bihar Public Grievance Redressal (lokshikayat.bihar.gov.in).",
        "Sign in with your 13-digit DBT Farmer Registration ID or mobile OTP.",
        "Enter shop/dealer name, Panchayat/Block, issue details (overpricing, fake seeds, or pending subsidy), and upload bill/photo evidence.",
        "Note down your Grievance / Application Reference ID to track inspection & resolution status."
      ],
      documentsRequired: [
        "13-digit Bihar DBT Farmer Registration Number",
        "Aadhaar Card & active mobile number",
        "Seed/Fertilizer purchase bill, batch packet photo, or shop license name",
        "Bank passbook / LPC details (if complaining about subsidy DBT delay)"
      ],
      escalationOfficer: "District Agriculture Officer (DAO) / Sub-Divisional Lok Shikayat Officer",
      escalationNote:
        "If your seed/subsidy complaint is unresolved after 7 working days, escalate with your bill and reference number to the District Agriculture Officer (DAO) or file a first appeal on lokshikayat.bihar.gov.in.",
      lastVerified: "18 Dec 2026"
    },
    {
      id: "block",
      title: "Block Office / RTPS / Land Mutation",
      subtitle: "BDO / CO delay, RTPS certificate pending, Land mutation",
      icon: "🏛️",
      department: "Block Development Officer (BDO) / Circle Officer (CO) & General Admin",
      portalName: "Bihar Lok Shikayat Nivaran Portal",
      portalUrl: "https://lokshikayat.bihar.gov.in/",
      secondaryPortalName: "RTPS / ServicePlus Bihar",
      secondaryPortalUrl: "https://serviceonline.bihar.gov.in/",
      trackingUrl: "https://lokshikayat.bihar.gov.in/",
      slaDays: "15 working days",
      helplines: [
        { label: "Bihar Lok Shikayat Toll-Free", number: "1800-345-6284" }
      ],
      steps: [
        "First check your RTPS application status on serviceonline.bihar.gov.in using your Application Reference Number.",
        "If the 10-working-day SLA has passed, open Bihar Lok Shikayat (lokshikayat.bihar.gov.in) and log in via mobile OTP.",
        "Select your District & Block Office (BDO/CO), mention your RTPS/Mutation application number, and upload the acknowledgement slip.",
        "Save the Lok Shikayat Complaint ID for scheduled hearing date and status tracking."
      ],
      documentsRequired: [
        "RTPS Acknowledgement Slip / Application Number (e.g., BRCCO/2026/...)",
        "Aadhaar Card & active mobile number",
        "Land Jamabandi / Khata-Khesra receipt (for Circle Officer / mutation delays)",
        "Copy of earlier application or fee receipt"
      ],
      escalationOfficer: "Sub-Divisional Public Grievance Redressal Officer (SDPGRO) / District Magistrate",
      escalationNote:
        "Under the Bihar Right to Public Grievance Redressal Act, if the BDO/CO does not resolve your grievance within SLA, file a 1st Appeal before the Appellate Authority / District Magistrate via lokshikayat.bihar.gov.in.",
      lastVerified: "18 Dec 2026"
    },
    {
      id: "ration",
      title: "Ration / Public Distribution (PDS)",
      subtitle: "PDS dealer less weight, denial of grain, Ration card hold",
      icon: "🧺",
      department: "Food & Consumer Protection Dept & District Supply Officer (DSO)",
      portalName: "ePDS Bihar Portal",
      portalUrl: "https://epds.bihar.gov.in/",
      secondaryPortalName: "Bihar Lok Shikayat Portal",
      secondaryPortalUrl: "https://lokshikayat.bihar.gov.in/",
      trackingUrl: "https://lokshikayat.bihar.gov.in/",
      slaDays: "7–10 working days",
      helplines: [
        { label: "PDS Food Helpline (Toll-Free)", number: "1967" },
        { label: "Bihar Lok Shikayat", number: "1800-345-6284" }
      ],
      steps: [
        "Call Toll-Free 1967 or open ePDS Bihar (epds.bihar.gov.in) / Bihar Lok Shikayat (lokshikayat.bihar.gov.in).",
        "Register with your mobile number and select 'Food & Consumer Protection Department'.",
        "Enter your Ration Card Number, PDS Dealer Name/Shop ID, Block, and issue (short weight, denial of ration, or card pending).",
        "Submit and keep your Complaint ID safe to track District Supply Officer (DSO) inspection."
      ],
      documentsRequired: [
        "Ration Card Number (NFSA / PHH / AAY)",
        "Aadhaar Card of Head of Family & active mobile number",
        "PDS Dealer Name / Shop License Number & Block",
        "PoS machine receipt or photo/video proof (if short-weighed or overcharged)"
      ],
      escalationOfficer: "District Supply Officer (DSO) / Sub-Divisional Officer (SDO)",
      escalationNote:
        "If the Block Supply Inspector does not act within 10 days, escalate directly to the District Supply Officer (DSO) at the Collectorate or lodge an appeal on lokshikayat.bihar.gov.in.",
      lastVerified: "18 Dec 2026"
    },
    {
      id: "banking",
      title: "Banking / Other Government Service",
      subtitle: "DBT failure, unauthorized charges, Scholarship/Pension hold",
      icon: "🏦",
      department: "Reserve Bank of India (CMS) / Lead District Manager & CPGRAMS",
      portalName: "RBI Complaint Management System (CMS)",
      portalUrl: "https://cms.rbi.org.in/",
      secondaryPortalName: "CPGRAMS Central Grievance Portal",
      secondaryPortalUrl: "https://pgportal.gov.in/",
      trackingUrl: "https://cms.rbi.org.in/",
      slaDays: "15–30 working days",
      helplines: [
        { label: "RBI Ombudsman Helpline", number: "14448" },
        { label: "National Consumer Helpline", number: "1915" }
      ],
      steps: [
        "First file a written complaint with your bank branch (or check DBT status). If unresolved for 30 days or urgent, open RBI CMS (cms.rbi.org.in) or CPGRAMS (pgportal.gov.in) for central scheme DBT.",
        "Log in using mobile OTP / CAPTCHA and select 'File a Complaint'.",
        "Choose your Bank / Government Ministry, enter account/transaction details, and upload bank passbook or DBT failure screenshot.",
        "Save the Complaint Tracking Number generated by RBI CMS or CPGRAMS to monitor resolution."
      ],
      documentsRequired: [
        "Bank Passbook / Account Number & IFSC Code",
        "Aadhaar-NPCI seeding status or DBT Transaction Reference",
        "Copy/screenshot of earlier complaint filed with Bank / Department",
        "Active mobile number & email ID for official updates"
      ],
      escalationOfficer: "RBI Banking Ombudsman / District Magistrate (DM) Public Grievance Cell",
      escalationNote:
        "For banking disputes unresolved after 30 days, RBI Integrated Ombudsman (cms.rbi.org.in / 14448) provides free escalation. For central DBT/pension issues, escalate via CPGRAMS (pgportal.gov.in).",
      lastVerified: "18 Dec 2026"
    }
  ],

  sampleComplaints: [
    {
      id: "BIH-STM-2026-41082",
      category: "Block Office",
      department: "Block Development Officer (BDO), Dumra",
      citizenName: "Rajesh Kumar",
      block: "Dumra (Sadar), Sitamarhi",
      summary: "Income certificate RTPS application pending beyond 10 working days.",
      status: "In Progress — Assigned to Revenue Officer",
      submittedOn: "09 Dec 2026",
      steps: [
        { label: "Complaint Registered on Jan Sahayak", time: "09 Dec 2026, 10:15 AM" },
        { label: "Routed to Dumra Block RTPS Nodal Desk", time: "09 Dec 2026, 11:02 AM" },
        { label: "Assigned to Revenue Officer for verification", time: "11 Dec 2026, 02:40 PM" }
      ]
    },
    {
      id: "BIH-STM-2026-39214",
      category: "Ration / Public Distribution",
      department: "District Supply Officer (DSO), Sitamarhi",
      citizenName: "Sunita Devi",
      block: "Riga, Sitamarhi",
      summary: "PDS dealer closed shop during distribution hours and short-weighed 2 kg grain.",
      status: "Action Initiated — Block Supply Inspector Notified",
      submittedOn: "06 Dec 2026",
      steps: [
        { label: "Grievance Logged & Acknowledged", time: "06 Dec 2026, 04:10 PM" },
        { label: "Forwarded to Block Supply Officer, Riga", time: "07 Dec 2026, 10:00 AM" },
        { label: "Show-cause notice issued to PDS shop", time: "10 Dec 2026, 03:25 PM" }
      ]
    }
  ],

  publicOffices: [
    {
      id: "off-stm-police-1",
      district: "Sitamarhi",
      type: "Police Station",
      name: "Sitamarhi Town Police Station / SHO",
      officer: "SHO Sitamarhi Sadar",
      address: "Station Road, Near Gandhi Maidan, Sitamarhi - 843302",
      phone: "06226-250100",
      mobile: "+91 94318 22501",
      hours: "24x7 Emergency & Citizen Help Desk",
      distanceKm: "1.2 km",
      lat: 26.5956,
      lng: 85.4892
    },
    {
      id: "off-stm-block-1",
      district: "Sitamarhi",
      type: "Block Office",
      name: "Dumra Block Office / BDO Sitamarhi",
      officer: "Block Development Officer (BDO)",
      address: "Dumra Block Campus, Near Collectorate, Sitamarhi - 843301",
      phone: "06226-252340",
      mobile: "+91 94310 48215",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "2.4 km",
      lat: 26.5782,
      lng: 85.5121
    },
    {
      id: "off-stm-desk-1",
      district: "Sitamarhi",
      type: "Others",
      name: "District Help Desk & Lok Shikayat Kendra",
      officer: "District Public Grievance Cell",
      address: "Collectorate Campus, Dumra, Sitamarhi - 843301",
      phone: "06226-250312",
      mobile: "+91 1800 345 6284",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "2.6 km",
      lat: 26.5764,
      lng: 85.5150
    },
    {
      id: "off-stm-police-2",
      district: "Sitamarhi",
      type: "Police Station",
      name: "Dumra Police Station / Mahila Help Desk",
      officer: "SHO Dumra Thana",
      address: "Shankar Chowk, Dumra, Sitamarhi - 843301",
      phone: "06226-252100",
      mobile: "+91 94318 22514",
      hours: "24x7 Emergency & Women Help Desk",
      distanceKm: "2.9 km",
      lat: 26.5721,
      lng: 85.5189
    },
    {
      id: "off-stm-block-2",
      district: "Sitamarhi",
      type: "Block Office",
      name: "Riga Block Office & Krishi Kendra",
      officer: "BDO & Block Agriculture Officer",
      address: "Riga Sugar Mill Road, Riga, Sitamarhi - 843327",
      phone: "06226-274110",
      mobile: "+91 94312 65109",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "8.1 km",
      lat: 26.6481,
      lng: 85.4420
    },
    {
      id: "off-stm-desk-2",
      district: "Sitamarhi",
      type: "Others",
      name: "DRCC & RTPS Citizen Center Sitamarhi",
      officer: "Nodal Officer (Student Credit Card & RTPS)",
      address: "DRCC Bhawan, Shanti Nagar, Dumra, Sitamarhi - 843301",
      phone: "06226-253488",
      mobile: "+91 99340 11842",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "3.1 km",
      lat: 26.5810,
      lng: 85.5074
    },
    /* Additional Bihar District Offices for dynamic District Switcher */
    {
      id: "off-muz-1",
      district: "Muzaffarpur",
      type: "Police Station",
      name: "Muzaffarpur Town Police Station / SHO",
      officer: "SHO Town Thana",
      address: "Saraiyaganj Tower, Muzaffarpur - 842001",
      phone: "0621-2240100",
      mobile: "+91 94318 22401",
      hours: "24x7 Help Desk",
      distanceKm: "1.5 km",
      lat: 26.1219,
      lng: 85.3905
    },
    {
      id: "off-muz-2",
      district: "Muzaffarpur",
      type: "Block Office",
      name: "Mushahari Block Office / BDO",
      officer: "BDO Mushahari",
      address: "Mushahari Farm, Muzaffarpur - 842001",
      phone: "0621-2264102",
      mobile: "+91 94310 55410",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "4.2 km",
      lat: 26.1080,
      lng: 85.4240
    },
    {
      id: "off-muz-3",
      district: "Muzaffarpur",
      type: "Others",
      name: "Muzaffarpur Collectorate Help Desk",
      officer: "District Lok Shikayat Office",
      address: "Company Bagh, Muzaffarpur - 842001",
      phone: "0621-2212004",
      mobile: "+91 1800 345 6284",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "2.0 km",
      lat: 26.1245,
      lng: 85.3831
    },
    {
      id: "off-shv-1",
      district: "Sheohar",
      type: "Police Station",
      name: "Sheohar Town Police Station / SHO",
      officer: "SHO Sheohar",
      address: "Zero Mile Road, Sheohar - 843329",
      phone: "06222-257100",
      mobile: "+91 94318 22530",
      hours: "24x7 Help Desk",
      distanceKm: "1.0 km",
      lat: 26.5150,
      lng: 85.2910
    },
    {
      id: "off-shv-2",
      district: "Sheohar",
      type: "Block Office",
      name: "Sheohar Sadar Block Office / BDO",
      officer: "BDO Sheohar",
      address: "Block Parisar, Sheohar - 843329",
      phone: "06222-257201",
      mobile: "+91 94310 61209",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "1.6 km",
      lat: 26.5175,
      lng: 85.2950
    },
    {
      id: "off-dar-1",
      district: "Darbhanga",
      type: "Police Station",
      name: "Laheriasarai Police Station / SHO",
      officer: "SHO Laheriasarai",
      address: "Near Collectorate Chowk, Darbhanga - 846001",
      phone: "06272-240100",
      mobile: "+91 94318 22601",
      hours: "24x7 Help Desk",
      distanceKm: "1.4 km",
      lat: 26.1228,
      lng: 85.8992
    },
    {
      id: "off-dar-2",
      district: "Darbhanga",
      type: "Block Office",
      name: "Darbhanga Sadar Block Office / BDO",
      officer: "BDO Sadar",
      address: "Kadirabad, Darbhanga - 846004",
      phone: "06272-240600",
      mobile: "+91 94310 72110",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "3.1 km",
      lat: 26.1610,
      lng: 85.8950
    },
    {
      id: "off-mad-1",
      district: "Madhubani",
      type: "Police Station",
      name: "Madhubani Town Police Station / SHO",
      officer: "SHO Town Thana",
      address: "Station Chowk, Madhubani - 847211",
      phone: "06276-222100",
      mobile: "+91 94318 22701",
      hours: "24x7 Help Desk",
      distanceKm: "1.1 km",
      lat: 26.3489,
      lng: 86.0715
    },
    {
      id: "off-mad-2",
      district: "Madhubani",
      type: "Block Office",
      name: "Rahika Block Office / BDO",
      officer: "BDO Rahika",
      address: "Rahika Block Campus, Madhubani - 847238",
      phone: "06276-222201",
      mobile: "+91 94310 81203",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "3.7 km",
      lat: 26.3578,
      lng: 86.0389
    },
    {
      id: "off-pat-1",
      district: "Patna",
      type: "Police Station",
      name: "Kotwali Police Station / SHO Patna",
      officer: "SHO Kotwali",
      address: "Budh Marg, Near Dakbungalow, Patna - 800001",
      phone: "0612-2221100",
      mobile: "+91 94318 22100",
      hours: "24x7 Help Desk",
      distanceKm: "1.2 km",
      lat: 25.6114,
      lng: 85.1345
    },
    {
      id: "off-pat-2",
      district: "Patna",
      type: "Others",
      name: "Patna Collectorate & Lok Shikayat Desk",
      officer: "District Grievance Redressal Officer",
      address: "Gandhi Maidan North, Patna - 800001",
      phone: "0612-2219810",
      mobile: "+91 1800 345 6284",
      hours: "Mon–Sat • 10:00 AM – 5:00 PM",
      distanceKm: "1.8 km",
      lat: 25.6186,
      lng: 85.1419
    }
  ],

  aiKnowledgeBase: [
    {
      id: "scholarships",
      phrases: ["pm scholarship", "post matric", "post-matric", "kanya utthan", "scholarship eligibility", "sc/st scholarship", "obc scholarship"],
      keywords: ["scholarship", "scholarships", "nsp", "stipend", "tuition", "fellowship", "merit", "sc/st", "obc", "ews", "छात्रवृत्ति"],
      intro: "Yes, Bihar students may qualify for Post-Matric, Central Sector, and PM Scholarships (family income limit ₹2.5 Lakh–₹3 Lakh depending on category):",
      steps: "Register on pmsonline.bihar.gov.in (or scholarships.gov.in for Central PM Scholarship), complete registration using Aadhaar, and upload your institute bonafide & RTPS certificates.",
      documents: "Aadhaar Card, Residence & Caste Certificate (RTPS), Income Certificate, Fee Receipt, Bonafide & Bank Passbook.",
      portalLabel: "PMS Bihar (Post-Matric Scholarship)",
      portalUrl: "https://pmsonline.bihar.gov.in",
      secondaryPortalLabel: "National Scholarship Portal (NSP)",
      secondaryPortalUrl: "https://scholarships.gov.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "certificates_documents",
      phrases: ["caste certificate", "income certificate", "residence certificate", "domicile certificate", "character certificate", "birth certificate", "pan card", "aadhaar card", "non creamy layer", "rtps bihar"],
      keywords: ["caste", "income", "residence", "domicile", "certificate", "certificates", "rtps", "serviceplus", "aadhaar", "aadhar", "pan", "ncl", "character", "document", "documents", "जाति", "आय", "निवास"],
      intro: "You can apply online from home for Caste, Income, Residence, EWS, and Character certificates in Bihar with a 10-working-day SLA:",
      steps: "Open serviceonline.bihar.gov.in → General Administration Dept → Select Certificate at Revenue Officer (RO) level → Choose your District, Block & Panchayat/Ward → Upload Aadhaar & submit.",
      documents: "Aadhaar Card (or Voter ID), Self-attested Declaration Form (PDF), and an active mobile number for OTP & digital certificate PDF download.",
      portalLabel: "RTPS Bihar (ServicePlus)",
      portalUrl: "https://serviceonline.bihar.gov.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "farmers_agriculture",
      phrases: ["pm kisan", "pm-kisan", "seed subsidy", "crop insurance", "fasal bima", "diesel subsidy", "farmer registration", "dbt agriculture"],
      keywords: ["farmer", "farmers", "kisan", "pm-kisan", "seed", "seeds", "fertilizer", "urea", "crop", "insurance", "irrigation", "agriculture", "krishi", "lpc", "jamabandi", "ekyc", "e-kyc", "किसान", "खाद", "बीज", "फसल"],
      intro: "Bihar farmers can receive ₹6,000/year under PM-KISAN plus 50% Rabi/Kharif seed, diesel, and crop insurance subsidies via DBT Agriculture:",
      steps: "Check PM-KISAN status on pmkisan.gov.in and generate your 13-digit Farmer Registration ID at dbtagriculture.bihar.gov.in to apply for Bihar seed/diesel subsidies.",
      documents: "Aadhaar Card linked with mobile, Land Possession Certificate (LPC / Jamabandi), 13-digit DBT Farmer ID, and NPCI/Aadhaar-seeded Bank Passbook.",
      portalLabel: "PM-KISAN Official Portal",
      portalUrl: "https://pmkisan.gov.in",
      secondaryPortalLabel: "DBT Agriculture Bihar",
      secondaryPortalUrl: "https://dbtagriculture.bihar.gov.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "student_credit_card",
      phrases: ["student credit card", "bihar student credit card", "education loan", "higher education loan", "7 nishchay"],
      keywords: ["drcc", "7nishchay", "education", "college", "polytechnic", "engineering", "btech"],
      intro: "Under Bihar Student Credit Card Yojana (7 Nishchay), Class 12 pass Bihar students can get up to ₹4 Lakh education loan at 0%–4% simple interest:",
      steps: "Register on 7nishchay-yuvaupmission.bihar.gov.in, submit course & fee details, and visit your District Registration & Counselling Center (DRCC) for original document verification.",
      documents: "Aadhaar & PAN of student/co-applicant, Class 10 & 12 Marksheets, Admission Letter, Fee Structure, Residence Certificate, and Bank Passbook.",
      portalLabel: "Bihar Student Credit Card (MNSSBY)",
      portalUrl: "https://www.7nishchay-yuvaupmission.bihar.gov.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "business_startups",
      phrases: ["mudra loan", "business loan", "udyog aadhaar", "udyam registration", "bihar startup", "startup policy", "pmegp loan", "udyami yojana"],
      keywords: ["business", "startup", "startups", "mudra", "udyam", "udyog", "udyami", "msme", "pmegp", "gst", "loan", "loans", "entrepreneur", "enterprise", "vyapar", "उद्यमी", "व्यापार"],
      intro: "Bihar entrepreneurs and startups can register free on Udyam Registration and apply for Mudra, PMEGP, and MSME loans via JanSamarth:",
      steps: "Complete free MSME registration on udyamregistration.gov.in, then visit jansamarth.in to check subsidy eligibility, upload your Project Report (DPR), and submit to your bank/DIC.",
      documents: "Aadhaar Card, PAN Card, Residence & Caste Certificate, Udyam Registration Certificate, Project Report (DPR), and Current Bank Account Statement.",
      portalLabel: "Udyam Registration (Business)",
      portalUrl: "https://udyamregistration.gov.in",
      secondaryPortalLabel: "JanSamarth Loan Portal",
      secondaryPortalUrl: "https://www.jansamarth.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "ration_pds",
      phrases: ["ration card", "smart pds", "pds dealer", "food grain", "add member", "new ration"],
      keywords: ["ration", "pds", "epds", "smartpds", "dealer", "grain", "wheat", "rice", "nfsa", "राशन", "कोटा"],
      intro: "Bihar families can check Ration Card details, member additions, and food grain entitlements via ePDS Bihar:",
      steps: "Open epds.bihar.gov.in for Ration Card & RCMS checks, or file PDS dealer complaints on lokshikayat.bihar.gov.in (Toll-Free: 1967).",
      documents: "Aadhaar Cards of all family members, RTPS Residence & Income Certificate, Bank Passbook of eldest woman (Head of Family), and Family Photo.",
      portalLabel: "ePDS Bihar (Ration Card)",
      portalUrl: "https://epds.bihar.gov.in",
      secondaryPortalLabel: "Bihar Lok Shikayat (Grievance)",
      secondaryPortalUrl: "https://lokshikayat.bihar.gov.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "pension_welfare",
      phrases: ["old age pension", "widow pension", "disability pension", "senior citizen", "vridhjan pension", "social security"],
      keywords: ["pension", "vridhjan", "senior", "widow", "vidhwa", "disability", "divyang", "viklang", "ayushman", "welfare", "sspmis", "पेंशन", "वृद्धा"],
      intro: "Bihar senior citizens (60+), widows, and differently-abled residents receive ₹400–₹500/month via DBT under SSPMIS Bihar social security pensions:",
      steps: "Apply online at sspmis.bihar.gov.in (or your Block RTPS counter) under MVPY / Social Security Pension, complete Aadhaar verification, and track BDO sanction.",
      documents: "Aadhaar Card, Voter ID / Age Proof (60+ for Vridhjan), Aadhaar-seeded Bank Passbook, Disability/Death Certificate (if applicable), and Photo.",
      portalLabel: "SSPMIS Bihar Pension Portal",
      portalUrl: "https://www.sspmis.bihar.gov.in",
      verifiedDate: "18 Dec 2026"
    },
    {
      id: "police_complaints",
      phrases: ["file fir", "register fir", "police station", "cyber crime", "jan shikayat", "lok shikayat", "track complaint", "file complaint", "register complaint", "block office"],
      keywords: ["complaint", "complaints", "grievance", "fir", "police", "thana", "sho", "cyber", "fraud", "112", "bdo", "lok", "shikayat", "escalate", "track", "tracking", "शिकायत", "थाना", "पुलिस"],
      intro: "You can file Police / Cyber Fraud reports or escalate delayed Block, Ration, and government service issues on official portals:",
      steps: "For emergencies dial 112 (1930 for cyber fraud) or open police.bihar.gov.in / cybercrime.gov.in. For Block, RTPS, or civic complaints, file on lokshikayat.bihar.gov.in or pgportal.gov.in.",
      documents: "Aadhaar / Photo ID, 10-digit Mobile Number, District & Block/Thana name, incident details, and any RTPS/Ration/Transaction reference.",
      portalLabel: "Bihar Police Official Portal",
      portalUrl: "https://police.bihar.gov.in",
      secondaryPortalLabel: "National Cyber Crime Portal",
      secondaryPortalUrl: "https://cybercrime.gov.in",
      verifiedDate: "18 Dec 2026"
    }
  ]
};
