import * as XLSX from "xlsx";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

interface VibrationPoint {
  label: string;
  value: number | string;
}

interface VibrationMonth {
  month: string;
  points: VibrationPoint[];
}

interface ExcelOptions {
  equipment: string;
  unit: string;
  tech: string;
  jenisPekerjaan: string;
  vibrationData: VibrationMonth[];
}

export async function generateVibrationExcel({
  equipment,
  unit,
  tech,
  jenisPekerjaan,
  vibrationData,
}: ExcelOptions) {
  try {
    // 🔹 Siapkan data header
    const rows: any[] = [
      ["LAPORAN VIBRASI"],
      [],
      ["Teknisi", tech],
      ["Unit", unit],
      ["Equipment", equipment],
      ["Jenis Pekerjaan", jenisPekerjaan],
      [],
      ["Posisi", "Nilai Vibrasi (mm/s)"],
    ];

    // 🔹 Masukkan data vibrasi
    vibrationData.forEach((monthData) => {
      rows.push([]);
      rows.push([`Bulan: ${monthData.month}`]);
      rows.push(["Label", "Nilai"]);
      monthData.points.forEach((p) => {
        rows.push([p.label, p.value]);
      });
    });

    // 🔹 Buat worksheet & workbook
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Vibrasi");

    // 🔹 Simpan sementara di perangkat
    const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
    const fileName = `laporan-vibrasi-${equipment}-${Date.now()}.xlsx`;
    const fileUri = FileSystem.cacheDirectory + fileName;

    await FileSystem.writeAsStringAsync(fileUri, wbout, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // 🔹 Bagikan / buka file Excel
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        dialogTitle: "Bagikan Laporan Vibrasi Excel",
      });
    } else {
      alert("Sharing tidak tersedia di perangkat ini.");
    }

    return fileUri;
  } catch (err: any) {
    console.error("Gagal generate Excel:", err);
    throw err;
  }
}
