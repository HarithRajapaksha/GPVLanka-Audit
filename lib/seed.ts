import {
  CURRENT_WEEK_KEY,
  DEMO_WEEKS,
  DEPARTMENT_CODES,
  DEPARTMENT_MAP,
  MONTHS,
} from "./constants";
import {
  AuditInspectionRecord,
  AuditProblem,
  AuditSystemState,
  ChecklistQuestion,
  DayOfWeek,
  DepartmentChecklist,
  DepartmentCode,
  MonthKey,
  ReferenceImage,
  User,
  WeeklyScheduleSlot,
  YearlyCellStatus,
  YearlyPlanRow,
} from "./types";

const CC_QUESTIONS: ChecklistQuestion[] = [
  // Housing Assembling
  {
    id: "cc-q-01",
    code: "CC-01",
    section: "Housing Assembling",
    question: "Assembly according to the VAF",
    tolerance: "Gluing process ratio, curing time, and special points per VAF",
    critical: true,
  },
  // Manual Mixing
  {
    id: "cc-q-02",
    code: "CC-02",
    section: "Manual Mixing",
    question: "Resin and Hardener mixing ratio",
    tolerance: "50:7 (Resin : Hardener)",
    critical: true,
  },
  {
    id: "cc-q-03",
    code: "CC-03",
    section: "Manual Mixing",
    question: "Mixing timing",
    tolerance: "3 min. continuous mix verified",
    critical: false,
  },
  {
    id: "cc-q-04",
    code: "CC-04",
    section: "Manual Mixing",
    question: "Expire date of resin",
    tolerance: "Within valid shelf-life date on container label",
    critical: true,
  },
  // Machine Mixing
  {
    id: "cc-q-05",
    code: "CC-05",
    section: "Machine Mixing",
    question: "Handler & Resin mixing ratio",
    tolerance: "4:1 (Resin : Hardener)",
    critical: true,
  },
  {
    id: "cc-q-06",
    code: "CC-06",
    section: "Machine Mixing",
    question: "Resin mixing timing",
    tolerance: "Automated cycle timing matches VAF setup",
    critical: false,
  },
  {
    id: "cc-q-07",
    code: "CC-07",
    section: "Machine Mixing",
    question: "Expired date (Hardener & Resin)",
    tolerance: "Both Hardener and Resin containers within expiry",
    critical: true,
  },
  {
    id: "cc-q-08",
    code: "CC-08",
    section: "Machine Mixing",
    question: "Sample check (Hardeners)",
    tolerance: "First-shot hardener sample verified & logged",
    critical: false,
  },
  {
    id: "cc-q-09",
    code: "CC-09",
    section: "Machine Mixing",
    question: "Temperature & Humidity",
    tolerance: "Recorded within booth specification limits",
    critical: false,
  },
  {
    id: "cc-q-10",
    code: "CC-10",
    section: "Machine Mixing",
    question: "MES verification",
    tolerance: "Batch lot and mixing status verified in MES",
    critical: true,
  },
  {
    id: "cc-q-11",
    code: "CC-11",
    section: "Machine Mixing",
    question: "Destructive Test",
    tolerance: "Scheduled destructive cure/adhesion test passed",
    critical: true,
  },
  // Visual
  {
    id: "cc-q-12",
    code: "CC-12",
    section: "Visual",
    question: "Check with VAF",
    tolerance: "Connector pin keep-out & visual inspection per VAF",
    critical: true,
  },
  {
    id: "cc-q-13",
    code: "CC-13",
    section: "Visual",
    question: "Sticker verification",
    tolerance: "Board/housing verification sticker placed & legible",
    critical: false,
  },
  // White Bonding
  {
    id: "cc-q-14",
    code: "CC-14",
    section: "White Bonding",
    question: "Follow VAF",
    tolerance: "Area / Position strictly matches VAF illustration",
    critical: false,
  },
  {
    id: "cc-q-15",
    code: "CC-15",
    section: "White Bonding",
    question: "Expire date",
    tolerance: "White bonding compound within expiry date",
    critical: true,
  },
  {
    id: "cc-q-16",
    code: "CC-16",
    section: "White Bonding",
    question: "Teroson bond",
    tolerance: "Teroson bond bead height & component anchorage verified",
    critical: false,
  },
  // Asymtek Machine
  {
    id: "cc-q-17",
    code: "CC-17",
    section: "Asymtek Machine",
    question: "Asymtek machine",
    tolerance: "Lacquering area clean, Pressure 90Psi, Maintenance records up to date",
    critical: true,
  },
  {
    id: "cc-q-18",
    code: "CC-18",
    section: "Asymtek Machine",
    question: "Correct program loading",
    tolerance: "Loaded Asymtek recipe matches active Item Code / Article",
    critical: true,
  },
  {
    id: "cc-q-19",
    code: "CC-19",
    section: "Asymtek Machine",
    question: "Expire date & viscosity of humiseal",
    tolerance: "Humiseal within shelf-life & Zahn cup viscosity spec",
    critical: true,
  },
  {
    id: "cc-q-20",
    code: "CC-20",
    section: "Asymtek Machine",
    question: "Temperature",
    tolerance: "22–27°C",
    critical: false,
  },
  {
    id: "cc-q-21",
    code: "CC-21",
    section: "Asymtek Machine",
    question: "Humidity",
    tolerance: "<70%",
    critical: false,
  },
  // Asymtek Rework
  {
    id: "cc-q-22",
    code: "CC-22",
    section: "Asymtek Rework",
    question: "Sample or drawing availability",
    tolerance: "Approved golden sample or coating drawing present at rework station",
    critical: false,
  },
  {
    id: "cc-q-23",
    code: "CC-23",
    section: "Asymtek Rework",
    question: "Lacquering is according to the drawing",
    tolerance: "Rework touch-up coating boundaries match engineering drawing",
    critical: true,
  },
  // PI Coating
  {
    id: "cc-q-24",
    code: "CC-24",
    section: "PI Coating",
    question: "PCB washing process before the coating",
    tolerance: "Pre-coat PCB wash completed & verified per SOP",
    critical: true,
  },
  {
    id: "cc-q-25",
    code: "CC-25",
    section: "PI Coating",
    question: "Contamination record after the PCB wash",
    tolerance: "Ionic/cleanliness contamination record signed post-wash",
    critical: true,
  },
  {
    id: "cc-q-26",
    code: "CC-26",
    section: "PI Coating",
    question: "V13070 thinner & lacquer viscosity & expire date",
    tolerance: "V13070 thinner & lacquer viscosity measured & expiry valid",
    critical: true,
  },
  {
    id: "cc-q-27",
    code: "CC-27",
    section: "PI Coating",
    question: "Oven profile",
    tolerance: "Curing oven temperature/conveyor profile verified & logged",
    critical: true,
  },
  // General
  {
    id: "cc-q-28",
    code: "CC-28",
    section: "General",
    question: "AOI program",
    tolerance: "Coating AOI program matches revision & verified with test board",
    critical: true,
  },
  {
    id: "cc-q-29",
    code: "CC-29",
    section: "General",
    question: "Sample & drawing availability of rework",
    tolerance: "Controlled rework reference sample & drawing available",
    critical: false,
  },
  {
    id: "cc-q-30",
    code: "CC-30",
    section: "General",
    question: "ESD/MSD Component handling",
    tolerance: "Shoe / Coat / Wrist band / Gloves / Cap / pen verified",
    critical: true,
  },
  {
    id: "cc-q-31",
    code: "CC-31",
    section: "General",
    question: "Use of PPE's",
    tolerance: "Chemical gloves, safety glasses, respirator mask worn",
    critical: true,
  },
  {
    id: "cc-q-32",
    code: "CC-32",
    section: "General",
    question: "VAF referring / Evidence",
    tolerance: "Operators actively referring to VAF with signed evidence",
    critical: false,
  },
  {
    id: "cc-q-33",
    code: "CC-33",
    section: "General",
    question: "Skill of operators according to skill matrix",
    tolerance: "Operators qualified for assigned station on skill matrix",
    critical: false,
  },
  {
    id: "cc-q-34",
    code: "CC-34",
    section: "General",
    question: "Operator EPF",
    tolerance: "Operator EPF # matches attendance & certified matrix",
    critical: false,
  },
  // Washing
  {
    id: "cc-q-35",
    code: "CC-35",
    section: "Washing",
    question: "Suitability of packing/handling method according to product",
    tolerance: "ESD racks/trays prevent board-to-board contact damage",
    critical: false,
  },
  {
    id: "cc-q-36",
    code: "CC-36",
    section: "Washing",
    question: "Product",
    tolerance: "Product ID & wash compatibility verified before cycle",
    critical: false,
  },
  {
    id: "cc-q-37",
    code: "CC-37",
    section: "Washing",
    question: "Hand washing",
    tolerance: "Approved brush/solvent and ESD grounding during hand wash",
    critical: false,
  },
  {
    id: "cc-q-38",
    code: "CC-38",
    section: "Washing",
    question: "Temperature",
    tolerance: "Wash & rinse solution temperature within documented range",
    critical: false,
  },
  {
    id: "cc-q-39",
    code: "CC-39",
    section: "Washing",
    question: "Machine washing",
    tolerance: "Washer pressure, DI water resistivity & cycle log verified",
    critical: true,
  },
];

function buildDepartmentSpecificQuestions(dept: DepartmentCode): ChecklistQuestion[] {
  if (dept === "CC") return CC_QUESTIONS;

  const specificMap: Partial<Record<DepartmentCode, ChecklistQuestion[]>> = {
    SMT: [
      {
        id: `${dept}-q-5`,
        code: `${dept}-05`,
        section: "Process Control",
        question: "Solder paste thaw, mixing & stencil exposure time log verified",
        tolerance: "Max 4h thaw window; stencil life < 8h; temperature 20–25°C",
        critical: true,
      },
      {
        id: `${dept}-q-6`,
        code: `${dept}-06`,
        section: "Process Control",
        question: "MSD components stored & handled per J-STD-033 floor life rules",
        tolerance: "Dry cabinet < 5% RH; HIC & floor-life timer label current",
        critical: true,
      },
      {
        id: `${dept}-q-7`,
        code: `${dept}-07`,
        section: "Process Control",
        question: "SPI & Reflow oven thermal profile verified against VAF recipe",
        tolerance: "Peak temp & TAL within IPC/customer profile tolerance",
        critical: true,
      },
    ],
    THT: [
      {
        id: `${dept}-q-5`,
        code: `${dept}-05`,
        section: "Wave & Hand Soldering",
        question: "Wave solder pot temperature, flux specific gravity & conveyor speed verified",
        tolerance: "Pot temp ±3°C of VAF target; daily dross cleaning logged",
        critical: true,
      },
      {
        id: `${dept}-q-6`,
        code: `${dept}-06`,
        section: "Wave & Hand Soldering",
        question: "Soldering iron tip temperature & tip-to-ground verification",
        tolerance: "Tip temp 350±10°C (lead-free); ground resistance < 2 Ohms",
        critical: true,
      },
    ],
    Wire_Harness: [
      {
        id: `${dept}-q-5`,
        code: `${dept}-05`,
        section: "Crimping & Termination",
        question: "Crimp height, width & pull-force test recorded at shift start & reel change",
        tolerance: "IPC/WHMA-A-620 Class 2/3 pull-force minimum met",
        critical: true,
      },
      {
        id: `${dept}-q-6`,
        code: `${dept}-06`,
        section: "Harness Board",
        question: "Harness layup board pins, routing diagram & continuity test fixture calibrated",
        tolerance: "Valid calibration tag; zero bent pins or faded markings",
        critical: true,
      },
    ],
    WH_IQC: [
      {
        id: `${dept}-q-5`,
        code: `${dept}-05`,
        section: "Incoming Inspection & Storage",
        question: "IQC AQL sampling records & CoC verification complete prior to stock release",
        tolerance: "Approved IQC Pass label on all released pallets/reels",
        critical: true,
      },
      {
        id: `${dept}-q-6`,
        code: `${dept}-06`,
        section: "Incoming Inspection & Storage",
        question: "Quarantine / Rejected material locked and isolated from released FIFO stock",
        tolerance: "Red NC tag attached; physical barrier / cage locked",
        critical: true,
      },
    ],
  };

  const baseQuestions: ChecklistQuestion[] = [
    {
      id: `${dept}-q-1`,
      code: `${dept}-01`,
      section: "General & ESD",
      question: "ESD/MSD handling compliance (Shoe, Coat, Wrist band, Gloves, Cap, Pen)",
      tolerance: "Daily ESD tester log 100% signed; mat ground resistance 10^6–10^9 Ω",
      critical: true,
    },
    {
      id: `${dept}-q-2`,
      code: `${dept}-02`,
      section: "General & ESD",
      question: "Use of required PPE's and safety guarding at active workstations",
      tolerance: "Safety glasses, ESD footwear, and task-specific PPE worn",
      critical: true,
    },
    {
      id: `${dept}-q-3`,
      code: `${dept}-03`,
      section: "Documentation & VAF",
      question: "Latest VAF, Work Instructions & golden sample available at workstation",
      tolerance: "Active revision matches ERP/MES; zero unapproved markups",
      critical: true,
    },
    {
      id: `${dept}-q-4`,
      code: `${dept}-04`,
      section: "Calibration & Equipment",
      question: "All measuring instruments, torque drivers & test jigs have valid calibration",
      tolerance: "Calibration sticker legible & within Due Date; seal intact",
      critical: true,
    },
  ];

  const extra = specificMap[dept] ?? [
    {
      id: `${dept}-q-5`,
      code: `${dept}-05`,
      section: "Process Control",
      question: `First-Article Inspection (FAI) & operator skill matrix verified for ${dept}`,
      tolerance: "FAI signed before batch run; operator EPF certified on matrix",
      critical: true,
    },
    {
      id: `${dept}-q-6`,
      code: `${dept}-06`,
      section: "Traceability",
      question: "WIP lot traceability, bin labeling & red reject bin segregation",
      tolerance: "100% bins labeled with Item Code & batch; rejects isolated",
      critical: false,
    },
  ];

  const fiveSCheck: ChecklistQuestion = {
    id: `${dept}-q-last`,
    code: `${dept}-0${baseQuestions.length + extra.length + 1}`,
    section: "5S & Housekeeping",
    question: "Workstation 5S compliance, shadow board tool return & clear yellow aisles",
    tolerance: "All tools in designated locations; exits & walkways unobstructed",
    critical: false,
  };

  return [...baseQuestions, ...extra, fiveSCheck];
}

function buildReferenceImages(dept: DepartmentCode): ReferenceImage[] {
  if (dept === "CC") {
    return [
      {
        id: "ref-cc-1",
        title: "CC Process & FRM/CC/06 Parameter Visual Standard",
        caption:
          "Reference Sheet 1: Mixing ratios (50:7 & 4:1), Asymtek 90Psi / 22–27°C / <70% RH, V13070 & Washing.",
        url: "/references/cc-frm-06-reference.svg",
        uploadedAt: "2026-11-01",
      },
      {
        id: "ref-cc-2",
        title: "EPA / ESD, PPE & 5S Workstation Standard",
        caption:
          "Reference Sheet 2: ESD Shoe/Coat/Wrist band/Gloves/Cap/Pen compliance & 5S zone discipline.",
        url: "/references/esd-5s-workstation-guide.svg",
        uploadedAt: "2026-11-01",
      },
    ];
  }

  return [
    {
      id: `ref-${dept}-1`,
      title: `${dept} — EPA / ESD & 5S Workstation Standard`,
      caption:
        "Reference Sheet 1: ESD grounding, Shoe/Coat/Wrist strap checks, shadow boards & yellow aisle clearance.",
      url: "/references/esd-5s-workstation-guide.svg",
      uploadedAt: "2026-11-01",
    },
    {
      id: `ref-${dept}-2`,
      title: `${dept} — Process Control, Calibration & Traceability Guide`,
      caption:
        "Reference Sheet 2: Calibration sticker verification, VAF revision control, FAI & red reject bin isolation.",
      url: "/references/process-quality-control-guide.svg",
      uploadedAt: "2026-11-01",
    },
  ];
}

function createUsers(): User[] {
  const leadershipAndAuditors: User[] = [
    {
      id: "usr-chief",
      name: "Rohan Jayawardena",
      username: "chief",
      password: "1234",
      role: "Audit Chief",
      epfNumber: "EPF-1001",
      createdAt: "2026-01-10",
    },
    {
      id: "usr-hod",
      name: "Dilshan Fernando",
      username: "hod",
      password: "1234",
      role: "Audit HOD",
      epfNumber: "EPF-1002",
      createdAt: "2026-01-10",
    },
    {
      id: "usr-auditmgr",
      name: "Nadeesha Wickramasinghe",
      username: "auditmgr",
      password: "1234",
      role: "Audit Manager",
      epfNumber: "EPF-1003",
      createdAt: "2026-01-10",
    },
    {
      id: "usr-auditor1",
      name: "Kasun Perera",
      username: "auditor1",
      password: "1234",
      role: "Auditor 1",
      epfNumber: "EPF-4102",
      createdAt: "2026-01-12",
    },
    {
      id: "usr-auditor2",
      name: "Tharindu Silva",
      username: "auditor2",
      password: "1234",
      role: "Auditor 2",
      epfNumber: "EPF-4187",
      createdAt: "2026-01-12",
    },
    {
      id: "usr-pcba-hod",
      name: "Ajith Bandara (Multi-Dept HOD)",
      username: "pcba_hod",
      password: "1234",
      role: "Department Head",
      department: "CC",
      departments: ["CC", "SMT", "THT"],
      epfNumber: "EPF-2050",
      createdAt: "2026-01-14",
    },
  ];

  const customDeptNames: Partial<
    Record<DepartmentCode, { head: string; manager: string; eng: string }>
  > = {
    CC: {
      head: "Chaminda Senanayake",
      manager: "Ishara Gunasekara",
      eng: "Nuwan Wijesinghe",
    },
    SMT: {
      head: "Pradeep Rajapaksa",
      manager: "Sanjeewa Bandara",
      eng: "Malith Dissanayake",
    },
    THT: {
      head: "Lakmal Pathirana",
      manager: "Chathurika Mendis",
      eng: "Dinesh Kumara",
    },
    Wire_Harness: {
      head: "Suresh Karunaratne",
      manager: "Anushka Herath",
      eng: "Gayantha Alwis",
    },
    WH_IQC: {
      head: "Mahesh Jayasinghe",
      manager: "Dilani Ratnayake",
      eng: "Supun Ekanayake",
    },
  };

  const firstNames = [
    "Amila",
    "Buddhika",
    "Chamara",
    "Dhanushka",
    "Eranga",
    "Gihan",
    "Harsha",
    "Janaka",
    "Kavinda",
    "Lasith",
    "Manjula",
    "Nalin",
    "Oshada",
    "Prasanna",
    "Ruwan",
  ];
  const lastNames = [
    "Perera",
    "De Silva",
    "Fernando",
    "Gamage",
    "Ranasinghe",
    "Seneviratne",
    "Weerasinghe",
    "Kodikara",
    "Peiris",
    "Bandara",
    "Liyanage",
    "Samaraweera",
    "Cooray",
    "Tennakoon",
    "Abeysekera",
  ];

  const deptUsers: User[] = [];
  DEPARTMENT_CODES.forEach((dept, idx) => {
    const slug = dept.toLowerCase();
    const names = customDeptNames[dept] ?? {
      head: `${firstNames[idx % firstNames.length]} ${lastNames[idx % lastNames.length]}`,
      manager: `${firstNames[(idx + 4) % firstNames.length]} ${lastNames[(idx + 3) % lastNames.length]}`,
      eng: `${firstNames[(idx + 8) % firstNames.length]} ${lastNames[(idx + 7) % lastNames.length]}`,
    };

    deptUsers.push(
      {
        id: `usr-${slug}-head`,
        name: `${names.head} (${dept} Head)`,
        username: `${slug}_head`,
        password: "1234",
        role: "Department Head",
        department: dept,
        epfNumber: `EPF-${2100 + idx * 3}`,
        createdAt: "2026-01-15",
      },
      {
        id: `usr-${slug}-mgr`,
        name: `${names.manager} (${dept} Mgr)`,
        username: `${slug}_manager`,
        password: "1234",
        role: "Department Manager",
        department: dept,
        epfNumber: `EPF-${2101 + idx * 3}`,
        createdAt: "2026-01-15",
      },
      {
        id: `usr-${slug}-eng`,
        name: `${names.eng} (${dept} Eng)`,
        username: `${slug}_eng`,
        password: "1234",
        role: "Department Engineer",
        department: dept,
        epfNumber: `EPF-${2102 + idx * 3}`,
        createdAt: "2026-01-15",
      }
    );
  });

  return [...leadershipAndAuditors, ...deptUsers];
}

function createChecklists(): Record<DepartmentCode, DepartmentChecklist> {
  const result = {} as Record<DepartmentCode, DepartmentChecklist>;
  for (const dept of DEPARTMENT_CODES) {
    const meta = DEPARTMENT_MAP[dept];
    result[dept] = {
      department: dept,
      formCode: meta.defaultFormCode,
      formVersion: dept === "CC" ? "Version 02" : "Version 01",
      questions: buildDepartmentSpecificQuestions(dept),
      referenceImages: buildReferenceImages(dept),
      updatedAt: "2026-11-25",
    };
  }
  return result;
}

function createWeeklySchedules(): WeeklyScheduleSlot[] {
  const w48 = DEMO_WEEKS[0];
  const w49 = DEMO_WEEKS[1];
  const w50 = DEMO_WEEKS[2];

  const w48Pairs: Array<[DayOfWeek, DepartmentCode, DepartmentCode, number, number]> = [
    ["Mon", "FN", "GD", 94, 91],
    ["Tue", "SW", "CC", 96, 89],
    ["Wed", "SMT", "THT", 87, 93],
    ["Thu", "Wire_Harness", "WH_IQC", 84, 90],
    ["Fri", "BL", "CA", 95, 92],
    ["Sat", "EMC", "PI", 91, 96],
  ];

  const w49Pairs: Array<
    [DayOfWeek, DepartmentCode, DepartmentCode, WeeklyScheduleSlot["status"], WeeklyScheduleSlot["status"]]
  > = [
    ["Mon", "CC", "SMT", "In Progress", "Scheduled"],
    ["Tue", "THT", "Wire_Harness", "Scheduled", "Scheduled"],
    ["Wed", "WH_IQC", "BL", "Scheduled", "Scheduled"],
    ["Thu", "CA", "EMC", "Scheduled", "Scheduled"],
    ["Fri", "PI", "SL", "Scheduled", "Scheduled"],
    ["Sat", "VT", "CE", "Scheduled", "Scheduled"],
  ];

  const w50Pairs: Array<[DayOfWeek, DepartmentCode, DepartmentCode]> = [
    ["Mon", "FN", "GD"],
    ["Tue", "SW", "CC"],
    ["Wed", "SMT", "WH_IQC"],
    ["Thu", "SL", "PI"],
    ["Fri", "VT", "CE"],
    ["Sat", "THT", "Wire_Harness"],
  ];

  const slots: WeeklyScheduleSlot[] = [];

  for (const [day, d1, d2, s1, s2] of w48Pairs) {
    slots.push(
      {
        id: `sched-${w48.weekKey}-${day}-auditor1`,
        weekKey: w48.weekKey,
        day,
        dateLabel: w48.dates[day],
        auditorSlot: "Auditor 1",
        department: d1,
        status: "Completed",
        scorePercent: s1,
        completedAt: `${w48.dates[day]} 15:40`,
        notes: "Completed per monthly factory audit cadence",
      },
      {
        id: `sched-${w48.weekKey}-${day}-auditor2`,
        weekKey: w48.weekKey,
        day,
        dateLabel: w48.dates[day],
        auditorSlot: "Auditor 2",
        department: d2,
        status: "Completed",
        scorePercent: s2,
        completedAt: `${w48.dates[day]} 16:15`,
        notes: "Completed per monthly factory audit cadence",
      }
    );
  }

  for (const [day, d1, d2, st1, st2] of w49Pairs) {
    slots.push(
      {
        id: `sched-${w49.weekKey}-${day}-auditor1`,
        weekKey: w49.weekKey,
        day,
        dateLabel: w49.dates[day],
        auditorSlot: "Auditor 1",
        department: d1,
        status: st1,
        notes: day === "Mon" ? "Active Monday floor audit (FRM/CC/06)" : "Scheduled weekly audit",
      },
      {
        id: `sched-${w49.weekKey}-${day}-auditor2`,
        weekKey: w49.weekKey,
        day,
        dateLabel: w49.dates[day],
        auditorSlot: "Auditor 2",
        department: d2,
        status: st2,
        notes: day === "Mon" ? "Active Monday cleanroom SMT line check" : "Scheduled weekly audit",
      }
    );
  }

  for (const [day, d1, d2] of w50Pairs) {
    slots.push(
      {
        id: `sched-${w50.weekKey}-${day}-auditor1`,
        weekKey: w50.weekKey,
        day,
        dateLabel: w50.dates[day],
        auditorSlot: "Auditor 1",
        department: d1,
        status: "Scheduled",
        notes: "Upcoming Week 50 rotation",
      },
      {
        id: `sched-${w50.weekKey}-${day}-auditor2`,
        weekKey: w50.weekKey,
        day,
        dateLabel: w50.dates[day],
        auditorSlot: "Auditor 2",
        department: d2,
        status: "Scheduled",
        notes: "Upcoming Week 50 rotation",
      }
    );
  }

  return slots;
}

function createYearlyPlan(): YearlyPlanRow[] {
  return DEPARTMENT_CODES.map((dept, deptIdx) => {
    const months = {} as Record<MonthKey, { status: YearlyCellStatus; auditorSlot?: "Auditor 1" | "Auditor 2" }>;
    MONTHS.forEach((month, mIdx) => {
      // Realistic cadence: each dept audited ~4-6 times/year across the 12 months
      const isActiveSlot = (deptIdx + mIdx) % 2 === 0 || (dept === "CC" && mIdx % 2 === 1);
      if (!isActiveSlot) {
        months[month] = { status: "Unscheduled" };
        return;
      }

      const auditorSlot = (deptIdx + mIdx) % 2 === 0 ? "Auditor 1" : "Auditor 2";
      if (mIdx < 10) {
        // Jan - Oct
        const isDelayed = (dept === "Wire_Harness" && mIdx === 9) || (dept === "SMT" && mIdx === 8);
        months[month] = {
          status: isDelayed ? "Delayed" : "Completed",
          auditorSlot,
        };
      } else if (mIdx === 10) {
        // Nov (current month end)
        months[month] = {
          status: dept === "CC" || dept === "SMT" ? "In Progress" : "Completed",
          auditorSlot,
        };
      } else {
        // Dec
        months[month] = {
          status: "Planned",
          auditorSlot,
        };
      }
    });

    return {
      department: dept,
      months,
    };
  });
}

function createInspections(): AuditInspectionRecord[] {
  return [
    {
      id: "insp-seed-1",
      weekKey: "2026-W48",
      day: "Tue",
      department: "CC",
      formCode: "FRM/CC/06",
      formVersion: "Version 02",
      metadata: {
        date: "2026-11-24",
        startTime: "09:15",
        endTime: "10:40",
        auditorEpf: "EPF-4187",
        itemCode: "GPV-CC-44108-R3",
      },
      auditorUserId: "usr-auditor2",
      auditorName: "Tharindu Silva",
      auditorSlot: "Auditor 2",
      responses: CC_QUESTIONS.slice(0, 8).map((q, idx) => ({
        questionId: q.id,
        code: q.code,
        section: q.section,
        question: q.question,
        tolerance: q.tolerance,
        status: idx === 2 ? "Fail" : "Pass",
        remarks:
          idx === 2
            ? "Manual mixing timer stopwatch missing at bench #2; log updated."
            : "Verified within tolerance.",
      })),
      fiveSFindings: [
        {
          id: "5s-seed-1",
          pillar: "2S Set in Order",
          location: "Manual Mixing Bench #2",
          observation: "Resin spatula holder unlabeled",
          actionRequired: "Apply laminated 2S tool tag",
          status: "Corrected",
        },
      ],
      passCount: 7,
      failCount: 1,
      naCount: 0,
      scorePercent: 89,
      submittedAt: "2026-11-24 10:45",
    },
    {
      id: "insp-seed-2",
      weekKey: "2026-W48",
      day: "Wed",
      department: "SMT",
      formCode: "FRM/SMT/08",
      formVersion: "Version 01",
      metadata: {
        date: "2026-11-25",
        startTime: "10:00",
        endTime: "11:10",
        auditorEpf: "EPF-4102",
        itemCode: "GPV-PCBA-88210",
      },
      auditorUserId: "usr-auditor1",
      auditorName: "Kasun Perera",
      auditorSlot: "Auditor 1",
      responses: buildDepartmentSpecificQuestions("SMT").map((q, idx) => ({
        questionId: q.id,
        code: q.code,
        section: q.section,
        question: q.question,
        tolerance: q.tolerance,
        status: idx === 4 ? "Fail" : "Pass",
        remarks:
          idx === 4
            ? "Solder paste thaw timestamp missing on Printer #2"
            : "Compliant during floor check",
      })),
      fiveSFindings: [
        {
          id: "5s-seed-2",
          pillar: "3S Shine",
          location: "SMT Line 1 Feeder Cart",
          observation: "Loose empty tape reels near aisle boundary",
          actionRequired: "Clear to ESD scrap bin immediately",
          status: "Open",
        },
      ],
      passCount: 7,
      failCount: 1,
      naCount: 0,
      scorePercent: 87,
      submittedAt: "2026-11-25 11:15",
    },
  ];
}

function createProblems(): AuditProblem[] {
  return [
    {
      id: "prob-101",
      code: "NC-2026-041",
      department: "CC",
      title: "Asymtek Machine Pressure Below 90 PSI & Humiseal Viscosity Log Incomplete",
      description:
        "During FRM/CC/06 audit of Asymtek Machine Line 1, supply air gauge read 82 PSI (specification: 90Psi) and morning shift Zahn cup humiseal viscosity check was unrecorded.",
      severity: "Major",
      status: "Open",
      areaOrLine: "Asymtek Machine — Booth #1",
      linkedQuestionCode: "CC-17",
      itemCode: "GPV-CC-44108-R3",
      reportedByUserId: "usr-auditor1",
      reportedByName: "Kasun Perera",
      reportedByRole: "Auditor 1",
      reportedAt: "2026-11-30 09:40",
    },
    {
      id: "prob-102",
      code: "NC-2026-040",
      department: "CC",
      title: "Manual Mixing Timer Verification Missing for 50:7 Resin/Hardener Batch",
      description:
        "Bench #2 manual mixing operator could not demonstrate 3 min. timed mix log for 50:7 resin/hardener batch; digital bench timer battery was depleted.",
      severity: "Minor",
      status: "Resolved",
      areaOrLine: "Manual Mixing Station #2",
      linkedQuestionCode: "CC-03",
      itemCode: "GPV-CC-44108-R3",
      reportedByUserId: "usr-auditor2",
      reportedByName: "Tharindu Silva",
      reportedByRole: "Auditor 2",
      reportedAt: "2026-11-24 10:25",
      solution: {
        rootCause:
          "Bench timer lacked scheduled weekly battery inspection and log sheet did not mandate start/stop timestamp columns.",
        correctiveAction:
          "Installed mains-powered countdown digital timer at Manual Mixing #2 and revised FRM/CC/06 bench sheet with mandatory Start/Stop time sign-off.",
        targetDate: "2026-11-26",
        completionDate: "2026-11-25",
        submittedByUserId: "usr-cc-head",
        submittedByName: "Chaminda Senanayake (CC Head)",
        submittedByRole: "Department Head",
        submittedAt: "2026-11-25 16:10",
      },
    },
    {
      id: "prob-103",
      code: "NC-2026-039",
      department: "SMT",
      title: "Solder Paste Thaw Log Missing & Two MSD Level-3 Reels Left Outside Dry Cabinet",
      description:
        "Solder paste jar on DEK Printer #2 lacked thaw start time label. Additionally, two opened MSL-3 IC reels were left on setup trolley outside <5% RH dry cabinet for >3 hours.",
      severity: "Critical",
      status: "Open",
      areaOrLine: "SMT Cleanroom — Line 2",
      linkedQuestionCode: "SMT-05",
      itemCode: "GPV-PCBA-88210",
      reportedByUserId: "usr-auditor1",
      reportedByName: "Kasun Perera",
      reportedByRole: "Auditor 1",
      reportedAt: "2026-11-28 11:05",
    },
    {
      id: "prob-104",
      code: "NC-2026-038",
      department: "SMT",
      title: "ESD Wrist Strap Daily Tester Sign-off Incomplete on Line 1",
      description:
        "Two operators at SMT Inspection Conveyor had no morning ESD wrist strap test log entry recorded before shift handover.",
      severity: "Major",
      status: "In Progress",
      areaOrLine: "SMT Line 1 — Post-Reflow AOI",
      linkedQuestionCode: "SMT-01",
      itemCode: "GPV-PCBA-88210",
      reportedByUserId: "usr-chief",
      reportedByName: "Rohan Jayawardena",
      reportedByRole: "Audit Chief",
      reportedAt: "2026-11-27 14:20",
      solution: {
        rootCause:
          "Shift-change briefing did not verify badge swipe entries on the turnstile ESD tester portal before line startup.",
        correctiveAction:
          "Configured automated supervisor alert on ESD turnstile software and conducting refresher briefing for all SMT Line Leaders.",
        targetDate: "2026-12-03",
        submittedByUserId: "usr-smt-mgr",
        submittedByName: "Sanjeewa Bandara (SMT Mgr)",
        submittedByRole: "Department Manager",
        submittedAt: "2026-11-28 09:15",
      },
    },
    {
      id: "prob-105",
      code: "NC-2026-037",
      department: "Wire_Harness",
      title: "Crimp Pull-Force Tester Calibration Sticker Expired at Press Station #4",
      description:
        "Digital pull-force gauge ID GPV-WH-019 showed calibration due date 2026-11-15 (15 days overdue) while still actively used for hourly crimp verification.",
      severity: "Major",
      status: "Open",
      areaOrLine: "Wire Harness — Terminal Press #4",
      linkedQuestionCode: "Wire_Harness-04",
      itemCode: "GPV-WH-31094",
      reportedByUserId: "usr-auditor1",
      reportedByName: "Kasun Perera",
      reportedByRole: "Auditor 1",
      reportedAt: "2026-11-26 14:50",
    },
    {
      id: "prob-106",
      code: "NC-2026-036",
      department: "WH_IQC",
      title: "Rejected Capacitor Lot Pallet Missing Red NC Hold Tag & Quarantine Segregation",
      description:
        "One rejected ceramic capacitor lot held for coplanarity defect was staged adjacent to released FIFO racks without a locked quarantine barrier or red NC hold tag.",
      severity: "Minor",
      status: "Resolved",
      areaOrLine: "IQC Receiving Bay — Rack B2",
      linkedQuestionCode: "WH_IQC-06",
      itemCode: "CAP-0805-10UF-X7R",
      reportedByUserId: "usr-auditor2",
      reportedByName: "Tharindu Silva",
      reportedByRole: "Auditor 2",
      reportedAt: "2026-11-26 15:35",
      solution: {
        rootCause:
          "Temporary overflow in quarantine cage caused IQC inspector to stage rejected pallet in adjacent receiving bay.",
        correctiveAction:
          "Cleared obsolete MRB items from locked Quarantine Cage, applied red NC-HOLD barcode tag, and enforced mandatory dual-signoff before staging.",
        targetDate: "2026-11-28",
        completionDate: "2026-11-27",
        submittedByUserId: "usr-wh_iqc-head",
        submittedByName: "Mahesh Jayasinghe (WH_IQC Head)",
        submittedByRole: "Department Head",
        submittedAt: "2026-11-27 17:05",
      },
    },
  ];
}

export function createInitialSeedState(): AuditSystemState {
  return {
    users: createUsers(),
    checklists: createChecklists(),
    weeklySchedules: createWeeklySchedules(),
    yearlyPlan: createYearlyPlan(),
    inspections: createInspections(),
    problems: createProblems(),
  };
}

export { CURRENT_WEEK_KEY };
