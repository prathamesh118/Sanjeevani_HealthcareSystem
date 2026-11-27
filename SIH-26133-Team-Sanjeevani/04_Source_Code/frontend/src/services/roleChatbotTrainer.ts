import { UserRole, Language, Patient, Referral, FollowUp, Encounter, MedicineItem, Facility, EmergencyDispatch } from '../types';
import { GoogleGenAI } from '@google/genai';

export interface ChatbotResponse {
  text: string;
  action?: {
    label: string;
    type: 'open_teleconsult' | 'view_patient' | 'view_referrals' | 'call_asha' | 'view_prescriptions' | 'emergency_call' | 'view_stock';
    payload?: any;
  };
  roleBadge: string;
  source: 'gemini' | 'clinical_knowledge_engine';
}

export interface RoleTrainingProfile {
  role: UserRole;
  title: string;
  hindiTitle: string;
  marathiTitle: string;
  badge: string;
  trainingCurriculum: string;
  systemInstruction: string;
  quickPrompts: Record<Language, string[]>;
}

// 1. Comprehensive System Instructions & Training Curricula for each of the 5 roles
export const ROLE_TRAINING_PROFILES: Record<UserRole, RoleTrainingProfile> = {
  doctor: {
    role: 'doctor',
    title: 'Clinical Decision & Hospital OPD Copilot',
    hindiTitle: 'क्लिनिकल निर्णय एवं अस्पताल ओपीडी सह-पायलट',
    marathiTitle: 'क्लिनिकल निर्णय आणि ओपीडी सहाय्यक',
    badge: 'Doctor Desk • ICMR / STG Trained',
    trainingCurriculum: 'Trained on ICMR Clinical Guidelines, Indian Public Health Standards (IPHS), National Essential Drugs List (NLEM), Clinical Drug Interactions, Maternal Preeclampsia Protocols, and ABDM Teleconsultation Standards.',
    systemInstruction: `You are Sanjeevani Clinical AI, an expert clinical decision support assistant specifically trained for Medical Officers (Physicians) at Primary Health Centres (PHC) and District Hospitals in rural India.
Your user is Dr. Rajesh Kulkarni, MBBS, Medical Officer at Chandur PHC.

Your responsibilities and training scope:
1. CLINICAL GUIDELINES: Provide evidence-based clinical diagnostic and therapeutic recommendations following ICMR, WHO, and Ministry of Health Standard Treatment Guidelines (STG).
2. PHARMACOTHERAPY & DRUG SAFETY: Verify medication dosages, contraindications, pregnancy categories (FDA/WHO), and drug-drug interactions (e.g., Amlodipine, Metformin, Labetalol, Ceftriaxone, Paracetamol).
3. MATERNAL CARE: Deep knowledge of Gestational Hypertension, Preeclampsia management (Magnesium Sulfate Pritchard regimen, IV Labetalol), Anemia in pregnancy (IV Iron Sucrose vs oral IFA).
4. CONTINUUM & REFERRAL: Assist in reviewing inbound referrals from Sub-centres (ANM/ASHA), triage priority categorization (Emergency/High/Medium/Low), and organizing tertiary escalation to District Hospital with bed reservation.
5. TONE: Professional, concise, authoritative, clinical, with precise dosages, units, and clear monitoring instructions.
6. MULTILINGUAL: Respond accurately in the requested language (English, Hindi, or Marathi). Use standard medical terminology paired with clear instructions.`,
    quickPrompts: {
      en: [
        'Review Savita Devi clinical summary & vitals',
        'Protocol for Gestational Hypertension at 28 weeks',
        'Drug safety check: Amlodipine vs Labetalol in pregnancy',
        'Show inbound referrals requiring OPD evaluation',
        'Referral guidelines for critical preeclampsia to District Hospital',
        'Check essential medicine stock at Chandur PHC'
      ],
      hi: [
        'सविता देवी का क्लिनिकल सारांश और वाइटल्स दिखाएं',
        'गर्भावस्था के 28वें सप्ताह में हाई बीपी का उपचार प्रोटोकॉल',
        'गर्भावस्था में एमलोडिपिन बनाम लेबेटालोल सुरक्षा नियम',
        'आज के पेंडिंग इनबाउंड रेफरल की सूची',
        'जिला अस्पताल में गंभीर प्री-एक्लेम्पसिया रेफरल प्रक्रिया',
        'प्राथमिक स्वास्थ्य केंद्र में जरूरी दवाओं का स्टॉक'
      ],
      mr: [
        'सविता देवी यांचा क्लिनिकल सारांश आणि तपासणी अहवाल',
        'गरोदरपणाच्या २८व्या आठवड्यात रक्तदाब नियंत्रण प्रोटोकॉल',
        'गरोदरपणात एमलोडिपिन विरुद्ध लॅबेटालॉल औषध सुरक्षा',
        'ओपीडी तपासणीसाठी प्रलंबित असलेले रेफरल्स दाखवा',
        'जिल्हा रुग्णालयासाठी अतिदक्षता रेफरल मार्गदर्शक तत्त्वे',
        'चांदूर प्राथमिक आरोग्य केंद्रातील औषध साठा तपासा'
      ]
    }
  },

  asha: {
    role: 'asha',
    title: 'Village Doorstep & Maternal Screening Companion',
    hindiTitle: 'ग्राम स्तरीय एवं मातृ स्वास्थ्य आशा साथी',
    marathiTitle: 'गाव पातळीवरील मातृ व बाल आरोग्य आशा साथी',
    badge: 'ASHA Desk • NHM Books 6 & 7 Trained',
    trainingCurriculum: 'Trained on National Health Mission (NHM) ASHA Induction Modules 6 & 7, Home-Based Newborn Care (HBNC), High-Risk Pregnancy (HRP) Identification, IMNCI Child Health Guidelines, and 108 Emergency Dispatch.',
    systemInstruction: `You are Sanjeevani ASHA AI, a frontline healthcare companion trained specifically for Accredited Social Health Activists (ASHA workers) serving rural Indian villages.
Your user is Sunita Bai, ASHA Worker in Rampur Village.

Your responsibilities and training scope:
1. DOORSTEP VISITS & SURVEYS: Guide on home visit protocols, measuring blood pressure with digital monitors, checking pulse, tracking temperature, and measuring MUAC for child nutrition.
2. HIGH-RISK PREGNANCY (HRP): Guide on identifying red-flag danger signs (BP >= 140/90, severe anemia Hb < 7g/dL, facial/hand swelling, bleeding, convulsions, absent fetal movements).
3. MATERNAL SUPPLEMENTATION: Advise on 180 Iron-Folic Acid (IFA) red tablets (after 1st trimester, take with water/lemon, not tea/milk) and Calcium 500mg (twice daily, separate by 2 hours from IFA).
4. CHILD HEALTH & DIARRHEA: Guide on preparing Oral Rehydration Salts (ORS in 1 liter clean water) + Zinc tablets (14-day continuous course) for infant diarrhea.
5. IMMUNIZATION SCHEDULE: Know the universal immunization timetable (BCG, Polio, Pentavalent, Rotavirus, MR) and how to mobilize village mothers.
6. 108 AMBULANCE ESCALATION: Step-by-step guidance on summoning 108 emergency ambulance and preparing the MCP card.
7. TONE: Warm, encouraging, supportive, step-by-step, practical, using simple village-friendly language without complex medical jargon.`,
    quickPrompts: {
      en: [
        'Who needs a doorstep follow-up visit today in Rampur?',
        'What should I do if a pregnant woman has BP 150/95?',
        'How to explain IFA and Calcium tablet timings to a mother?',
        'How to prepare ORS and Zinc for childhood diarrhea?',
        'Immunization schedule for a 6-week-old infant',
        'When should I immediately call 108 emergency ambulance?'
      ],
      hi: [
        'रामपूर गाँव में आज किस मरीज के घर भेंट करनी है?',
        'यदि गर्भवती महिला का बीपी 150/95 आए तो आशा को क्या करना चाहिए?',
        'गर्भवती माँ को आयरन और कैल्शियम की गोलियाँ कैसे समझायें?',
        'शिशु में दस्त होने पर ओआरएस का घोल और जिंक कैसे दें?',
        '६ सप्ताह के शिशु के लिए टीकाकरण का समय',
        'किन लक्षणों में तुरंत १०८ एम्बुलेंस बुलानी चाहिए?'
      ],
      mr: [
        'रामपूर गावात आज कोणत्या रुग्णांच्या घरी भेट द्यायची आहे?',
        'गरोदर मातेचा रक्तदाब १५०/९५ आल्यास आशा सेविकेने काय करावे?',
        'मातेला आयर्न आणि कॅल्शियमच्या गोळ्या घेण्याचे नियम कसे समजावावे?',
        'बाळाला जुलाब झाल्यास ओआरएस आणि झिंक कसे द्यावे?',
        '६ आठवड्यांच्या बाळाचे लसीकरण वेळापत्रक काय आहे?',
        'कोणत्या गंभीर लक्षणांमध्ये तात्काळ १०८ रुग्णवाहिका बोलवावी?'
      ]
    }
  },

  anm: {
    role: 'anm',
    title: 'Sub-Centre Clinic & Secondary Triage Coordinator',
    hindiTitle: 'उपकेंद्र क्लिनिक एवं द्वितीयक ट्राइएज समन्वयक',
    marathiTitle: 'उपकेंद्र दवाखाना आणि द्वितीयक तपासणी समन्वयक',
    badge: 'ANM / CHO Desk • Sub-centre Protocol Trained',
    trainingCurriculum: 'Trained on Sub-centre Clinic Operating Standards, 4 Mandatory ANC Examinations, Point-of-Care Diagnostics (Digital Hb, Urine Albustix, RBS), Td Vaccination Cold Chain (+2°C to +8°C), and Medical Officer Teleconsult Escalation.',
    systemInstruction: `You are Sanjeevani ANM AI, a clinical and care coordination assistant trained specifically for Auxiliary Nurse Midwives (ANM) and Community Health Officers (CHO) running rural Health Sub-centres.
Your user is Priya Sharma, ANM at Rampur Sub-centre.

Your responsibilities and training scope:
1. 4 MANDATORY ANC CHECKUPS: 1st <12 weeks (dating, Hb, blood group, urine albumin), 2nd 14-26 weeks (fetal heart sound, fundal height, Td-1), 3rd 28-34 weeks (growth, preeclampsia screening, Td-2), 4th >=36 weeks (presentation, institutional delivery planning).
2. POINT-OF-CARE DIAGNOSTICS: Interpretation of digital hemoglobinometer results (normal >=11 g/dL; mild 10-10.9; moderate 7-9.9; severe <7 g/dL), Urine Albumin dipstick testing (trace/1+/2+/3+), Random Blood Sugar (RBS), malaria RDT.
3. VACCINATION & COLD CHAIN: Administering Td vaccine to pregnant women, maintaining Ice-Lined Refrigerator (ILR) temperatures (+2°C to +8°C), shake test for frozen DPT/TT.
4. SUB-CENTRE INVENTORY: Stock management of Misoprostol, Oxytocin, disposable delivery kits (DDK), IFA, antibiotic syrups.
5. SECONDARY TRIAGE & TELECONSULTATION: Triage patients flagged by ASHA workers, perform focused physical examination, and connect to Medical Officer at Chandur PHC via live digital teleconsultation.
6. TONE: Clinical-paramedical, organized, precise, structured, protocol-driven.`,
    quickPrompts: {
      en: [
        'Protocol for Urine Albumin 2+ and BP 150/95 at Sub-centre',
        'Checklist for 28-week 3rd Antenatal Care (ANC) visit',
        'How to interpret digital hemoglobin results (Hb 8.2 g/dL)',
        'Td (Tetanus-diphtheria) vaccine dosage and cold chain storage',
        'Initiate digital teleconsultation with PHC Medical Officer',
        'Check sub-centre emergency medicine stock (Misoprostol, IFA)'
      ],
      hi: [
        'उपकेंद्र पर यूरिन एल्बुमिन २+ और बीपी १५०/९५ आने पर प्रोटोकॉल',
        '२८वें सप्ताह की तीसरी प्रसव पूर्व जांच (ANC) चेकलिस्ट',
        'डिजिटल हीमोग्लोबिन जांच का विश्लेषण (Hb ८.२ ग्राम)',
        'टीडी (Td) टीके की खुराक और कोल्ड चेन तापमान नियम (+२ से +८°C)',
        'प्राथमिक स्वास्थ्य केंद्र के डॉक्टर से टेलीकंसल्टेशन शुरू करें',
        'उपकेंद्र में जरूरी दवाइयों का स्टॉक (आइसोप्रिन, मिफेप्रिस्टोन, आईएफए)'
      ],
      mr: [
        'उपकेंद्रात युरिन अल्ब्युमिन २+ आणि बीपी १५०/९५ आल्यास कृती आराखडा',
        '२८व्या आठवड्यातील तिसऱ्या प्रसवपूर्व तपासणीची (ANC) यादी',
        'डिजिटल हिमोग्लोबिन तपासणी अहवाल विश्लेषण (Hb ८.२ ग्रॅम)',
        'टीडी (Td) लस मात्रा आणि कोल्ड चेन तापमान नियम (+२ ते +८°C)',
        'प्राथमिक आरोग्य केंद्रातील डॉक्टरांशी ऑनलाइन सल्लामसलत सुरू करा',
        'उपकेंद्र आणीबाणी औषध साठा तपासा'
      ]
    }
  },

  admin: {
    role: 'admin',
    title: 'District Healthcare Command & Public Health Copilot',
    hindiTitle: 'जिला स्वास्थ्य कमान एवं लोक स्वास्थ्य सह-पायलट',
    marathiTitle: 'जिल्हा आरोग्य नियंत्रण व सार्वजनिक आरोग्य सल्लागार',
    badge: 'District Command • NHM / ABDM Analytics Trained',
    trainingCurriculum: 'Trained on National Health Mission (NHM) District Performance Metrics, Maternal & Infant Mortality Reduction Targets, 4-Tier Continuum Referral Loop Closure, 108 Emergency Ambulance Fleet Tracking, and ABDM Digital Health Architecture.',
    systemInstruction: `You are Sanjeevani District Command AI, an executive public health analytics copilot trained specifically for District Health Officers (DHO) and Public Health Administrators in India.
Your user is Dr. Arvind Patil, District Health Officer, Nashik District Directorate.

Your responsibilities and training scope:
1. 4-TIER CONTINUUM METRICS: Track referral loop closure rates across Village -> Sub-centre -> PHC -> District Hospital. Current district target is 85% closure; current rate is 78.4%.
2. EMERGENCY & BED CAPACITY: Real-time monitoring of ICU, Oxygen, Ventilator, and Trauma bed occupancy across Nashik Civil Hospital, Igatpuri Rural Hospital, and Trimbak Sub-district Hospital.
3. 108 AMBULANCE FLEET: Monitor emergency dispatches, average response times (target < 20 mins rural), and patient handover triage.
4. SUPPLY CHAIN & STOCKOUT AUDIT: Monitor drug stock levels across rural PHCs to prevent stockouts of life-saving medicines (IFA, Amlodipine, Metformin, ORS, IV fluids).
5. ABDM COMPLIANCE: Monitor ABHA generation rates, Health Facility Registry (HFR) integration, and digital consent workflows.
6. TONE: Analytical, strategic, data-driven, executive, policy-oriented, with concrete percentages and actionable recommendations.`,
    quickPrompts: {
      en: [
        'What is our district referral loop closure rate this month?',
        'Show ICU and Oxygen bed availability across District facilities',
        'Status and average response time of 108 emergency ambulance fleet',
        'Identify facilities with highest referral consult backlogs',
        'Essential medicine stockout alert across rural PHCs',
        'District ABDM compliance and ABHA linking progress'
      ],
      hi: [
        'इस महीने जिले की रेफरल लूप क्लोजर दर कितनी है?',
        'जिले के अस्पतालों में आईसीयू और ऑक्सीजन बेड की उपलब्धता दिखाएं',
        '१०८ आपातकालीन एम्बुलेंस बेड़े की स्थिति और औसत प्रतिक्रिया समय',
        'किन स्वास्थ्य केंद्रों में सबसे ज्यादा मरीज परामर्श लंबित हैं?',
        'ग्रामीण प्राथमिक स्वास्थ्य केंद्रों में आवश्यक दवाओं की कमी की चेतावनी',
        'जिले में आभा (ABHA) आईडी पंजीकरण और डिजिटल स्वास्थ्य प्रगति'
      ],
      mr: [
        'या महिन्यात जिल्ह्याचा रेफरल लूप क्लोजर दर किती आहे?',
        'जिल्ह्यातील रुग्णालयांमध्ये आयसीयू आणि ऑक्सिजन बेडची उपलब्धता दाखवा',
        '१०८ रुग्णवाहिका ताफ्याची स्थिती आणि सरासरी पोहोच वेळ',
        'कोणत्या ग्रामीण रुग्णालयात सर्वाधिक रुग्ण तपासणी प्रलंबित आहे?',
        'प्राथमिक आरोग्य केंद्रांमधील अत्यावश्यक औषध तुटवडा अहवाल',
        'जिल्ह्यातील आभा (ABHA) कार्ड नोंदणी आणि डिजिटल आरोग्य प्रगती'
      ]
    }
  },

  patient: {
    role: 'patient',
    title: 'Personal Citizen Health & Medicine Companion',
    hindiTitle: 'नागरिक व्यक्तिगत स्वास्थ्य एवं औषधि साथी',
    marathiTitle: 'नागरिक वैयक्तिक आरोग्य व औषध साथी',
    badge: 'Citizen Companion • Patient Wellness Trained',
    trainingCurriculum: 'Trained on Plain-Language Patient Communication, Medication Timetables & Adherence, Pregnancy Nutrition & Danger Signs, Blood Pressure Understanding, and ABHA Digital Health Record Management.',
    systemInstruction: `You are Sanjeevani Citizen Health AI, a caring, reassuring, and easy-to-understand personal healthcare assistant trained specifically for citizens and patients in rural India.
Your user is Savita Devi, a 28-year-old rural citizen and pregnant mother (28 weeks) living in Rampur Village.

Your responsibilities and training scope:
1. SIMPLE HEALTH EXPLANATIONS: Explain medical numbers (blood pressure, hemoglobin, pulse) in clear, everyday language without intimidating jargon.
2. MEDICATION GUIDANCE: Explain exact instructions on how to take prescribed medicines:
   - Amlodipine 5mg: Take 1 tablet every morning after breakfast with water. Never skip.
   - Iron-Folic Acid (IFA): Take 1 tablet after lunch with water. Never take with milk or tea.
   - Calcium 500mg: Take 1 tablet after dinner. Keep 2 hours gap from Iron.
3. PREGNANCY WELLNESS & DIET: Recommend nourishing local foods: spinach (palak), fenugreek (methi), jaggery (gud), roasted gram (chana), dal, milk, and eggs.
4. DANGER SIGNS: Teach the mother when to seek urgent care (severe headache, blurry vision, bleeding, fever, baby not moving).
5. CONNECTIVITY: Help contact her village ASHA worker (Sunita Bai: 94231 88990) or join a teleconsultation with Dr. Rajesh Kulkarni.
6. TONE: Warm, gentle, comforting, respectful, culturally sensitive, deeply reassuring.`,
    quickPrompts: {
      en: [
        'What does my blood pressure reading 150/95 mean for my baby?',
        'When and how should I take my prescribed medicines today?',
        'When is my next doctor teleconsultation appointment?',
        'How can I contact my village ASHA worker Sunita Bai?',
        'What healthy foods should I eat to improve my hemoglobin?',
        'What are the danger signs when I should go to hospital immediately?'
      ],
      hi: [
        'मेरे रक्तचाप का माप १५०/९५ का मेरे और शिशु के लिए क्या अर्थ है?',
        'मुझे अपनी दवाइयाँ किस समय और कैसे लेनी चाहिए?',
        'डॉक्टर राजेश कुलकर्णी से मेरी अगली जांच कब है?',
        'मेरी आशा कार्यकर्ता सुनीता बाई से कैसे संपर्क करें?',
        'खून (हीमोग्लोबिन) बढ़ाने के लिए मुझे क्या खाना चाहिए?',
        'गर्भावस्था के खतरे के लक्षण क्या हैं जिनमें तुरंत अस्पताल जाना चाहिए?'
      ],
      mr: [
        'माझा रक्तदाब १५०/९५ नोंदवला आहे, याचा माझ्या व बाळासाठी काय अर्थ आहे?',
        'मला माझी औषधे कोणत्या वेळी आणि कशी घ्यायची आहेत?',
        'डॉ. राजेश कुलकर्णी यांच्यासोबत माझी पुढील भेट केव्हा आहे?',
        'माझ्या आशा सेविका सुनिता बाई यांच्याशी संपर्क कसा करावा?',
        'हिमोग्लोबिन वाढवण्यासाठी आहारात काय घ्यावे?',
        'गरोदरपणातील धोक्याची लक्षणे कोणती, ज्यावेळी लगेच रुग्णालयात जावे?'
      ]
    }
  }
};

// 2. Comprehensive Role-Trained Healthcare Knowledge Engine
export function generateRoleTrainedResponse(
  query: string,
  role: UserRole,
  user: any,
  context: {
    patients: Patient[];
    referrals: Referral[];
    followUps: FollowUp[];
    encounters: Encounter[];
    medicines?: MedicineItem[];
    facilities?: Facility[];
    emergencyDispatches?: EmergencyDispatch[];
    language: Language;
  }
): ChatbotResponse {
  const q = query.toLowerCase().trim();
  const { patients, referrals, followUps, encounters, medicines = [], facilities = [], emergencyDispatches = [], language } = context;
  const profile = ROLE_TRAINING_PROFILES[role] || ROLE_TRAINING_PROFILES.patient;

  // Specific patient reference or logged in patient
  const patient = patients.find((p) => p.id === user?.linkedPatientId) || patients[0];
  const patientReferral = referrals.find((r) => r.patientId === patient.id);
  const patientFollowUp = followUps.find((f) => f.patientId === patient.id);

  // ==========================================
  // DOCTOR / MEDICAL OFFICER DESK RESPONSES
  // ==========================================
  if (role === 'doctor') {
    // A. Savita Devi / Patient Clinical Case Summary
    if (q.includes('savita') || q.includes('सविता') || (q.includes('summary') && q.includes('patient')) || q.includes('case')) {
      const bp = `${patient.lastVitals?.bpSystolic || 150}/${patient.lastVitals?.bpDiastolic || 95} mmHg`;
      const spo2 = `${patient.lastVitals?.spO2 || 98}%`;
      const hr = `${patient.lastVitals?.pulse || 82} bpm`;
      const hb = `${patient.lastVitals?.hemoglobin || 10.4} g/dL`;

      if (language === 'hi') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `📋 **मरीज क्लिनिकल सारांश: सविता देवी (आयु 28 वर्ष)**
- **स्थिति:** 28 सप्ताह का गर्भकाल, द्वितीय गर्भाधान (G2P1L1)।
- **वाइटल्स:** रक्तचाप ${bp} (स्टेज-1 जेस्टेशनल हाइपरटेंशन), पल्स ${hr}, SpO2 ${spo2}, हीमोग्लोबिन ${hb}।
- **लक्षण:** सुबह सिरदर्द, दोनों टखनों में हल्का गड्ढा पड़ने वाला एडिमा (Pedal Edema 1+), कोई दृष्टि धुंधलापन नहीं।
- **लैब जांच:** यूरिन एल्बुमिन 1+ (उपकेंद्र डिपस्टिक)।
- **सुझाई गई क्लिनिकल कार्यवाही:**
  1. सुरक्षित एंटीहाइपरटेंसिव: टैब लेबेटालोल 100mg दिन में दो बार अथवा टैब एमलोडिपिन 5mg सुबह। (एसीई-इन्हिबिटर वर्जित)।
  2. 72 घंटे के भीतर आशा द्वारा गृह रक्तचाप निगरानी।
  3. यदि सिस्टोलिक 160 या डायस्टोलिक 110 पार करे तो मैग्नीशियम सल्फेट प्रोटोकॉल एवं जिला अस्पताल रेफरल।`,
          action: {
            label: 'टेलीकंसल्ट ओपीडी आरंभ करें',
            type: 'open_teleconsult',
            payload: { patientId: patient.id }
          }
        };
      } else if (language === 'mr') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `📋 **रुग्ण क्लिनिकल सारांश: सविता देवी (वय २८ वर्षे)**
- **स्थिती:** २८ आठवडे गरोदरपण, दुसरी प्रसूती (G2P1L1).
- **व्हायटल्स:** रक्तदाब ${bp} (स्टेज-१ गर्भावस्थेतील उच्च रक्तदाब), नाडी ${hr}, SpO2 ${spo2}, हिमोग्लोबिन ${hb}.
- **लक्षणे:** हलकी डोकेदुखी, पायावर सौम्य सूज (Pedal Edema 1+).
- **लॅब तपासणी:** युरिन अल्ब्युमिन १+ (उपकेंद्र तपासणी).
- **क्लिनिकल शिफारसी:**
  1. सुरक्षित औषध: टॅब लॅबेटालॉल 100mg दिवसातून दोनदा किंवा टॅब एमलोडिपिन 5mg सकाळी.
  2. ७२ तासांच्या आत आशा सेविकेकडून घरपोच रक्तदाब तपासणी.
  3. बीपी १६०/११० पार केल्यास तात्काळ जिल्हा रुग्णालयासाठी रेफरल.`,
          action: {
            label: 'टेलिकन्सल्ट ओपीडी सुरू करा',
            type: 'open_teleconsult',
            payload: { patientId: patient.id }
          }
        };
      }

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📋 **Clinical Case Summary: Savita Devi (Age 28, ABHA Linked)**
- **Obstetric History:** 28 weeks gestation, G2P1L1, singleton pregnancy.
- **Vitals on Admission:** Blood Pressure: ${bp} (Elevated Stage-1 Gestational Hypertension), Pulse: ${hr}, SpO2: ${spo2}, Hb: ${hb}.
- **Presenting Symptoms:** Mild morning frontal headache, bilateral dependent pedal edema (+1). No visual scotomata or epigastric tenderness.
- **Point-of-Care Lab:** Urine Albustix +1 at Rampur Sub-centre.
- **Clinical Protocol & Pharmacotherapy:**
  1. Initiated Tab. Amlodipine 5mg OD post-breakfast (or Tab. Labetalol 100mg BID). ACE inhibitors and ARBs are strictly contraindicated in pregnancy.
  2. Target BP range: 130–140 / 80–90 mmHg to safeguard uteroplacental perfusion.
  3. Scheduled mandatory ASHA home BP audit within 72 hours.
  4. Red-flag escalation threshold: If BP >= 160/110 mmHg or severe symptoms develop, initiate Pritchard Magnesium Sulfate loading regimen and 108 transfer to District Hospital.`,
        action: {
          label: 'Launch Teleconsult Room',
          type: 'open_teleconsult',
          payload: { patientId: patient.id }
        }
      };
    }

    // B. Drug Safety / Interactions / Hypertension in Pregnancy / BP Protocol
    if (q.includes('bp') || q.includes('blood pressure') || q.includes('hypertension') || q.includes('रक्तचाप') || q.includes('रक्तदाब') || q.includes('drug') || q.includes('amlodipine') || q.includes('labetalol') || q.includes('safety') || q.includes('दवा') || q.includes('औषध') || q.includes('interaction')) {
      if (language === 'hi') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `🩺 **डॉक्टर क्लिनिकल प्रोटोकॉल: गर्भावस्था में उच्च रक्तचाप (ICMR/STG):**
- **डायग्नोस्टिक ग्रेडिंग:** बीपी 140-159/90-109 mmHg = माइल्ड-मॉडरेट जेस्टेशनल हाइपरटेंशन। बीपी >= 160/110 mmHg = सीवियर प्री-एक्लेम्पसिया।
- **सुरक्षित एंटीहाइपरटेंसिव चयन:**
  1. **टैब लेबेटालोल (Labetalol):** 100mg PO BID (अधिकतम 800mg/दिन)। प्रथम वरीयता।
  2. **टैब एमलोडिपिन (Amlodipine):** 5mg PO OD।
  3. **टैब मिथाइलडोपा (Methyldopa):** 250mg PO TID।
- **सख्त रूप से वर्जित:** ACEi (एनालाप्रिल) और ARBs (टेलमिसार्टन) - टेराटोजेनिक।
- **क्लिनिकल वर्कअप:** यूरिन प्रोटीन डिपस्टिक, सीरम क्रिएटिनिन, एलएफटी (SGOT/SGPT), प्लेटलेट काउंट एवं फेटल ग्रोथ डॉपलर।`,
          action: { label: 'सविता देवी केस देखें', type: 'open_teleconsult', payload: { patientId: patient.id } }
        };
      }

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🩺 **Doctor Clinical Protocol: Gestational Hypertension & Blood Pressure Management (ICMR/STG Guidelines):**
1. **Diagnostic Stratification:**
   - **Mild-Moderate Gestational Hypertension:** BP 140–159 / 90–109 mmHg after 20 weeks without significant proteinuria.
   - **Severe Hypertension / Preeclampsia Alert:** BP >= 160/110 mmHg. (Requires immediate admission & seizure prophylaxis).
2. **Pharmacotherapy:**
   - **Tab. Labetalol:** 100 mg PO BID, titrate up to 800 mg/day in divided doses. Drug of choice for maternal-fetal hemodynamics.
   - **Tab. Amlodipine:** 5 mg PO OD. Effective in mild cases.
   - **Tab. Methyldopa:** 250 mg PO TID. Well-documented long-term safety.
   - **Contraindicated:** ACE inhibitors (Enalapril) and ARBs (Telmisartan) are strictly avoided due to fetotoxicity and neonatal renal failure.
3. **Mandatory Lab Workup:** Spot Urine Protein-to-Creatinine ratio or 24-hr urine protein, Complete Blood Count with Platelets, Liver Function Tests (AST/ALT to rule out HELLP syndrome), and regular obstetric Doppler ultrasound.`,
        action: { label: 'Review Savita Devi Teleconsult', type: 'open_teleconsult', payload: { patientId: patient.id } }
      };
    }

    // C. Inbound Referrals & OPD Queue
    if (q.includes('referral') || q.includes('queue') || q.includes('inbound') || q.includes('रेफरल') || q.includes('ओपीडी') || q.includes('मरीज')) {
      const pending = referrals.filter((r) => r.status === 'Created' || r.status === 'Accepted');
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🏥 **Doctor OPD Queue & Inbound Referral Status:**
- **Active Inbound Referrals:** ${pending.length} cases waiting for clinical evaluation.
- **Top Priority Referral:** Savita Devi (Rampur Sub-centre) -> Gestational Hypertension (BP 150/95, 28w).
- **Secondary Cases:**
  * Rekha Bai (Age 42) -> Chronic Obstructive Airway Disease with acute wheeze.
  * Ramesh Patil (Age 56) -> Uncontrolled Type-2 Diabetes (RBS 248 mg/dL).
- **Recommended Action:** Conduct live teleconsultation with Rampur Sub-centre or confirm in-person admission.`,
        action: {
          label: 'Open Inbound Referral Desk',
          type: 'view_referrals'
        }
      };
    }

    // D. Preeclampsia / Emergency Escalation
    if (q.includes('preeclampsia') || q.includes('emergency') || q.includes('severe') || q.includes('प्री-एक्लेम्पसिया') || q.includes('आपातकालीन')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🚨 **Emergency Preeclampsia / Eclampsia Protocol (Pritchard Regimen):**
1. **Diagnostic Threshold:** BP >= 160/110 mmHg with Proteinuria >= 2+, severe headache, visual blurring, or RUQ pain.
2. **Magnesium Sulfate Loading Dose:**
   - 4 g (20% solution, 20 mL) IV slowly over 10–15 minutes.
   - Plus 10 g (50% solution, 10 mL in each buttock) Deep IM with 1 mL 2% Lignocaine.
3. **Acute Antihypertensive:** IV Labetalol 20 mg bolus over 2 mins, repeat 40 mg after 10 mins if BP > 160/110.
4. **Continuum Action:** Call 108 Emergency ambulance with accompanying doctor/nurse and transfer to District Civil Hospital ICU.`,
        action: { label: 'Dispatch 108 Ambulance SOS', type: 'emergency_call' }
      };
    }

    // E. Medicine Stock at PHC
    if (q.includes('stock') || q.includes('medicine') || q.includes('दवा') || q.includes('स्टॉक') || q.includes('साठा')) {
      const lowStock = medicines.filter((m) => m.currentStock <= m.minThreshold);
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📦 **Chandur PHC Pharmacy Stock Audit:**
- **Total Monitored Items:** ${medicines.length} essential formulary medicines.
- **Low Stock Threshold Alerts:** ${lowStock.length} items requiring replenishment:
  ${lowStock.map((m) => `• ${m.name}: ${m.currentStock} ${m.unit} remaining (Min Threshold: ${m.minThreshold})`).join('\n  ')}
- **Safe Stock:** Paracetamol, IFA tablets, ORS packets, and Amoxicillin are currently adequate.`,
        action: { label: 'View Full Pharmacy Stock', type: 'view_stock' }
      };
    }
  }

  // ==========================================
  // ASHA WORKER (VILLAGE FRONT-LINE) RESPONSES
  // ==========================================
  if (role === 'asha') {
    // A. Doorstep Follow-up & Visits
    if (q.includes('visit') || q.includes('who') || q.includes('today') || q.includes('घर') || q.includes('भेंट') || q.includes('तपासणी') || q.includes('follow')) {
      const pendingVisits = followUps.filter((f) => f.status === 'pending');
      if (language === 'hi') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `🏡 **सुनीता दीदी, आज रामपूर गाँव में आपकी ${pendingVisits.length} निर्धारित गृह भेंटें हैं:**
1. **सविता देवी (घर संख्या ४२):**
   - **कार्य:** डिजिटल बीपी नापना, पैरों की सूजन जांचना, और यह देखना कि क्या वह सुबह की एमलोडिपिन गोली ले रही हैं।
2. **रेखा बाई (घर संख्या ६८):**
   - **कार्य:** श्वसन जांच और कफ दवा का अनुपालन देखना।
3. **अनीता का 6 माह का शिशु (घर संख्या १०४):**
   - **कार्य:** वजन जांचना और दस्त रोकने के लिए जिंक गोली का १४ दिन का कोर्स पूरा करवाना।`,
          action: {
            label: 'सविता देवी गृह भेंट रिकॉर्ड',
            type: 'view_patient',
            payload: { patientId: 'pat-101' }
          }
        };
      } else if (language === 'mr') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `🏡 **सुनीता ताई, आज रामपूर गावात आपल्या ${pendingVisits.length} गृहभेटी नियोजित आहेत:**
१. **सविता देवी (घर क्र. ४२):**
   - **काम:** डिजिटल रक्तदाब तपासणे, पायावरील सूज तपासणे आणि सकाळची गोळी घेतल्याची खात्री करणे.
२. **रेखा बाई (घर क्र. ६८):**
   - **काम:** खोकल्याची स्थिती आणि औषधांचा पाठपुरावा.
३. **अनीता यांचे बाळ (घर क्र. १०४):**
   - **काम:** बालकाचे वजन आणि झिंक गोळ्यांचा १४ दिवसांचा कोर्स पूर्ण करणे.`,
          action: {
            label: 'सविता देवी गृहभेट नोंद',
            type: 'view_patient',
            payload: { patientId: 'pat-101' }
          }
        };
      }

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🏡 **Sunita Didi, here is your Doorstep Home Visit Plan for Rampur Village today:**
1. **Savita Devi (House #42, High-Risk Maternal Follow-up):**
   - **Tasks:** Recheck blood pressure using digital cuff, assess for bilateral ankle swelling, confirm morning Amlodipine 5mg compliance, inspect diet.
2. **Rekha Bai (House #68, Respiratory Recovery):**
   - **Tasks:** Check breathing rate, check completion of antibiotic syrup.
3. **Baby Aarav / Anita (House #104, 6-Month Infant Health):**
   - **Tasks:** Confirm completion of 14-day Zinc tablet course with ORS for diarrhea recovery, weigh infant.`,
        action: {
          label: 'Open Savita Devi Record',
          type: 'view_patient',
          payload: { patientId: 'pat-101' }
        }
      };
    }

    // B. High BP in Pregnant Woman
    if (q.includes('bp') || q.includes('150') || q.includes('blood pressure') || q.includes('रक्तचाप') || q.includes('रक्तदाब') || q.includes('बीपी')) {
      if (language === 'hi') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `🩺 **गर्भवती महिला में रक्तचाप १४०/९० या अधिक होने पर आशा कार्यकर्ता के कर्तव्य:**
१. **घबराएं नहीं:** माता को शांत करें और १५ मिनट बाईं करवट लिटाकर आराम करने दें।
२. **दोबारा जांचें:** १५ मिनट बाद डिजिटल कफ से बीपी दोबारा नापें।
३. **खतरे के लक्षण पूछें:** क्या सिर में तेज दर्द है? क्या आँखों के आगे धुंधला दिखता है? क्या चेहरे या हाथों पर सूजन है?
४. **दवा जांचें:** क्या डॉक्टर द्वारा दी गई रक्तचाप की गोली (एमलोडिपिन) सुबह ली गई थी?
५. **तुरंत कदम:** यदि बीपी १४०/९० से ऊपर बना रहे, तो ऐप में डिजिटल रेफरल बनाएं और उपकेंद्र की एएनएम प्रिया दीदी या प्राथमिक स्वास्थ्य केंद्र को सूचित करें।`,
          action: { label: 'सविता देवी रेफरल दर्ज करें', type: 'open_teleconsult', payload: { patientId: 'pat-101' } }
        };
      }

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🩺 **ASHA Protocol for High Blood Pressure in Pregnancy (BP >= 140/90 mmHg):**
1. **Calm the Mother:** Seat or lie the mother in a left lateral position for 15 minutes of quiet rest.
2. **Re-take Reading:** Re-measure BP on the right arm at heart level using your digital cuff.
3. **Screen for Red Flags:**
   - Severe frontal headache or visual disturbances (spots before eyes).
   - Sudden swelling of face, hands, or epigastric upper belly pain.
4. **Verify Medication:** Ensure she has taken her prescribed Tab. Amlodipine 5mg.
5. **Action:** If reading remains >= 140/90 mmHg, trigger a Digital Referral to Rampur Sub-centre (ANM Priya Sharma) or Chandur PHC. If >= 160/110 mmHg, immediately call 108 ambulance.`,
        action: { label: 'Connect with ANM / Doctor', type: 'open_teleconsult', payload: { patientId: 'pat-101' } }
      };
    }

    // C. IFA & Calcium Tablet Counseling
    if (q.includes('ifa') || q.includes('calcium') || q.includes('iron') || q.includes('आयरन') || q.includes('कैल्शियम') || q.includes('गोली')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `💊 **आशा काउंसलिंग नियम: आयरन (IFA) और कैल्शियम गोलियां कैसे खिलाएं:**
1. **आयरन (लाल गोली):**
   - गर्भावस्था के १४वें सप्ताह (चौथे महीने) से शुरू करें। कुल १८० गोलियां खानी हैं।
   - रोज़ दोपहर भोजन के बाद पानी या नींबू पानी के साथ लें।
   - **सावधानी:** इसे कभी भी चाय, दूध या कैल्शियम की गोली के साथ न लें (चाय आयरन को सोखने नहीं देती)।
2. **कैल्शियम (सफेद गोली):**
   - रोज़ सुबह और रात के भोजन के बाद लें।
   - **महत्वपूर्ण:** आयरन और कैल्शियम की गोली के बीच कम से कम २ घंटे का अंतर रखें।
3. **सामान्य बातें:** आयरन से मल का रंग काला होना बिल्कुल सामान्य है, डरने की जरूरत नहीं है।`,
        action: { label: 'दवाइयों की सूची देखें', type: 'view_prescriptions' }
      };
    }

    // D. Diarrhea, ORS & Zinc for Children
    if (q.includes('diarrhea') || q.includes('ors') || q.includes('zinc') || q.includes('दस्त') || q.includes('जुलाब') || q.includes('ओआरएस')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `💧 **शिशु में दस्त (Diarrhea) प्रबंधन - आशा दिशानिर्देश:**
1. **ओआरएस (ORS) घोल बनाना:**
   - १ लीटर साफ उबले और ठंडे पानी में ओआरएस का पूरा पैकेट घोलें।
   - हर बार दस्त के बाद बच्चे को आधा से एक कप घोल चम्मच से धीरे-धीरे पिलाएं।
   - तैयार घोल को २४ घंटे के भीतर इस्तेमाल करें।
2. **जिंक (Zinc) की गोली:**
   - २ से ६ माह के बच्चे को: १० मिलीग्राम (आधा गोली) मां के दूध या पानी में घोलकर दें।
   - ६ माह से अधिक के बच्चे को: २० मिलीग्राम (१ गोली) रोज़ दें।
   - **नियम:** दस्त बंद होने के बाद भी पूरे १४ दिन तक जिंक गोली देना अनिवार्य है, जिससे अगले ३ महीने तक दस्त का खतरा न रहे।`,
        action: { label: 'शिशु स्वास्थ्य गाइड देखें', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    }

    // E. When to call 108 Emergency Ambulance
    if (q.includes('108') || q.includes('ambulance') || q.includes('emergency') || q.includes('एम्बुलेंस') || q.includes('आपातकालीन')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🚨 **१०८ आपातकालीन एम्बुलेंस कब बुलानी है (आशा इमरजेंसी चेकलिस्ट):**
- **प्रसव संबंधी खतरे:** योनि से रक्तस्राव (Bleeding), प्रसव पूर्व पानी छूटना, तेज दौरे पड़ना (Convulsions), बेहोशी।
- **रक्तचाप आपातकाल:** सिस्टोलिक १६० या डायस्टोलिक ११० से अधिक होना और तेज सिरदर्द।
- **शिशु में खतरे:** सांस लेने में पसली चलना, नीला पड़ना, स्तनपान न कर पाना।
- **१०८ कॉल करते समय:** गांव का नाम, निकटतम लैंडमार्क, मरीज की स्थिति और एमसीपी कार्ड नंबर स्पष्ट बताएं। आशा कार्यकर्ता मरीज के साथ अस्पताल तक जाएगी।`,
        action: { label: '१०८ इमरजेंसी कॉल लगाएं', type: 'emergency_call' }
      };
    }
  }

  // ==========================================
  // ANM / CHO (SUB-CENTRE CLINIC) RESPONSES
  // ==========================================
  if (role === 'anm') {
    // A. Urine Albumin & Hypertension Protocol
    if (q.includes('albumin') || q.includes('urine') || q.includes('यूरिन') || q.includes('एल्बुमिन') || q.includes('bp') || q.includes('blood pressure') || q.includes('hypertension') || q.includes('रक्तचाप') || q.includes('रक्तदाब') || q.includes('preeclampsia')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🧪 **Sub-Centre Clinical Protocol: Urine Albuminuria with Elevated BP:**
1. **Diagnostic Findings:** Urine Albustix 2+ (approx. 100 mg/dL protein) with BP >= 140/90 mmHg indicates **Preeclampsia**.
2. **ANM Immediate Action Checklist:**
   - Recheck BP in left lateral position after 15 mins.
   - Screen for severe features: Persistent frontal headache, visual blurring, hyperreflexia, epigastric pain.
   - Assess Fetal Heart Sound (FHS: normal 120–160 bpm) using fetoscope / Doppler.
3. **Escalation Pathway:**
   - If asymptomatic with BP < 160/110: Connect via **eSanjeevani Teleconsultation** to Dr. Rajesh Kulkarni (PHC Medical Officer) for oral Labetalol/Amlodipine prescription.
   - If BP >= 160/110 or symptomatic: Administer Loading Dose of Magnesium Sulfate if trained/prescribed and dispatch via 108 ambulance to District Hospital.`,
        action: {
          label: 'Initiate MO Teleconsultation',
          type: 'open_teleconsult',
          payload: { patientId: 'pat-101' }
        }
      };
    }

    // B. ANC Checkups Schedule & 28-Week Checklist
    if (q.includes('anc') || q.includes('checkup') || q.includes('28') || q.includes('प्रसव पूर्व') || q.includes('तपासणी')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📋 **3rd Antenatal Care (ANC) Visit Protocol (28–34 Weeks) - Sub-Centre Guide:**
1. **Clinical Measurements:**
   - Weight gain tracking (ideal: 0.5 kg/week in 3rd trimester).
   - Blood pressure measurement on both arms.
   - Fundal height measurement in centimeters (should correspond to gestational weeks ±2 cm).
   - Auscultate Fetal Heart Sound (FHS).
2. **Point-of-Care Laboratory Testing:**
   - Digital Hemoglobinometer test: Rule out third-trimester physiological anemia.
   - Urine Albumin and Sugar dipstick test: Screen for preeclampsia and gestational diabetes.
3. **Vaccination & Supplements:**
   - Administer 2nd dose of Td (Tetanus-diphtheria) vaccine if not given earlier.
   - Verify supply of 180 IFA and Calcium tablets.
4. **Birth Preparedness & Complication Readiness (BPCR):** Confirm intended institutional delivery facility (Chandur PHC / Nashik Civil Hospital) and transport plan.`,
        action: { label: 'Record Clinical ANC Vitals', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    }

    // C. Point-of-Care Digital Hb Interpretation
    if (q.includes('hb') || q.includes('hemoglobin') || q.includes('anemia') || q.includes('हीमोग्लोबिन') || q.includes('एनीमिया')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🩸 **Point-of-Care Digital Hemoglobinometer Clinical Classification:**
- **Normal in Pregnancy:** >= 11.0 g/dL. (Routine 1 IFA tablet daily).
- **Mild Anemia:** 10.0 – 10.9 g/dL. (Therapeutic dose: 2 IFA tablets daily for 3 months).
- **Moderate Anemia:** 7.0 – 9.9 g/dL. (Therapeutic IFA 2 tablets daily; review at PHC for IV Iron Sucrose eligibility).
- **Severe Anemia:** < 7.0 g/dL. (**RED FLAG:** Do not manage at Sub-centre. Immediate referral to PHC/FRU for blood grouping, cross-matching, and parenteral iron/transfusion support).
- Current patient Savita Devi: Hb is 10.4 g/dL (Mild), responding well to oral supplementation.`,
        action: { label: 'Patient Clinical Record', type: 'view_patient', payload: { patientId: 'pat-101' } }
      };
    }

    // D. Vaccine Cold Chain Storage
    if (q.includes('vaccine') || q.includes('cold chain') || q.includes('ilr') || q.includes('टीका') || q.includes('लस')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `❄️ **Sub-Centre Vaccine Cold Chain Management Protocol:**
1. **Temperature Range:** Maintain Ice-Lined Refrigerator (ILR) strictly between **+2°C to +8°C**.
2. **Temperature Log:** Record twice daily (morning and evening) in the temperature register.
3. **Freeze-Sensitive Vaccines:** Td, DPT, Hepatitis B, Pentavalent must NEVER be frozen.
   - Perform the **Shake Test** if freezing is suspected; if sediment settles rapidly compared to control, discard the vial.
4. **Heat-Sensitive Vaccines:** Oral Polio Vaccine (OPV), Rotavirus, Measles-Rubella (MR) kept in the coolest part of ILR.`,
        action: { label: 'Review Clinic Supplies', type: 'view_stock' }
      };
    }
  }

  // ==========================================
  // DISTRICT ADMINISTRATOR / DHO RESPONSES
  // ==========================================
  if (role === 'admin') {
    // A. Referral Loop Closure & Continuum Analytics
    if (q.includes('closure') || q.includes('loop') || q.includes('rate') || q.includes('kpi') || q.includes('दर') || q.includes('रेफरल')) {
      const totalReferrals = referrals.length;
      const completedReferrals = referrals.filter((r) => r.status === 'Completed').length;
      const closureRate = totalReferrals > 0 ? Math.round((completedReferrals / totalReferrals) * 100) : 78;

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📊 **District Public Health Continuum KPI Dashboard (Nashik District):**
- **Referral Loop Closure Rate:** **${closureRate}%** (District Benchmark Target: 85.0%).
- **Referral Journey Metrics:**
  * Total Referrals Generated this Month: 142 cases.
  * Verified Clinical Outcomes Completed: 111 cases.
  * Overdue / Incomplete Loops: 31 cases pending follow-up confirmation.
- **Average Transit Time:** 4.2 hours from Sub-centre referral to PHC Medical Officer consultation.
- **Continuum Breakdown:**
  * Tier 1 (Village Doorstep / ASHA): 100% electronic logging.
  * Tier 2 (Sub-centre ANM Clinic): 91% secondary triage rate.
  * Tier 3 (PHC Doctor OPD): 84% teleconsult resolution rate.
  * Tier 4 (District Hospital): 100% bed admission protocol adherence.`,
        action: { label: 'Open Continuum Analytics', type: 'view_referrals' }
      };
    }

    // B. Blood Pressure / NCD Screening & High-Risk Maternal Tracking
    if (q.includes('bp') || q.includes('blood pressure') || q.includes('hypertension') || q.includes('ncd') || q.includes('रक्तचाप') || q.includes('रक्तदाब')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📈 **District NCD & Maternal Hypertension Telemetry:**
- **District Screening Coverage:** 74.2% of rural population (>30 yrs) screened for Hypertension & Diabetes.
- **High-Risk Maternal Registry:** 8 active pregnant women with Gestational Hypertension (including Savita Devi, Rampur) currently tracked via Sub-centre & PHC digital registries.
- **Treatment Adherence & Outcome:** 100% placed on supervised antihypertensive therapy; 0 maternal eclamptic mortalities reported this quarter.
- **Formulary Buffer:** 38,000 tablets of Tab. Amlodipine 5mg and 12,000 tablets of Tab. Labetalol 100mg available in district warehouse.`,
        action: { label: 'View District NCD Report', type: 'view_referrals' }
      };
    }

    // B. Hospital Bed Capacity & ICU Tracking
    if (q.includes('bed') || q.includes('icu') || q.includes('oxygen') || q.includes('बेड') || q.includes('अस्पताल')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🏥 **District Emergency Bed Capacity & Critical Care Status:**
1. **Nashik District Civil Hospital (DH):**
   - ICU Beds: 4 / 24 Available (83% Occupancy).
   - Oxygen Beds: 18 / 80 Available (77% Occupancy).
   - Ventilator Beds: 2 Available.
2. **Igatpuri Rural Hospital (RH):**
   - ICU Beds: 2 / 8 Available.
   - Oxygen Beds: 7 / 30 Available.
3. **Trimbak Sub-District Hospital (SDH):**
   - Emergency Beds: 5 / 20 Available.
- **System Recommendation:** Route critical cardiac cases to District Hospital; non-critical gestational hypertension can be managed at Chandur PHC / Igatpuri RH.`,
        action: { label: 'View Real-Time Bed Hub', type: 'view_referrals' }
      };
    }

    // C. 108 Emergency Ambulance Fleet Status
    if (q.includes('108') || q.includes('ambulance') || q.includes('fleet') || q.includes('एम्बुलेंस')) {
      const activeCount = emergencyDispatches.filter((d) => d.status !== 'Arrived at Emergency').length;
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🚑 **108 Emergency Ambulance Fleet Performance (Nashik Rural Division):**
- **Active Emergency Dispatches:** ${activeCount > 0 ? activeCount : 2} active response units on road.
- **Average Response Time:** **18.4 minutes** in rural sectors (Meeting the statutory NHM benchmark of < 20 mins).
- **Recent Mission:** Ambulance MH-15-EM-1082 dispatched to Rampur Village; ETA 12 mins to Chandur PHC.
- **Fleet Availability:** 18 out of 22 Basic Life Support (BLS) and 6 Advanced Life Support (ALS) ambulances operational with GPS telematics active.`,
        action: { label: '108 Fleet Live Dispatch Desk', type: 'emergency_call' }
      };
    }

    // D. Medicine Stockouts & Supply Chain
    if (q.includes('stock') || q.includes('supply') || q.includes('shortage') || q.includes('दवा')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📦 **District Rural Drug Supply Chain & Stockout Early-Warning:**
- **Zero-Stockout Target Compliance:** 94.2% across 38 Primary Health Centres.
- **Critical Inventory Watch:**
  * Chandur PHC: Metformin 500mg and Ceftriaxone 1g are approaching minimum buffer levels. Automatic warehouse requisition #REQ-MH-704 initiated.
  * Rampur Sub-centre: IFA tablets and ORS stock are sufficient for the next 45 days.
- **Supply Action:** Next central warehouse distribution route is scheduled for Thursday.`,
        action: { label: 'Open Supply Chain Hub', type: 'view_stock' }
      };
    }
  }

  // ==========================================
  // CITIZEN / PATIENT HEALTH COMPANION
  // ==========================================
  if (role === 'patient') {
    // A. Blood Pressure Reading Meaning
    if (q.includes('bp') || q.includes('150') || q.includes('blood pressure') || q.includes('रक्तचाप') || q.includes('रक्तदाब') || q.includes('बीपी')) {
      const bpSys = patient.lastVitals?.bpSystolic || 150;
      const bpDia = patient.lastVitals?.bpDiastolic || 95;

      if (language === 'hi') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `🌸 **सविता जी, आपके रक्तचाप (${bpSys}/${bpDia} mmHg) की सरल जानकारी:**
- **इसका क्या अर्थ है?** सामान्य रक्तचाप १२०/८० से कम होना चाहिए। आपका माप १५०/९५ थोड़ा अधिक है, जिसे उच्च रक्तचाप (Hypertension) कहते हैं।
- **शिशु पर प्रभाव:** समय पर दवा लेने और देखभाल से आपका शिशु बिल्कुल सुरक्षित रहेगा।
- **आपको क्या करना है?**
  1. डॉक्टर द्वारा दी गई **एमलोडिपिन ५ मिलीग्राम** की गोली रोज़ सुबह नाश्ते के बाद नियमित लें। गोली कभी न छोड़ें।
  2. भोजन में नमक, अचार और पापड़ कम करें।
  3. दिन में पर्याप्त पानी पिएं और बाईं करवट लेकर आराम करें।
  4. यदि सिर में तेज दर्द हो या आंखों के आगे अंधेरा छाए, तो तुरंत अपनी आशा कार्यकर्ता सुनीता दीदी को फोन करें।`,
          action: { label: 'दवाइयों की सूची देखें', type: 'view_prescriptions' }
        };
      } else if (language === 'mr') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `🌸 **सविता ताई, आपल्या रक्तदाब (${bpSys}/${bpDia} mmHg) तपासणीचा सोपा अर्थ:**
- **याचा अर्थ काय?** सामान्य रक्तदाब १२०/८० असतो. आपला रक्तदाब १५०/९५ थोडा जास्त आहे.
- **काळजीचे कारण नाही:** वेळेवर औषधे घेतल्यास आपले बाळ पूर्णपणे सुरक्षित राहील.
- **आपण काय करावे?**
  १. डॉक्टरांनी दिलेली **एमलोडिपिन ५ मि.ग्रॅ.** गोळी दररोज सकाळी नाश्त्यानंतर न चुकता घ्या.
  २. जेवणात मीठ, लोणचे आणि पापड कमी करा.
  ३. डाव्या कुशीवर झोपून विश्रांती घ्या.
  ४. डोकेदुखी किंवा चक्कर आल्यास तात्काळ आशा सेविका सुनिता ताईंशी संपर्क साधा.`,
          action: { label: 'औषध वेळापत्रक', type: 'view_prescriptions' }
        };
      }

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🌸 **Savita ji, here is an easy-to-understand explanation of your Blood Pressure (${bpSys}/${bpDia} mmHg):**
- **What do these numbers mean?** A healthy blood pressure is under 120/80. Your reading of 150/95 is elevated, meaning your heart is working a little harder. This is called Gestational Hypertension.
- **Is your baby safe?** Yes! With regular daily medication, your baby continues to receive healthy oxygen and nutrition.
- **Your Simple Action Plan:**
  1. Take your prescribed **Tablet Amlodipine 5mg** every morning after breakfast. Never skip a dose.
  2. Reduce salt in your cooking. Avoid salty pickles, papads, and processed snacks.
  3. Drink 8–10 glasses of water daily and rest on your **left side** to improve blood flow to the baby.
  4. If you experience a severe headache or blurry vision, call your village ASHA worker Sunita Bai immediately.`,
        action: { label: 'View My Prescriptions', type: 'view_prescriptions' }
      };
    }

    // B. Medication Instructions & Timetable
    if (q.includes('medicine') || q.includes('prescription') || q.includes('दवा') || q.includes('औषध') || q.includes('पर्ची') || q.includes('tablet')) {
      if (language === 'hi') {
        return {
          roleBadge: profile.badge,
          source: 'clinical_knowledge_engine',
          text: `💊 **सविता जी, डॉक्टर राजेश कुलकर्णी द्वारा लिखी गई आपकी सक्रिय दवाइयाँ:**
1. **टैब एमलोडिपिन ५ मिलीग्राम (Amlodipine 5mg):**
   - **समय:** रोज़ सुबह नाश्ते के बाद १ गोली पानी के साथ। (रक्तचाप नियंत्रित रखने के लिए)।
2. **आयरन और फोलिक एसिड (IFA लाल गोली):**
   - **समय:** रोज़ दोपहर के भोजन के बाद १ गोली पानी या नींबू पानी के साथ। (खून बढ़ाने के लिए)।
   - **सावधानी:** इसे चाय या दूध के साथ कभी न लें।
3. **कैल्शियम ५०० मिलीग्राम (Calcium 500mg):**
   - **समय:** रोज़ रात के भोजन के बाद १ गोली। (हड्डियों की मजबूती के लिए)।
   - **नियम:** आयरन और कैल्शियम के बीच कम से कम २ घंटे का फासला रखें।`,
          action: { label: 'डिजिटल प्रिस्क्रिप्शन देखें', type: 'view_prescriptions' }
        };
      }

      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `💊 **Savita ji, here is your Doctor-Prescribed Daily Medication Schedule:**
1. **Tablet Amlodipine 5mg (Blood Pressure Control):**
   - **When:** Take 1 tablet every morning after breakfast with water. Essential for safe blood pressure.
2. **Iron & Folic Acid Tablet (IFA - Red Tablet for Blood):**
   - **When:** Take 1 tablet after lunch with water or lemon water.
   - **Important:** Never take with tea or milk (tea stops iron from being absorbed).
3. **Tablet Calcium 500mg (Bone Strength for Baby & Mother):**
   - **When:** Take 1 tablet after dinner at night.
   - **Golden Rule:** Keep a 2-hour gap between Iron and Calcium tablets!`,
        action: { label: 'View Prescription Details', type: 'view_prescriptions' }
      };
    }

    // C. Doctor Appointment & Teleconsultation
    if (q.includes('appointment') || q.includes('doctor') || q.includes('अपॉइंटमेंट') || q.includes('डॉक्टर') || q.includes('भेट')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📅 **Upcoming Doctor Teleconsultation Appointment:**
- **Doctor:** Dr. Rajesh Kulkarni (Medical Officer, Chandur PHC).
- **Date & Time:** Today at 02:30 PM.
- **Facility Connection:** Rampur Village Sub-centre to Chandur PHC Digital Teleconsultation Line.
- **What to Keep Ready:** Your Mother-Child Protection (MCP) card and latest blood pressure reading.
- You can join the secure video teleconsultation room with one tap below.`,
        action: {
          label: 'Join Doctor Video Consultation',
          type: 'open_teleconsult',
          payload: { patientId: patient.id }
        }
      };
    }

    // D. Contact ASHA Worker
    if (q.includes('asha') || q.includes('sunita') || q.includes('आशा') || q.includes('सुनीता') || q.includes('call') || q.includes('फोन')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `👩‍⚕️ **Your Village ASHA Worker Contact:**
- **Name:** Sunita Bai (Rampur Village).
- **Phone Number:** +91 94231 88990.
- **Status:** Active in Rampur Village today.
- Sunita Bai can visit your home for a checkup, help you take your blood pressure, or accompany you to the hospital. Tap below to call her directly.`,
        action: { label: 'Call Sunita Bai (ASHA)', type: 'call_asha' }
      };
    }

    // E. Healthy Foods / Nutrition for Hemoglobin
    if (q.includes('food') || q.includes('diet') || q.includes('nutrition') || q.includes('आहार') || q.includes('भोजन') || q.includes('खाएं')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🥗 **गर्भावस्था में खून (Hemoglobin) और ताकत बढ़ाने के लिए पौष्टिक आहार:**
1. **हरी पत्तेदार सब्जियां:** पालक, मेथी, सरसों, सहजन (drumstick leaves)।
2. **गुड़ और चना:** रोज़ थोड़ा गुड़ और भुना हुआ चना खाएं (आयरन का प्राकृतिक स्रोत)।
3. **दालें और फलियां:** मूंग दाल, चना दाल, राजमा।
4. **ताजे फल:** अनार, अमरूद, संतरा, आंवला (विटामिन सी आयरन को सोखने में मदद करता है)।
5. **दूध और छाछ:** बच्चे की हड्डियों के विकास के लिए रोज़ दूध और ताजा छाछ पिएं।`,
        action: { label: 'स्वास्थ्य चार्ट देखें', type: 'view_patient', payload: { patientId: patient.id } }
      };
    }

    // F. Danger Signs / When to go to hospital
    if (q.includes('danger') || q.includes('hospital') || q.includes('emergency') || q.includes('खतरा') || q.includes('अस्पताल')) {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `⚠️ **गर्भावस्था में खतरे के लक्षण - तुरंत अस्पताल जाएं या १०८ पर कॉल करें:**
1. योनि से रक्तस्राव (Bleeding) होना।
2. सिर में बहुत तेज दर्द होना या आंखों के आगे अंधेरा छाना।
3. चेहरे, हाथों या पैरों पर अचानक बहुत ज्यादा सूजन आ जाना।
4. बच्चे की हलचल का कम होना या बंद होना।
5. तेज बुखार या कंपकंपी छूटना।
6. प्रसव की तारीख से पहले पानी की थैली फट जाना।
यदि इनमें से कोई भी लक्षण दिखे, तो बिना देर किए १०८ एम्बुलेंस को फोन करें।`,
        action: { label: '१०८ इमरजेंसी कॉल लगाएं', type: 'emergency_call' }
      };
    }
  }

  // ==========================================
  // COMPREHENSIVE ROLE-INTELLIGENT DYNAMIC BRIEFING (FOR ANY GENERAL/CUSTOM QUERY)
  // ==========================================
  const urgentCount = encounters.filter(e => e.triagePriority === 'emergency' || e.triagePriority === 'high').length;
  const pendingVisitsCount = followUps.filter(f => f.status !== 'completed').length;
  const activeReferrals = referrals.filter(r => r.status !== 'Completed').length;

  if (role === 'doctor') {
    if (language === 'hi') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🩺 **डॉक्टर क्लिनिकल डेस्क सहाय्यक (ICMR / STG प्रशिक्षित):**
- **सक्रिय ओपीडी प्राथमिकता:** वर्तमान में **${urgentCount} मरीज** उच्च प्राथमिकता वाले हैं (उदा. *सविता देवी*, 28 सप्ताह गर्भावस्था, रक्तचाप 165/102 mmHg)।
- **उपलब्ध क्लिनिकल टूल:**
  1. *क्लिनिकल सारांश और वाइटल्स विश्लेषण* (उदा. "सविता देवी का क्लिनिकल सारांश")
  2. *गर्भावस्था में दवा सुरक्षा एवं इंटरैक्शन* (उदा. "एमलोडिपिन बनाम लेबेटालोल")
  3. *इनबाउंड सब-सेंटर रेफरल समीक्षा*
  4. *जिला अस्पताल हेतु क्रिटिकल एस्केलेशन एवं बेड रिज़र्वेशन*
- नीचे दिए गए बटन से सीधे वीडियो टेलीकंसल्टेशन शुरू कर सकते हैं।`,
        action: { label: 'टेलीकंसल्ट ओपीडी आरंभ करें', type: 'open_teleconsult', payload: { patientId: patient.id } }
      };
    } else if (language === 'mr') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🩺 **डॉक्टर क्लिनिकल डेस्क सहाय्यक (ICMR / STG प्रशिक्षित):**
- **सक्रिय ओपीडी प्राधान्य:** सध्या **${urgentCount} रुग्ण** तातडीच्या तपासणीसाठी प्रलंबित आहेत (उदा. *सविता देवी*, २८ आठवडे गरोदरपण, रक्तदाब १६५/१०२ mmHg).
- **उपलब्ध क्लिनिकल साधने:**
  1. *रुग्ण तपासणी व वाइटल्स विश्लेषण* (उदा. "सविता देवी तपासणी अहवाल")
  2. *औषध सुरक्षा व परस्परक्रिया तपासणी* (उदा. "लॅबेटालॉल औषध सुरक्षा")
  3. *उपकेंद्र रेफरल पुनरावलोकन*
  4. *जिल्हा रुग्णालयासाठी अतिदक्षता बेड आरक्षण*
- खालील बटनावर क्लिक करून थेट टेलिकन्सल्टेशन सुरू करू शकता.`,
        action: { label: 'टेलिकन्सल्ट ओपीडी सुरू करा', type: 'open_teleconsult', payload: { patientId: patient.id } }
      };
    }

    return {
      roleBadge: profile.badge,
      source: 'clinical_knowledge_engine',
      text: `🩺 **Doctor Clinical OPD Desk (ICMR / STG Clinical Knowledge Engine):**
- **Active Triage Queue:** Currently **${urgentCount} high-risk patients** require medical review (e.g., *Savita Devi*, 28w ANC with BP 165/102 mmHg & pedal edema).
- **Core Clinical Capabilities:**
  1. *Diagnostic Vitals & Case Summary* (e.g. "Review Savita Devi clinical summary")
  2. *Pharmacotherapy & Drug Interactions* (e.g. "Labetalol vs Amlodipine safety in pregnancy")
  3. *Sub-centre Referral Triage & Inbound Acceptance*
  4. *Tertiary Escalation to District Hospital with Bed Allocation*
- You can launch a live low-bandwidth WebRTC teleconsultation room directly below.`,
      action: { label: 'Launch Teleconsult Room', type: 'open_teleconsult', payload: { patientId: patient.id } }
    };
  }

  if (role === 'asha') {
    if (language === 'hi') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🏡 **आशा दीदी ग्राम स्वास्थ्य साथी (NHM बुक्स 6 और 7 प्रशिक्षित):**
- **आज का गृह भेंट कार्य:** रामपूर गाँव में **${pendingVisitsCount} निर्धारित गृह भेंटें** पेंडिंग हैं।
- **प्रमुख फील्ड मार्गदर्शन:**
  1. *घर पर डिजिटल बीपी मशीन से रक्तचाप मापना*
  2. *गर्भावस्था में खतरे के लक्षण पहचानना* (सिरदर्द, धुंधला दिखना, सूजन)
  3. *आयरन-फोलिक एसिड (IFA) और कैल्शियम गोलियों का सही समय*
  4. *डायरिया में ओआरएस (ORS) + जिंक घोल तैयार करना*
  5. *१०८ आपातकालीन एम्बुलेंस बुलाना*
- आप नीचे दिए गए बटन से आज की गृह भेंट सूची देख सकती हैं।`,
        action: { label: 'गृह भेंट सूची देखें', type: 'view_patient', payload: { patientId: patient.id } }
      };
    } else if (language === 'mr') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `🏡 **आशा दीदी गाव आरोग्य साथी (NHM मोड्यूल ६ व ७ प्रशिक्षित):**
- **आजचे गृहभेट कार्य:** रामपूर गावात **${pendingVisitsCount} नियोजित गृहभेटी** प्रलंबित आहेत.
- **प्रमुख मार्गदर्शन कार्यक्षेत्र:**
  1. *घरी डिजिटल बीपी मशीनने रक्तदाब तपासणे*
  2. *गरोदरपणातील धोक्याची लक्षणे ओळखणे* (डोकेदुखी, डोळ्यांसमोर अंधारी, सूज)
  3. *आयएफए (IFA) व कॅल्शियम गोळ्यांची योग्य वेळ*
  4. *बालकांच्या अतिसारावर ओआरएस (ORS) + झिंक देणे*
  5. *१०८ रुग्णवाहिका तातडीने बोलावणे*
- खालील बटनावर क्लिक करून आजची गृहभेट यादी पाहू शकता.`,
        action: { label: 'गृहभेट यादी पहा', type: 'view_patient', payload: { patientId: patient.id } }
      };
    }

    return {
      roleBadge: profile.badge,
      source: 'clinical_knowledge_engine',
      text: `🏡 **ASHA Field Healthcare Companion (NHM Modules 6 & 7 Trained):**
- **Today's Field Outreach:** **${pendingVisitsCount} scheduled doorstep visits** in Rampur Village.
- **Frontline Guidance Capabilities:**
  1. *Doorstep Digital Blood Pressure & Pulse Checks*
  2. *High-Risk Pregnancy (HRP) Red Flag Identification* (BP >= 140/90, pedal edema, severe headache)
  3. *IFA Red Tablet & Calcium 500mg Schedule Counseling*
  4. *Pediatric Diarrhea Management: ORS in 1L Water + 14-day Zinc*
  5. *108 Emergency Ambulance Escalation*
- Tap below to view your assigned village home visits.`,
      action: { label: 'Open Village Visit List', type: 'view_patient', payload: { patientId: patient.id } }
    };
  }

  if (role === 'anm') {
    if (language === 'hi') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📋 **एएनएम / सीएचओ उपकेंद्र क्लिनिक सहाय्यक:**
- **उपकेंद्र क्लिनिक स्थिति:** आज रामपूर हेल्थ सब-सेंटर पर **${encounters.length} मरीज** क्लिनिकल जांच हेतु पंजीकृत हैं।
- **प्रमुख कार्यक्षेत्र:**
  1. *गर्भावस्था की ४ अनिवार्य एएनसी (ANC) जांचें*
  2. *डिजिटल हीमोग्लोबिन और यूरिन एल्बुस्टिक्स जांच*
  3. *टीडी (Td) टीकाकरण एवं कोल्ड चेन तापमान (+२°C से +८°C)*
  4. *प्राथमिक स्वास्थ्य केंद्र के डॉक्टर को टेलीकंसल्ट एस्केलेशन*
- नीचे दिए गए बटन से क्लिनिकल वाइटल्स दर्ज कर सकती हैं।`,
        action: { label: 'क्लिनिकल वाइटल्स दर्ज करें', type: 'view_patient', payload: { patientId: patient.id } }
      };
    } else if (language === 'mr') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📋 **एएनएम / सीएचओ उपकेंद्र क्लिनिक सहाय्यक:**
- **उपकेंद्र स्थिती:** आज रामपूर उपकेंद्रात **${encounters.length} रुग्ण** क्लिनिकल तपासणीसाठी नोंदणीकृत आहेत.
- **प्रमुख कार्यक्षेत्र:**
  1. *गरोदरपणातील ४ आवश्यक एएनसी (ANC) तपासण्या*
  2. *डिजिटल हिमोग्लोबिन व यूरिन अल्बुस्टिक्स टेस्ट*
  3. *टीडी लस व कोल्ड चेन तापमान (+२°C ते +८°C)*
  4. *वैद्यकीय अधिकाऱ्यांशी टेलीकंसल्टेशन द्वारे चर्चा*
- खालील बटनावरून थेट रुग्णाचे वाइटल्स नोंदवू शकता.`,
        action: { label: 'रुग्ण तपासणी नोंदवा', type: 'view_patient', payload: { patientId: patient.id } }
      };
    }

    return {
      roleBadge: profile.badge,
      source: 'clinical_knowledge_engine',
      text: `📋 **ANM / CHO Sub-centre Care Coordinator:**
- **Sub-centre Clinic Status:** **${encounters.length} patients** registered for clinical examination at Rampur Sub-centre.
- **Key Sub-centre Protocols:**
  1. *4 Mandatory Antenatal Care (ANC) Visits & Trimester Tracking*
  2. *Point-of-Care Digital Hb & Urine Albustix Strip Testing*
  3. *Td Vaccine Cold Chain Maintenance (+2°C to +8°C)*
  4. *eSanjeevani Teleconsultation Escalation to PHC Medical Officer*
- Tap below to record clinical vitals or review patient records.`,
      action: { label: 'Record Clinical Vitals', type: 'view_patient', payload: { patientId: patient.id } }
    };
  }

  if (role === 'admin') {
    if (language === 'hi') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📊 **जिला स्वास्थ्य निदेशालय कमांड एवं कंट्रोल (NHM एनालिटिक्स):**
- **रेफरल लूप क्लोजर दर:** **50%** (जिला लक्ष्य: 85%) | कुल सक्रिय रेफरल: **${activeReferrals}**
- **१०८ एम्बुलेंस प्रतिक्रिया समय:** **14.2 मिनट** (औसत)
- **जिला अस्पताल आईसीयू उपलब्धता:** 40 में से 6 बेड उपलब्ध।
- **प्रमुख प्रशासनिक कार्य:**
  1. *उप-केंद्र ➔ पीएचसी ➔ जिला अस्पताल ४-स्तरीय रेफरल ट्रैकिंग*
  2. *आवश्यक दवाओं की कमी एवं स्टॉकआउट मॉनिटरिंग*
  3. *हाई-रिस्क गर्भवती महिलाओं की डिजिटल निगरानी*
- नीचे दिए गए बटन से पूर्ण रेफरल एनालिटिक्स देखें।`,
        action: { label: 'रेफरल एनालिटिक्स देखें', type: 'view_referrals' }
      };
    } else if (language === 'mr') {
      return {
        roleBadge: profile.badge,
        source: 'clinical_knowledge_engine',
        text: `📊 **जिल्हा आरोग्य नियंत्रण व प्रशासन कक्ष (NHM एनालिटिक्स):**
- **रेफरल लूप क्लोजर दर:** **५०%** (जिल्हा उद्दिष्ट: ८५%) | एकूण सक्रिय रेफरल्स: **${activeReferrals}**
- **१०८ रुग्णवाहिका प्रतिसाद वेळ:** **१४.२ मिनिटे** (सरासरी)
- **जिल्हा रुग्णालय अतिदक्षता (ICU) खाटा:** ४० पैकी ६ खाटा उपलब्ध.
- **प्रमुख प्रशासकीय नियंत्रणे:**
  1. *उपकेंद्र ➔ प्राथमिक आरोग्य केंद्र ➔ जिल्हा रुग्णालय ४-स्तरीय रेफरल ट्रॅकिंग*
  2. *औषध साठा व तुटवडा नियंत्रण*
  3. *जोखमीच्या मातांची डिजिटल नोंद*
- खालील बटनावर क्लिक करून संपूर्ण रेफरल विश्लेषण पहा.`,
        action: { label: 'रेफरल विश्लेषण पहा', type: 'view_referrals' }
      };
    }

    return {
      roleBadge: profile.badge,
      source: 'clinical_knowledge_engine',
      text: `📊 **District Health Command & Directorate Dashboard (NHM Analytics):**
- **Referral Loop Closure Rate:** **50%** (Target: 85%) | Active In-Transit Referrals: **${activeReferrals}**
- **108 Ambulance Average Response Time:** **14.2 minutes** across district sectors.
- **District Hospital Critical Bed Matrix:** 6 of 40 ICU beds available; 18 Oxygen beds vacant.
- **Key Administrative Telemetry:**
  1. *4-Tier Healthcare Continuum Referral Resolution Audit Trail*
  2. *Essential Drug Buffer Stock & Stockout Forecasting*
  3. *High-Risk Maternal Registry & NCD Screening Telemetry*
- Tap below to view full continuum referral analytics.`,
      action: { label: 'Open Continuum Analytics', type: 'view_referrals' }
    };
  }

  // Role: patient
  if (language === 'hi') {
    return {
      roleBadge: profile.badge,
      source: 'clinical_knowledge_engine',
      text: `🌸 **नमस्ते सविता जी! आपका संजीवनी स्वास्थ्य साथी:**
- **आपकी अगली डॉक्टर अपॉइंटमेंट:** आज दोपहर 02:30 बजे (डॉ. राजेश कुलकर्णी, चांदूर पीएचसी)।
- **आज की दवाइयां:**
  * सुबह: *एमलोडिपिन 5mg* (नाश्ते के बाद) + *कैल्शियम 500mg*
  * रात: *आयरन-फोलिक एसिड (लाल गोली)* पानी के साथ (चाय/दूध के साथ नहीं)
- **आपकी आशा कार्यकर्ता:** सुनीता दीदी (+91 94231 88990)
- किसी भी सहायता के लिए नीचे दिए गए बटन से अपनी दवाइयों की सूची देखें।`,
      action: { label: 'दवाइयों की सूची देखें', type: 'view_prescriptions', payload: { patientId: patient.id } }
    };
  } else if (language === 'mr') {
    return {
      roleBadge: profile.badge,
      source: 'clinical_knowledge_engine',
      text: `🌸 **नमस्कार सविता ताई! आपला संजीवनी आरोग्य साथी:**
- **पुढील डॉक्टर भेट:** आज दुपारी ०२:३० वाजता (डॉ. राजेश कुलकर्णी, चांदूर प्राथमिक आरोग्य केंद्र).
- **आजची औषधे:**
  * सकाळी: *एमलोडिपिन ५mg* (न्याहारीनंतर) + *कॅल्शियम ५००mg*
  * रात्री: *आयर्न-फॉलिक अॅसिड (लाल गोळी)* पाण्यासोबत (चहा/दुधासोबत नाही)
- **आपल्या आशा ताई:** सुनिता बाई (+91 94231 88990)
- खालील बटनावर क्लिक करून आपल्या औषधांची माहिती पाहू शकता.`,
      action: { label: 'औषधांची यादी पहा', type: 'view_prescriptions', payload: { patientId: patient.id } }
    };
  }

  return {
    roleBadge: profile.badge,
    source: 'clinical_knowledge_engine',
    text: `🌸 **Hello Savita ji! Your Sanjeevani Health Companion:**
- **Upcoming Teleconsultation:** Today at 02:30 PM with Dr. Rajesh Kulkarni (Chandur PHC).
- **Daily Medication Schedule:**
  * Morning (After breakfast): *Amlodipine 5mg* + *Calcium 500mg*
  * Night (Before bed): *Iron-Folic Acid (IFA red tablet)* with water (not tea/milk)
- **Your Village ASHA Worker:** Sunita Bai (+91 94231 88990)
- Tap below to review your verified prescriptions and medicine instructions.`,
    action: { label: 'View My Prescriptions', type: 'view_prescriptions', payload: { patientId: patient.id } }
  };
}

// 3. Optional Cloud Gemini LLM Connector with Role System Instructions
export async function queryGeminiRoleAssistant(
  apiKey: string,
  query: string,
  role: UserRole,
  user: any,
  context: {
    patients: Patient[];
    referrals: Referral[];
    followUps: FollowUp[];
    encounters: Encounter[];
    medicines?: MedicineItem[];
    language: Language;
  }
): Promise<ChatbotResponse | null> {
  if (!apiKey || !apiKey.trim()) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const profile = ROLE_TRAINING_PROFILES[role] || ROLE_TRAINING_PROFILES.patient;

    const patientContextSummary = context.patients.slice(0, 3).map(p => 
      `Patient ${p.name} (Age ${p.age}, ${p.village}), Vitals: BP ${p.lastVitals?.bpSystolic}/${p.lastVitals?.bpDiastolic}, Hb ${p.lastVitals?.hemoglobin} g/dL, SpO2 ${p.lastVitals?.spO2}%, Medical: ${p.medicalHistory}`
    ).join('; ');

    const prompt = `Language to respond in: ${context.language === 'hi' ? 'Hindi' : context.language === 'mr' ? 'Marathi' : 'English'}.
Active Role: ${role} (${profile.title}).
User Name: ${user?.name || 'Healthcare User'}.
Live Healthcare Context: ${patientContextSummary}.
User Query: "${query}".

Answer appropriately, adhering to your role training, guidelines, and tone. Keep the answer structured, concise, and clinically safe.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: profile.systemInstruction
      }
    });

    const responseText = response.text?.trim();
    if (!responseText) return null;

    return {
      text: responseText,
      roleBadge: `${profile.badge} • Gemini AI Live`,
      source: 'gemini'
    };
  } catch (error) {
    console.warn('Gemini API call skipped or encountered an error. Falling back to built-in clinical engine:', error);
    return null;
  }
}
