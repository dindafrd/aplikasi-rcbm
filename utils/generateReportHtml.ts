interface VibrationPoint {
  label: string; // contoh: "1V", "1H", "1A"
  value: number;
  color?: string; // opsional
}

interface VibrationMonth {
  month: string; // contoh: "June-25"
  points: VibrationPoint[];
}

export const generateReportHTML = (
  data: VibrationMonth[],
  fotoEquipment?: string,
  fotoPoint?: string,
  equipment?: string // ← tambahkan param equipment
) => {

  if (!data || data.length === 0) {
    return "<p>Tidak ada data vibrasi.</p>";
  }



  // 🧱 1️⃣ Mapping alarm limit per equipment
  // Mapping standar alarm limit tiap equipment
  const alarmLimits = {
    "Default": { A: 3.8, B: 7.5, C: 10, D: 10 },
    "pompa1a": { A: 0, B: 3.0, C: 7, D: 10 },
    "turbingeneratorunit1": { A: 0, B: 3.8, C: 7.5, D: 11.8 },
    "bfp1a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bfp1b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "idf1a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "idf1b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "paf1a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "saf1a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cccwp1a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "bwro1a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "swro1a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cwp1a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cwp1b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cep1a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cep1b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "acoilpump1": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "dcoilpump1": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "paf1b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "saf1b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "vacuumpump1a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "vacuumpump1b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cccwp1b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "bwro1b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "swro1b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },

    // ============
    // coal handling
    // =============

    "rollerscreen1": { A: 0, B: 4.6, C: 6.6, D: 7.6 },
    "rollerscreen2": { A: 0, B: 4.6, C: 6.6, D: 7.6 },
    "crusser1": { A: 0, B: 4.6, C: 7.1, D: 8.1 },
    "crusser2": { A: 0, B: 4.6, C: 7.1, D: 8.1 },
    "bc4_1": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc4_2": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc5_1": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc5_2": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc7_1": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc7_2": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc8_1": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc8_2": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc10_1": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bc10_2": { A: 0, B: 2.3, C: 4.5, D: 7.1 },

    // ============
    // unit 2
    // =============
    "turbingeneratorunit2": { A: 0, B: 3.8, C: 7.5, D: 11.8 },
    "idf2a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "idf2b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "paf2a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "paf2b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "saf2a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "saf2b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bfp2a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bfp2b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cwp2a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cwp2b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cep2a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cep2b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "acoilpump2": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "dcoilpump2": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "vacuumpump2a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "vacuumpump2b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cccwp2a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cccwp2b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },

    // ============
    // unit 2
    // =============
    "turbingeneratorunit3": { A: 0, B: 3.8, C: 7.5, D: 10 },
    "acoilpump3": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "dcoilpump3": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "jackingoilpump3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "jackingoilpump3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "firefightingjockeypump3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "firefightingjockeypump3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "firefightingpumpwithmotor": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "firefightingpumpwithdiesel": { A: 0, B: 2.8, C: 11, D: 18 },
    "cep3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cep3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "cep3c": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "wjp3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "wjp3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "ccwp3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "ccwp3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "swro3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "swro3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "bwro3a": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "bwro3b": { A: 0, B: 1.4, C: 2.8, D: 4.5 },
    "pafunit3": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "safunit3": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "ct3a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "ct3b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cwp3a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "cwp3b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bfp3a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "bfp3b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "raf3a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "raf3b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "idf3a": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
    "idf3b": { A: 0, B: 2.3, C: 4.5, D: 7.1 },
  };

  console.log(equipment);
  
  const limits = (equipment && equipment in alarmLimits)
    ? alarmLimits[equipment as keyof typeof alarmLimits]
    : alarmLimits["Default"];
  console.log(limits);
  

  const alarmLimitDisplay: Record<string, { label: string; color: string }> = {
    A: { label: limits.A.toString(), color: "bg-hijau" },
    B: { label: limits.B.toString(), color: "bg-kuning" },
    C: { label: limits.C.toString(), color: "bg-orange" },
    D: { label: limits.D.toString(), color: "bg-merah" },
  };

  const renderAlarmLimitSection = (
    limits: Record<string, { label: string; color: string }>
  ) => {
    const letters = Object.keys(limits);
    const limitRow = letters
      .map(
        (key) =>
          `<div class="border-1 h-10 flex justify-center items-center">≥${limits[key].label}</div>`
      )
      .join("");
    const colorRow = letters
      .map(
        (key) =>
          `<div class="${limits[key].color} border-1 flex justify-center items-center">${key}</div>`
      )
      .join("");

    return `
      <div class="bg-[#fff] w-screen px-24 py-5 text-center border-1 text-sm flex justify-center items-center">
        <div class="grid grid-5-cols grid-rows-2">
          <div
            class="row-span-2 border-1 flex justify-center items-center font-bold text-sm"
            style="word-wrap: normal; padding: 2px;"
          >
            ALARM LIMIT
          </div>
          ${limitRow}
          ${colorRow}
        </div>
      </div>
    `;
  };

  const rawLabels = data[0].points.map((p) => p.label);

  // Deteksi jumlah titik dari label, misal label: "1V", "2H", dst.
  const pointNumbers = Array.from(
    new Set(
      rawLabels.map((l) => l.replace(/[^0-9]/g, "")).filter((n) => n !== "")
    )
  ).sort((a, b) => Number(a) - Number(b));

  // Urutan arah tetap V, H, A
  const directions = ["V", "H", "A"];

  // Gabungkan supaya jadi 1V,1H,1A,2V,2H,2A,...
  const allLabels = pointNumbers
    .map((num) => directions.map((dir) => `${num}${dir}`))
    .flat();

  // Tetap pisahkan motor/generator jika kamu masih butuh
  const half = Math.ceil(allLabels.length / 2);
  const motorLabels = allLabels.slice(0, half);
  const generatorLabels = allLabels.slice(half);


  // Gantikan fungsi getCellColor-mu dengan ini
  const getCellColor = (val: number) => {
    // pastikan val adalah number (fallback ke 0 jika bukan)
    const value = typeof val === "number" && !isNaN(val) ? val : 0;

    // limits diasumsikan seperti: { A: 0, B: 3.8, C: 7.5, D: 10 }
    // jika D tidak ada, kita hanya pakai C/B/A
    const { A = 0, B = Infinity, C = Infinity, D } = limits as {
      A?: number;
      B?: number;
      C?: number;
      D?: number;
    };

    // urutkan pengecekan dari tertinggi ke terendah (inklusive)
    if (typeof D === "number" && value >= D) {
      return "bg-merah font-bold text-white"; // level D
    }
    if (typeof C === "number" && value >= C) {
      return "bg-orange font-semibold text-black"; // level C
    }
    if (typeof B === "number" && value >= B) {
      return "bg-kuning font-semibold text-black"; // level B
    }
    // kalau belum memenuhi B, berarti termasuk level A
    return "bg-hijau text-black";
  };

  function formatMonthLabel(dateStr: any) {
    // Ubah semua ke format "Nov 13"
    const parsed = new Date(dateStr);
    if (!isNaN(parsed.getTime())) {
      return parsed.toLocaleString("en-US", { month: "short", day: "2-digit" });
    }

    // Jika bukan format tanggal standar, parse manual
    const parts = dateStr.replace("-", " ").split(" ");
    if (parts.length === 2) {
      const [a, b] = parts;
      return isNaN(Number(a)) ? `${a} ${b}` : `${b} ${a}`;
    }
    return dateStr;
  }

  const tableHeader = `
    <thead>
      <tr>
        <th rowspan="3" class="border border-black px-1 py-1 bg-gray-100">BULAN</th>
        <th colspan="${allLabels.length}" class="border border-black bg-gray-100">
          TURBIN GENERATOR
        </th>
      </tr>
      <tr>
        ${generatorLabels.length > 0
      ? `
            <th colspan="${motorLabels.length}" class="border border-black bg-gray-100">MOTOR</th>
            <th colspan="${generatorLabels.length}" class="border border-black bg-gray-100">GENERATOR</th>
          `
      : `<th colspan="${motorLabels.length}" class="border border-black bg-gray-100">MOTOR</th>`
    }
      </tr>
      <tr>
        ${allLabels
      .map(
        (label) =>
          `<th class="border border-black px-1 py-1">${label}</th>`
      )
      .join("")}
      </tr>
    </thead>
  `;

  const today = new Date();
  const monthLabel = today.toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
  });

  const tableBody = data
    .map((row) => {
      // Karena row sudah punya month (string seperti "Nov 12" atau "Nov-25")
      const tanggalLabel = formatMonthLabel(row.month);


      const cells = row.points
        .map(
          (p) => `
      <td class="border border-black ${getCellColor(p.value)} text-center">
        ${p.value.toFixed(2)}
      </td>`
        )
        .join("");

      return `
    <tr>
      <td class="border border-black px-1 py-1 font-medium">${tanggalLabel}</td>
      ${cells}
    </tr>`;
    })
    .join("");


  const equipmentData: Record<string, any> = {
    turbingeneratorunit1: {
      name: "Turbin Generator #1",
      kks: "-",
      iso: "ISO 10816-2 (GROUP-2 RIGID)",
      group: "turbogen",
      spec: {
        leftTitle: "TURBINE",
        rightTitle: "GENERATOR",
        left: [
          ["Type, Mfg", "China Changjiang Energy Corp."],
          ["Rated Capacity", "37.5 MVA"],
          ["Rated Active Power", "30 MW"],
          ["Rated Stator Voltage", "6.3 kV Phase 3 Wire"],
          ["Rated Stator Current", "-"],
          ["Rated Speed", "3000 r/min"],
          ["Rated Frequency", "50 Hz"]
        ],
        right: [
          ["Manufacturer", "China Changjiang Energy Corp."],
          ["Speed", "3000 r/min"],
          ["Extraction", "6"],
          ["NCR", "30 MW"],
          ["Stages", "19"],
          ["Governor Type", "Digital Electric Hidroulic (WoodWard 505)"]
        ]
      }
    },
    idf1a: {
      name: "Motor ID Fan 1#1",
      kks: "08/09/2025",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK4003-4"],
          ["Speed", "985"],
          ["Power", "355 Kw"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6324"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    idf1b: {
      name: "Motor ID Fan 2#1",
      kks: "LJ10HNC10AN002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK4003-4"],
          ["Speed", "985"],
          ["Power", "355 Kw"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6324"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    paf1a: {
      name: "Motor Primary Air Fan 1#1",
      kks: "LJ10HLB10AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    paf1b: {
      name: "Motor Primary Air Fan 2#1",
      kks: "LJ10HLB10AN002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    saf1a: {
      name: "Motor Secondary Air Fan 1#1",
      kks: "LJ10HLB10AN003-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    saf1b: {
      name: "Motor Secondary Air Fan 2#1",
      kks: "LJ10HLB10AN003-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cccwp1a: {
      name: "Motor CCCWP 1#1",
      kks: "LJ10PGB10AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 280-4"],
          ["Speed", "980 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    bwro1a: {
      name: "Motor BWRO 1#1",
      kks: "LJ10GCK10AP005-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEUBKG020015FMBP3"],
          ["Speed", "2920 r/min"],
          ["Power", "11 kW"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "7309B"],
          ["Outboard Bearing", "6307C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "A96536974P11003"],
          ["Speed", "2920 r/min"],
          ["Power", "11 Kw"],
          ["Capacity", "21 m3/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    bwro1b: {
      name: "Motor BWRO 2#1",
      kks: "LJ10GCK10AP005-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEUBKG020015FMBP3"],
          ["Speed", "2920 r/min"],
          ["Power", "11 kW"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "7309B"],
          ["Outboard Bearing", "6307C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "A96536974P11003"],
          ["Speed", "2920 r/min"],
          ["Power", "11 Kw"],
          ["Capacity", "21 m3/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    swro1a: {
      name: "Motor SWRO 1#1",
      kks: "LJ10GCK10AP007-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEUBKG020015FMBP3"],
          ["Speed", "2970 r/min"],
          ["Power", "75"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    swro1b: {
      name: "Motor SWRO 2#1",
      kks: "LJ10GCK10AP008-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "-"],
          ["Speed", "2970 r/min"],
          ["Power", "75"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cwp1a: {
      name: "Motor CWP 355 Kw 1#1",
      kks: "LJ10PAC10AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLKK400-6"],
          ["Speed", "991"],
          ["Power", "315"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cwp1b: {
      name: "Motor CWP 355 Kw 2#1",
      kks: "LJ10PAC10AP002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLKK400-6"],
          ["Speed", "991"],
          ["Power", "315"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cep1a: {
      name: "Motor Condensat Pump 1#1",
      kks: "LJ10LCB10AP010-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLB 250-2-4"],
          ["Speed", "1430 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    cep1b: {
      name: "Motor Condensat Pump 2#1",
      kks: "LJ10LCB10AP020-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLB 250-2-4"],
          ["Speed", "1430 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "5LDIN"],
          ["Speed", "1480 rpm"],
          ["Power", "53 kW"],
          ["Capacity", "120 m3/h"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    bfp1a: {
      name: "Motor Boiler Feed Pump 1#1",
      kks: "LJ10LAC10AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "SY23372-1028, QINGJIANG"],
          ["Speed", "2980 rpm"],
          ["Power", "1000"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU 224EC"],
          ["Outboard Bearing", "6224/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "SHENYANG AST PUMP MANUFACTURING CO.,LTD"],
          ["Speed", "2980 rpm"],
          ["Capacity", "140"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    bfp1b: {
      name: "Motor Boiler Feed Pump 2#1",
      kks: "LJ10LAC10AP002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "SY23372-1028, QINGJIANG"],
          ["Speed", "2980 rpm"],
          ["Power", "1000"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU 224EC"],
          ["Outboard Bearing", "6224/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "SHENYANG AST PUMP MANUFACTURING CO.,LTD"],
          ["Speed", "2980 rpm"],
          ["Capacity", "140"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    acoilpump1: {
      name: "AC OIL PUMP UNIT 1",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    dcoilpump1: {
      name: "DC OIL PUMP UNIT 1",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    vacuumpump1a: {
      name: "Motor Vacuum Pump 1#1",
      kks: "LJ10MAG10AP011-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler / blade", "5"]
        ]
      }
    },
    vacuumpump1b: {
      name: "Motor Vacuum Pump 2#1",
      kks: "LJ10MAG10AP011-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler / blade", "5"]
        ]
      }
    },
    cccwp1b: {
      name: "Motor CCCWP 2#1",
      kks: "LJ10PGB10AP002-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 280-4"],
          ["Speed", "980 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },

    //==========
    // unit 2
    //==========

    idf2a: {
      name: "Motor ID Fan 1#2",
      kks: "LJ20HNC10AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK4003-4"],
          ["Speed", "985"],
          ["Power", "355 Kw"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6324"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    idf2b: {
      name: "Motor ID Fan 2#2",
      kks: "LJ20HNC10AN002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK4003-4"],
          ["Speed", "985"],
          ["Power", "355 Kw"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6324"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    paf2b: {
      name: "Motor Primary Air Fan 1#2",
      kks: "LJ20HLB10AN002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    paf2a: {
      name: "Motor Primary Air Fan 2#1",
      kks: "LJ10HLB10AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    saf2a: {
      name: "Motor Secondary Air Fan 1#2",
      kks: "LJ20HLB10AN003-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    saf2b: {
      name: "Motor Secondary Air Fan 2#2",
      kks: "LJ20HLB10AN004-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4001-4"],
          ["Speed", "1480 r/min"],
          ["Power", "280 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU324"],
          ["Outboard Bearing", "6224"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "QALG-217D"],
          ["Speed", "1450 r/min"],
          ["Pressure", "13500 Pa"],
          ["Flow Rate", "50000 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cep2a: {
      name: "Motor Condensat Pump 1#2",
      kks: "LJ20LCB10AP010-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLB 250-2-4"],
          ["Speed", "1430 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    cep2b: {
      name: "Motor Condensat Pump 2#2",
      kks: "LJ20LCB10AP020-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLB 250-2-4"],
          ["Speed", "1430 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "5LDIN"],
          ["Speed", "1480 rpm"],
          ["Power", "53 kW"],
          ["Capacity", "120 m3/h"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    bfp2a: {
      name: "Motor Boiler Feed Pump 1#2",
      kks: "LJ20LAC10AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "SY23372-1028, QINGJIANG"],
          ["Speed", "2980 rpm"],
          ["Power", "1000"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU 224EC"],
          ["Outboard Bearing", "6224/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "SHENYANG AST PUMP MANUFACTURING CO.,LTD"],
          ["Speed", "2980 rpm"],
          ["Capacity", "140"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    bfp2b: {
      name: "Motor Boiler Feed Pump 2#2",
      kks: "LJ20LAC10AP002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "SY23372-1028, QINGJIANG"],
          ["Speed", "2980 rpm"],
          ["Power", "1000"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "NU 224EC"],
          ["Outboard Bearing", "6224/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "SHENYANG AST PUMP MANUFACTURING CO.,LTD"],
          ["Speed", "2980 rpm"],
          ["Capacity", "140"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cwp2a: {
      name: "Motor CWP 355 Kw 1#2",
      kks: "LJ20PAC10AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLKK400-6"],
          ["Speed", "991"],
          ["Power", "315"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cwp2b: {
      name: "Motor CWP 355 Kw 2#1",
      kks: "LJ20PAC10AP002-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YLKK400-6"],
          ["Speed", "991"],
          ["Power", "315"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    acoilpump2: {
      name: "AC OIL PUMP UNIT 2",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    dcoilpump2: {
      name: "DC OIL PUMP UNIT 2",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    cccwp2a: {
      name: "Motor CCCWP 1#2",
      kks: "LJ20PGB10AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 280-4"],
          ["Speed", "980 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    cccwp2b: {
      name: "Motor CCCWP 2#2",
      kks: "LJ20PGB10AP002-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 280-4"],
          ["Speed", "980 rpm"],
          ["Power", "75 kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    turbingeneratorunit2: {
      name: "Turbin Generator #2",
      kks: "LJ20MAA10HB010-001",
      iso: "ISO 10816-2",
      group: "turbogen",
      spec: {
        leftTitle: "TURBINE",
        rightTitle: "GENERATOR",
        left: [
          ["Type, Mfg", "China Changjiang Energy Corp."],
          ["Rated Capacity", "37.5 MVA"],
          ["Rated Active Power", "30 MW"],
          ["Rated Stator Voltage", "6.3 kV Phase 3 Wire"],
          ["Rated Stator Current", "-"],
          ["Rated Speed", "3000 r/min"],
          ["Rated Frequency", "50 Hz"]
        ],
        right: [
          ["Manufacturer", "China Changjiang Energy Corp."],
          ["Speed", "3000 r/min"],
          ["Extraction", "6"],
          ["NCR", "30 MW"],
          ["Stages", "19"],
          ["Governor Type", "Digital Electric Hidroulic (WoodWard 505)"]
        ]
      }
    },
    vacuumpump2a: {
      name: "Motor Vacuum Pump 1#2",
      kks: "LJ20MAG10AP011-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "-"]
        ]
      }
    },
    vacuumpump2b: {
      name: "Motor Vacuum Pump 2#2",
      kks: "LJ20MAG10AP012-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2 - 250-6"],
          ["Speed", "980 rpm"],
          ["Power", "37kW"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "-"]
        ]
      }
    },

    //==========
    // unit 3
    //==========

    turbingeneratorunit3: {
      name: "Turbin Generator #3",
      kks: "-",
      iso: "ISO 10816-2 (GROUP 2 RIGID)",
      group: "turbogen",
      spec: {
        leftTitle: "TURBINE",
        rightTitle: "GENERATOR",
        left: [
          ["Type, Mfg", "Luoyang Generating Equipment Co., Ltd"],
          ["Rated Capacity", "37.5 MVA"],
          ["Rated Active Power", "30 MW"],
          ["Rated Stator Voltage", "6.3 kV"],
          ["Rated Stator Current", "3437 A"],
          ["Rated Speed", "3000 r/min"],
          ["Rated Frequency", "50 Hz"]
        ],
        right: [
          ["Manufacturer", "Qingdao Jieneng Steam Turbine"],
          ["Speed", "3000 r/min"],
          ["Extraction", "6"],
          ["NCR", "30 MW"],
          ["Stages", "18"],
          ["Governoor Type", "Digital Electric Hidraulic (WoodWard 505)"]
        ]
      }
    },
    acoilpump3: {
      name: "AC OIL PUMP UNIT 3",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEEBKB020175FM"],
          ["Speed", "2955"],
          ["Power", "132 kW"],
          ["House Power", "175 HP"],
          ["Inboard Bearing", "6314 C3"],
          ["Outboard Bearing", "6314 C3"],
          ["Current", "239 - 219 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    dcoilpump3: {
      name: "DC OIL PUMP UNIT 2",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEEBKB020175FM"],
          ["Speed", "2955"],
          ["Power", "132 kW"],
          ["House Power", "175 HP"],
          ["Inboard Bearing", "6314 C3"],
          ["Outboard Bearing", "6314 C3"],
          ["Current", "239 - 219 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    jackingoilpump3a: {
      name: "JACKING OIL PUMP 3A",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEEBKB020175FM"],
          ["Speed", "2955"],
          ["Power", "132 kW"],
          ["House Power", "175 HP"],
          ["Inboard Bearing", "6314 C3"],
          ["Outboard Bearing", "6314 C3"],
          ["Current", "239 - 219 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    jackingoilpump3b: {
      name: "JACKING OIL PUMP 3B",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEEBKB020175FM"],
          ["Speed", "2955"],
          ["Power", "132 kW"],
          ["House Power", "175 HP"],
          ["Inboard Bearing", "6314 C3"],
          ["Outboard Bearing", "6314 C3"],
          ["Current", "239 - 219 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    firefightingjockeypump3a: {
      name: "FIRE FIGHTING JOCKEY PUMP 3A",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "FSV2H15A0T65B"],
          ["Speed", "2930"],
          ["Power", "11 kW"],
          ["House Power", "15 HP"],
          ["Inboard Bearing", "6310 C3"],
          ["Outboard Bearing", "6308 C3"],
          ["Current", "22,2 / 12,8 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    firefightingjockeypump3b: {
      name: "FIRE FIGHTING JOCKEY PUMP 3B",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "FSV2H15A0T65B"],
          ["Speed", "2930"],
          ["Power", "11 kW"],
          ["House Power", "15 HP"],
          ["Inboard Bearing", "6310 C3"],
          ["Outboard Bearing", "6308 C3"],
          ["Current", "22,2 / 12,8 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    firefightingpumpwithmotor: {
      name: "FIRE FIGHTING PUMP WITH MOTOR UNIT 3",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "AEEBKB020175FM"],
          ["Speed", "2955"],
          ["Power", "132 kW"],
          ["House Power", "175 HP"],
          ["Inboard Bearing", "6314 C3"],
          ["Outboard Bearing", "6314 C3"],
          ["Current", "239 - 219 A"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    firefightingpumpwithdiesel: {
      name: "FIRE FIGHTING PUMP WITH MOTOR UNIT 3",
      kks: "-",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "JU6HUE3A"],
          ["Speed", "3000 r/min"],
          ["Brake Horse Power", "175 BHP"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    idf3a: {
      name: "Motor ID Fan 1#3",
      kks: "LJ03HNC10AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4504-6"],
          ["Speed", "990"],
          ["Power", "450"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU228E/C3"],
          ["Outboard Bearing", "6226/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "25 SB-P"],
          ["Speed", "2980 r/min"],
          ["Capacity", "165 m3/h"],
          ["Bearing Type", "Journal Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    idf3b: {
      name: "Motor ID Fan 2#3",
      kks: "LJ03HNC20AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4504-6"],
          ["Speed", "990"],
          ["Power", "450"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU228E/C3"],
          ["Outboard Bearing", "6226/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "25 SB-P"],
          ["Speed", "2980 r/min"],
          ["Capacity", "165 m3/h"],
          ["Bearing Type", "Journal Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    raf3a: {
      name: "Motor Recirculating Air Fan 1#3",
      kks: "LJ30HFC10AN011-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "Y2-250M-4-B3"],
          ["Speed", "1480"],
          ["Power", "55 kw"],
          ["Bearing Type", "Ball Bearing"],
          ["Inboard Bearing", "6314/CM"],
          ["Outboard Bearing", "6313/CM"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "3L63WC"],
          ["Speed", "1450 r/min"],
          ["Power", "5.5 Kw"],
          ["Flow Rate", "78 m3/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    raf3b: {
      name: "Motor Recirculating Air Fan 2#3",
      kks: "LJ03PAD11AN001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "Y2-250M-4-B3"],
          ["Speed", "1480"],
          ["Power", "55"],
          ["Bearing Type", "Ball Bearing"],
          ["Inboard Bearing", "6314/CM"],
          ["Outboard Bearing", "6313/CM"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cep3a: {
      name: "Motor Condensat Pump 1#3",
      kks: "LJ03LCB10AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "HN2-225"],
          ["Speed", "2970 r/min"],
          ["Power", "45 kW"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6313-2z"],
          ["Outboard Bearing", "6313-2z"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "Shandong Shuanglun Group Co.,Ltd"],
          ["Speed", "2950 r/min"],
          ["Power", "45 Kw"],
          ["Capacity", "52.5 m2/h"],
          ["Type Bearing", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "5"]
        ]
      }
    },
    cep3b: {
      name: "Motor Condensat Pump 2#3",
      kks: "LJ03LCB10AP002-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "HN2-225"],
          ["Speed", "2970 r/min"],
          ["Power", "45 kW"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6313-2z"],
          ["Outboard Bearing", "6313-2z"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "Shandong Shuanglun Group Co.,Ltd"],
          ["Speed", "2950 r/min"],
          ["Power", "45 Kw"],
          ["Capacity", "52.5 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cep3c: {
      name: "Motor Condensat Pump 3#3",
      kks: "LJ03LCB10AP003-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "HN2-225"],
          ["Speed", "2970 r/min"],
          ["Power", "45 kW"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6313-2z"],
          ["Outboard Bearing", "6313-2z"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "Shandong Shuanglun Group Co.,Ltd"],
          ["Speed", "2950 r/min"],
          ["Power", "45 Kw"],
          ["Capacity", "52.5 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    wjp3a: {
      name: "Motor Water jet Pump 1#3",
      kks: "LJ03MAJ10AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "HM2-20012-2"],
          ["Speed", "2950 r/min"],
          ["Power", "37 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6313"],
          ["Outboard Bearing", "6313"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "S125.100-200A	"],
          ["Speed", "2900 r/min"],
          ["Power", "37 Kw"],
          ["Capacity", "160 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    wjp3b: {
      name: "Motor Water jet Pump 2#3",
      kks: "LJ03MAJ10AP002-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "HM2-20012-2"],
          ["Speed", "2950 r/min"],
          ["Power", "37 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6313"],
          ["Outboard Bearing", "6313"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "S125.100-200A"],
          ["Speed", "2900 r/min"],
          ["Power", "37 Kw"],
          ["Capacity", "160 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    bfp3a: {
      name: "Motor Boiler Feed Pump 1#3",
      kks: "LJ03LAB11AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YKS450-2"],
          ["Speed", "2979 r/min"],
          ["Power", "1000 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU1022M/C3 6022/c3 "],
          ["Outboard Bearing", "NU1022M/C3 6022/c3 "],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "25SB-P"],
          ["Speed", "2980 r/min"],
          ["Power", "822 Kw	"],
          ["Capacity", "165 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    bfp3b: {
      name: "Motor Boiler Feed Pump 2#3",
      kks: "LJ03LAB12AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YKS450-2"],
          ["Speed", "2979 r/min"],
          ["Power", "1000 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU1022M/C3 6022/c3 "],
          ["Outboard Bearing", "NU1022M/C3 6022/c3 "],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "25SB-P"],
          ["Speed", "2980 r/min"],
          ["Power", "822 Kw	"],
          ["Capacity", "165 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cwp3a: {
      name: "Motor CWP 355 Kw 1#3",
      kks: "LJ00PAB11AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID))",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YKKL-450-6TH"],
          ["Speed", "989"],
          ["Power", "355"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6226"],
          ["Outboard Bearing", "7330B"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    cwp3b: {
      name: "Motor CWP 355 Kw 2#3",
      kks: "LJ00PAB12AP001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID))",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "YKKL-450-6TH"],
          ["Speed", "989"],
          ["Power", "355"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "6226"],
          ["Outboard Bearing", "7330B"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    pafunit3: {
      name: "Motor Primary Air Fan #3",
      kks: "LJ03HLB10AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4504-4"],
          ["Speed", "1490"],
          ["Power", "630"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU226E/C3"],
          ["Outboard Bearing", "6228/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "G6-30 19.50"],
          ["Speed", "1485 r/min"],
          ["Power", "630 Kw"],
          ["Flow Rate", "400871 m2/h"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    safunit3: {
      name: "Motor Secondary Air Fan #3",
      kks: "LJ03HLB20AN001-001",
      iso: "ISO 10816-3 (GROUP 1 RIGID)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YKK 4504-4"],
          ["Speed", "1485"],
          ["Power", "400"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "NU224EC"],
          ["Outboard Bearing", "6224/C3"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "G6-40 16.20"],
          ["Speed", "1485 r/min"],
          ["Power", "400 Kw"],
          ["Flow Rate", "87120 m2/h"],
          ["Bearing Type", "Journal Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    ccwp3a: {
      name: "Motor CCWP 1#3",
      kks: "LJ00PGB11AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "EN60034 IEC 60034/60072"],
          ["Speed", "1480 r/min"],
          ["Power", "55 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "200SS35"],
          ["Speed", "1480 r/min"],
          ["Power", "55 Kw"],
          ["Capacity", "500 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "6"]
        ]
      }
    },
    ccwp3b: {
      name: "Motor CCWP 2#3",
      kks: "LJ00PGB21AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "EN60034 IEC 60034/60072"],
          ["Speed", "1480 r/min"],
          ["Power", "55 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "200SS35"],
          ["Speed", "1480 r/min"],
          ["Power", "55 Kw"],
          ["Capacity", "500 m2/h"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "6"]
        ]
      }
    },
    bwro3a: {
      name: "Motor BWRO 1#3",
      kks: "LJ00GCK21AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "DPVSF18-120"],
          ["Speed", "2924"],
          ["Power", "11"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", ""],
          ["Speed", ""],
          ["Power", ""],
          ["Capacity", ""],
          ["Inboard Bearing", ""],
          ["Onboard Bearing", ""],
          ["Total Blade", ""],
        ]
      }
    },
    bwro3b: {
      name: "Motor BWRO 2#3",
      kks: "LJ00GCK22AP001-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "DPVSF18-120"],
          ["Speed", "2924"],
          ["Power", "11"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", ""],
          ["Speed", ""],
          ["Power", ""],
          ["Capacity", ""],
          ["Inboard Bearing", ""],
          ["Onboard Bearing", ""],
          ["Total Blade", ""],
        ]
      }
    },
    swro3a: {
      name: "Motor SWRO 1#3",
      kks: "LJ00GCF11AT002-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    swro3b: {
      name: "Motor SWRO 2#3",
      kks: "LJ00GCF12AT002-001",
      iso: "ISO 10816-3 (GROUP 2 RIGID)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "444TSTFN14502AA"],
          ["Speed", "3570"],
          ["Power", "75 kw"],
          ["Bearing Type", "Roller bearing"],
          ["Inboard Bearing", "6313"],
          ["Outboard Bearing", "6313"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    ct3a: {
      name: "Motor Cooling tower 1#3",
      kks: "LJ00PBN11AN001-001",
      iso: "ISO 10816-3 (GROUP 2 FLECIBLE)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YHN2-225"],
          ["Speed", "1470"],
          ["Power", "18"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Flexible"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    ct3b: {
      name: "Motor Cooling tower 2#3",
      kks: "LJ00PBN11AN001-001",
      iso: "ISO 10816-3 (GROUP 2 FLECIBLE)",
      group: "motorfan",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "FAN",
        left: [
          ["Type, Mfg", "YHN2-225"],
          ["Speed", "1470"],
          ["Power", "18"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Flexible"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },

    //==========
    // coal handling
    //==========

    rollerscreen1: {
      name: "ROLLER SCREEN 1",
      kks: "LJ00EBA21AF008-001",
      iso: "ISO 10816-3 (GROUP 2 FLECXBLE)",
      group: "motorroller",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "ROLLER",
        left: [
          ["Type, Mfg", "Y160L-4"],
          ["Speed", "1460 r/min"],
          ["Power", "15 Kw"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Flexible"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    rollerscreen2: {
      name: "ROLLER SCREEN 2",
      kks: "LJ00EBC20AT002-001",
      iso: "ISO 10816-3 (GROUP 2 FLECIBLE)",
      group: "motorroller",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "ROLLER",
        left: [
          ["Type, Mfg", "Y160L-4"],
          ["Speed", "1460 r/min"],
          ["Power", "15 Kw"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Flexible"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Blade", "-"]
        ]
      }
    },
    crusser1: {
      name: "Motor Crusser 185kW 1",
      kks: "LJ00EBC10AT001-001",
      iso: "ISO 10816-3 (GROUP 2 FLEXIBLE)",
      group: "motorroller",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "CRUSHER",
        left: [
          ["Type, Mfg", "Y2-355L2-8"],
          ["Speed", "740 r/min"],
          ["Power", "185 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "-"]
        ]
      }
    },
    crusser2: {
      name: "Motor Crusser 185kW 2",
      kks: "LJ00EBC10AT002-001",
      iso: "ISO 10816-3 (GROUP 2 FLEXIBLE)",
      group: "motorroller",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "CRUSHER",
        left: [
          ["Type, Mfg", "Y2-355L2-8"],
          ["Speed", "740 r/min"],
          ["Power", "185 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Type Bearing", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
          ["Total Impeler", "-"]
        ]
      }
    },  
    bc4_1: {
      name: "BC 4.1",
      kks: "LJ00EBA11AF004-001",
      iso: "ISO 10816-3 (GROUP 2 EXLIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2-200L-4"],
          ["Speed", "1470 r/min"],
          ["Power", "30 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "290820"],
          ["Speed", "-"],
          ["Power", "30 Kw"],
          ["Capacity", "300 t/h"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc4_2: {
      name: "BC 4.2",
      kks: "LJ00EBA21AF004-001",
      iso: "ISO 10816-3 (GROUP 2 EXLIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2-200L-4"],
          ["Speed", "1470 r/min"],
          ["Power", "30 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "290820"],
          ["Speed", "-"],
          ["Power", "30 Kw"],
          ["Capacity", "300 t/h"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc5_1: {
      name: "BC 5.1",
      kks: "LJ00EBA11AF005-001",
      iso: "ISO 10816-3 (GROUP 2 EXLIBLE)",
      group: "motordrive",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "DRIVE",
        left: [
          ["Type, Mfg", "Y2-2805-6"],
          ["Speed", "980 r/min"],
          ["Power", "45 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "290822"],
          ["Speed", "-"],
          ["Power", "45 Kw"],
          ["Capacity", "300 t/h"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc5_2: {
      name: "BC 5.2",
      kks: "LJ00EBA21AF005-001",
      iso: "ISO 10816-3 (GROUP 2 EXLIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2-2805-6"],
          ["Speed", "980 r/min"],
          ["Power", "45 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "290822"],
          ["Speed", "-"],
          ["Power", "45 Kw"],
          ["Capacity", "300 t/h"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc7_1: {
      name: "BC 7.1",
      kks: "LJ00EBA11AF006-001",
      iso: "ISO 10816-3 (GROUP 2 EXLIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2-315S-6"],
          ["Speed", "990 r/min"],
          ["Power", "75 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "290821"],
          ["Speed", "-"],
          ["Power", "30 Kw"],
          ["Capacity", "300 t/h"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc7_2: {
      name: "BC 7.2",
      kks: "LJ00EBA21AF006-001",
      iso: "ISO 10816-3 (GROUP 2 EXLIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "Y2-315S-6"],
          ["Speed", "990 r/min"],
          ["Power", "75 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "290821"],
          ["Speed", "-"],
          ["Power", "30 Kw"],
          ["Capacity", "300 t/h"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc8_1: {
      name: "BC 8.1",
      kks: "LJ00EBA11AF007-001",
      iso: "ISO 10816-3 (GROUP 2 FLEXIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "-"],
          ["Speed", "1460 r/min"],
          ["Power", "15 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc8_2: {
      name: "BC 8.2",
      kks: "LJ00EBA21AF007-001",
      iso: "ISO 10816-3 (GROUP 2 FLEXIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "-"],
          ["Speed", "1460 r/min"],
          ["Power", "15 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc10_1: {
      name: "BC 10.1",
      kks: "LJ00EBA11AF008-001",
      iso: "ISO 10816-3 (GROUP 2 FLECIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "-"],
          ["Speed", "1470 r/min"],
          ["Power", "18.5 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
    bc10_2: {
      name: "BC 10.2",
      kks: "LJ00EBA21AF008-001",
      iso: "ISO 10816-3 (GROUP 2 FLECIBLE)",
      group: "motorpompa",
      spec: {
        leftTitle: "MOTOR",
        rightTitle: "POMPA",
        left: [
          ["Type, Mfg", "-"],
          ["Speed", "1470 r/min"],
          ["Power", "18.5 Kw"],
          ["Bearing Type", "Roller Bearing"],
          ["Inboard Bearing", "-"],
          ["Outboard Bearing", "-"],
          ["Rotor Bar", "-"],
          ["Foundation", "Rigid"]
        ],
        right: [
          ["Type, Mfg", "-"],
          ["Speed", "-"],
          ["Power", "-"],
          ["Capacity", "-"],
          ["Bearing Type", "-"],
          ["Inboard Bearing", "-"],
          ["Onboard Bearing", "-"],
        ]
      }
    },
  };
  const eqKey = equipment?.toLowerCase() ?? "";
  const eq = equipmentData[eqKey];

  const spec = eq?.spec;


  if (!eq) {
    console.warn("Equipment tidak ditemukan:", equipment);
  }

  const generateSpecRows = (items: string[][]) => {
    return items
      .map(
        ([label, value]) => `
          <div style="
            display: flex;
            width: 100%;
            border: 1px solid #000;
            box-sizing: border-box;
          ">
            
            <div style="
              width: 30%;
              display: flex;
              align-items: flex-start;
              padding: 2px;
              border-right: 1px solid #000;
              font-size: 13px;
              word-break: break-word;
              box-sizing: border-box;
            ">
              ${label}
            </div>
  
            <div style="
              width: 5%;
              display: flex;
              justify-content: center;
              align-items: flex-start;
              padding-top: 2px;
              border-right: 1px solid #000;
              font-size: 13px;
              box-sizing: border-box;
            ">
              :
            </div>
  
            <div style="
              width: 65%;
              display: flex;
              align-items: flex-start;
              padding: 2px;
              font-size: 13px;
              word-break: break-word;
              box-sizing: border-box;
            ">
              ${value}
            </div>
  
          </div>
        `
      )
      .join("");
  };
  



  const equipmentSpec = spec
    ? `
      <div class="flex w-screen">
        <div class="bg-abu w-setengah p-2 text-center border-1 text-sm">
            <p class="font-bold">${spec.leftTitle}</p>
        </div>
        <div class="bg-abu w-setengah p-2 text-center border-1 text-sm">
            <p class="font-bold">${spec.rightTitle}</p>
        </div>
      </div>

      <div class="flex w-screen">
        <!-- LEFT COLUMN -->
        <div class="w-setengah border-1 ">
            ${generateSpecRows(spec.left)}
        </div>

        <!-- RIGHT COLUMN -->
        <div class="w-setengah border-1 ">
            ${generateSpecRows(spec.right)}
        </div>
      </div>
      `
    : "";



  const todayini = new Date()
    .toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .replace(/ /g, "-")
    .toUpperCase();


  const equipmentHeader = `
  <div class="w-screen flex flex-row border-1">
    <div class="w-seperempat border-1 flex flex-col justify-center items-center">
        <p class="font-bold border-1 w-full text-sm">EQUIPMENT</p>
        <p class="font-bold border-1 w-full text-sm">KKS</p>
        <p class="font-bold border-1 w-full text-sm">EQUIPMENT CLASS</p>
        <p class="font-bold border-1 w-full text-sm">TGL PENGUKURAN</p>
    </div>

    <div class="border-1 flex flex-col justify-center items-center">
        <p class="font-bold border-1 w-full text-sm px-1">:</p>
        <p class="font-bold border-1 w-full text-sm px-1">:</p>
        <p class="font-bold border-1 w-full text-sm px-1">:</p>
        <p class="font-bold border-1 w-full text-sm px-1">:</p>
    </div>

    <div class="w-setengah border-1 flex flex-col justify-center items-center">
        <p class="px-1 border-1 w-full text-sm">${eq?.name ?? "-"}</p>
        <p class="px-1 border-1 w-full text-sm">${eq?.kks ?? "-"}</p>
        <p class="px-1 border-1 w-full text-sm">${eq?.iso ?? "-"}</p>
        <p class="px-1 border-1 w-full text-sm">${todayini}</p>
    </div>
    <div class="w-seperdelapan border-1 flex justify-center items-center">
        <p class="px-1 text-xs text-center">STATUS VIBRASI</p>
    </div>
    <div class="w-seperdelapan border-1 bg-hijau flex justify-center items-center">
        <p class="px-1 text-xs text-center">NORMAL</p>
    </div>
  </div>
`;



  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <style>
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
            }

            .bg-red-600 {
                background-color: #dc2626;
                /* Tailwind red-600 */
            }

            .bg-yellow-400 {
                background-color: #facc15;
                /* Tailwind yellow-400 */
            }

            .bg-green-600 {
                background-color: #16a34a;
                /* Tailwind green-600 */
            }

            body {
                font-family: Arial, sans-serif;
                width: 100vw;
            }

            .flex {
                display: flex;
            }

            .flex-row {
                flex-direction: row;
            }

            .flex-col {
                flex-direction: column;
            }

            .justify-center {
                justify-content: center;
            }

            .items-center {
                align-items: center;
            }

            .text-center {
                text-align: center;
            }

            .font-bold {
                font-weight: bold;
            }

            .border-1 {
                border: 1px solid black;
            }

            .w-screen {
                width: 100vw;
            }

            .w-full {
                width: 100%;
            }

            .w-1\/4 {
                width: 25%;
            }

            .w-2\/4 {
                width: 50%;
            }

            .w-1\/2 {
                width: 50%;
            }

            .w-1\/8 {
                width: 12.5%;
            }

            .w-10\/30 {
                width: 33.3333%;
            }

            .w-20\/30 {
                width: 66.6667%;
            }

            .w-1\/30 {
                width: 3.3333%;
            }

            .h-1\/4 {
                height: 25%;
            }

            .h-\[25px\] {
                height: 25px;
            }

            .w-duadaritiga {
                width: 68%
            }

            .w-titik-dua {
                width: 3.3333%;
            }

            .px-1 {
                padding-left: 0.25rem;
                padding-right: 0.25rem;
            }

            .px-2 {
                padding-left: 0.5rem;
                padding-right: 0.5rem;
            }

            .p-2 {
                padding: 0.5rem;
            }

            .p-3 {
                padding: 0.75rem;
            }

            .p-4 {
                padding: 1rem;
            }

            .p-5 {
                padding: 1.25rem;
            }

            .py-1 {
                padding-top: 0.25rem;
                padding-bottom: 0.25rem;
            }

            .py-5 {
                padding-top: 1rem;
                padding-bottom: 1rem;
            }
            .py-10 {
                padding-top: 2.5rem;
                padding-bottom: 2.5rem;
            }

            w-sepertiga {
                width: 33.3333%;
            }

            .px-24 {
                padding-left: 6rem;
                padding-right: 6rem;
            }

            .pl-1 {
                padding-left: 0.25rem;
            }

            .mb-2 {
                margin-bottom: 0.5rem;
            }

            .mt-4 {
                margin-top: 1rem;
            }

            .text-sm {
                font-size: 0.875rem;
            }

            .text-xs {
                font-size: 0.75rem;
            }

            .text-lg {
                font-size: 1.125rem;
            }

            .text-white {
                color: white;
            }

            .font-medium {
                font-weight: 500;
            }

            .bg-abu {
                background-color: #bfbfbf;
            }

            .bg-hijau {
                background-color: #00b04f;
            }

            .bg-kuning {
                background-color: #ffff00;
            }

            .bg-orange {
                background-color: #ffbf00;
            }

            .bg-merah {
                background-color: #ff0000;
            }

            .bg-\[\#fff\] {
                background-color: #ffffff;
            }

            .bg-green-600 {
                background-color: #16a34a;
            }

            .bg-yellow-400 {
                background-color: #facc15;
            }

            .bg-gray-100 {
                background-color: #f3f4f6;
            }

            .border-black {
                border-color: black;
            }

            .overflow-x-auto {
                overflow-x: auto;
            }

            .grid {
                display: grid;
            }

            .grid-rows-2 {
                grid-template-rows: repeat(2, auto);
            }

            .row-span-2 {
                grid-row: span 2 / span 2;
            }

            .col-start-2 {
                grid-column-start: 2;
            }

            .col-start-3 {
                grid-column-start: 3;
            }

            .col-start-4 {
                grid-column-start: 4;
            }

            .col-start-5 {
                grid-column-start: 5;
            }

            .row-start-2 {
                grid-row-start: 2;
            }

            table {
                border-collapse: collapse;
            }

            .w-setengah {
                width: 50%;
            }

            th,
            td {
                border: 1px solid black;
                padding: 0.25rem 0.5rem;
            }

            th {
                background-color: #f3f4f6;
            }

            .w-full.max-w-lg {
                max-width: 32rem;
            }

            .text-left {
                text-align: left;
            }

            .justify-center.items-center {
                justify-content: center;
                align-items: center;
            }

            .row {
                flex-direction: row;
            }

            .h-2\/7 {
                height: calc(100% / 7 * 2);
            }

            .grid-5-cols {
                grid-template-columns: repeat(5, 6rem);
                grid-template-rows: repeat(2, 2rem);
            }

            img {
                max-width: 100%;
                height: auto;
            }

            .w-seperdelapan {
                width: 12.5%;
            }

            .w-seperempat {
                width: 25%;
            }

            h2 {
                margin-bottom: 0.5rem;
            }

            </style>
    </head>
    <body>
      <!-- HEADER -->
      <div class="flex flex-row w-screen">
        <div class="w-seperempat border-1 flex px-2 justify-center items-center">
          <img src="https://gvjkofakwglhtrqvmddd.supabase.co/storage/v1/object/public/images/alat/plnip.png" width="183" alt="" />
        </div>
        <div class="w-setengah border-1 flex flex-col justify-center items-center">
          <p class="font-bold border-1 w-full text-center">PT. PLN INDONESIA POWER</p>
          <p class="font-bold border-1 w-full text-center">UNIT BISNIS PEMBANGKITAN JERANJANG</p>
          <p class="font-bold border-1 w-full text-center">BIDANG ENJINERING</p>
          <p class="font-bold border-1 w-full text-center">LAPORAN PDM TEKNOLOGI VIBRASI</p>
        </div>
        <div class="w-seperempat border-1">
          <p class="border-1 w-full h-1/4 px-1 text-sm">No. Dok : FORM.JRG.F.05.001</p>
          <p class="border-1 w-full h-1/4 px-1 text-sm">Tgl. Terbit : 1 Sep 2016</p>
          <p class="border-1 w-full h-1/4 px-1 text-sm">REV : 00</p>
          <p class="border-1 w-full h-1/4 px-1 text-sm">Hal : -</p>
        </div>
      </div>

      <!-- FOTO SECTION -->
      <div class="bg-abu w-screen p-3 text-center border-1">
        <p class="font-bold">DETAIL REPORT VIBRASI</p>
      </div>
      <div class="w-screen border-1 h-[25px]"></div>
      ${equipmentHeader}
<div class="w-screen border-1 h-[25px]"></div>
      ${equipmentSpec}

      <div class="w-screen border-1 h-[25px]"></div>

      <div class="flex w-screen">
        <div class="bg-abu w-setengah p-2 text-center border-1 text-sm">
          <p class="font-bold">FOTO EQUIPMENT</p>
        </div>
        <div class="bg-abu w-setengah p-2 text-center border-1 text-sm">
          <p class="font-bold">POINT PENGUKURAN</p>
        </div>
      </div>

      ${fotoEquipment || fotoPoint
      ? `
        <div class="flex w-screen">
          ${fotoEquipment
        ? `<div class="bg-[#fff] w-setengah p-5 text-center border-1 text-sm">
                    <img src="${fotoEquipment}" alt="Foto Equipment" style="max-width:80%;height:180px;object-fit:contain;" />
                 </div>`
        : ""
      }
          ${fotoPoint
        ? `<div class="bg-[#fff] w-setengah p-5 text-center border-1 text-sm">
                    <img src="${fotoPoint}" alt="Point Pengukuran" style="max-width:80%;height:180px;object-fit:contain;" />
                 </div>`
        : ""
      }
        </div>`
      : ""
    }

      <!-- ALARM LIMIT -->
      ${renderAlarmLimitSection(alarmLimitDisplay)}

      <!-- DATA VIBRASI -->
      <div class="bg-abu p-2 text-center border-1 text-sm w-screen">
        <p class="font-bold">DATA VIBRASI OVERALL</p>
      </div>

      <div class="flex flex-col items-center p-4 w-full">
          <div class="flex flex-col items-center p-4 w-full">
            <div class="overflow-x-auto w-full flex justify-center">
              <div style="zoom:0.85;">
            <table class="border border-black text-sm text-center table-auto whitespace-nowrap">
                ${tableHeader}
                <tbody>${tableBody}</tbody>
              </table>
            </div>
          </div>
        </div>
    </body>
  </html>`;
};
