/**
 * Web export utils — langsung download file Excel via browser.
 * Tidak butuh expo-file-system atau expo-sharing.
 */
import * as XLSX from 'xlsx';
import { RekapAbsensiHarian } from '../services/absensiApi';
import { formatTanggalSingkat } from './qrAbsensi';

export const exportRekapAbsensiToExcel = async (
  rekapList: RekapAbsensiHarian[],
  matkulNama: string,
  kelasNama: string
) => {
  try {
    const data: any[] = [];
    
    rekapList.forEach((rekap) => {
      const tanggalStr = formatTanggalSingkat(rekap.tanggal);
      
      const processRecords = (records: any[], statusLabel: string) => {
        records.forEach((r) => {
          data.push({
            Tanggal: tanggalStr,
            NIM: r.mahasiswa_nim || (r.nim_nip ?? '-'),
            'Nama Mahasiswa': r.mahasiswa_name || (r.name ?? '-'),
            Status: statusLabel,
          });
        });
      };

      processRecords(rekap.hadir, 'Hadir');
      processRecords(rekap.izin, 'Izin/Sakit');
      processRecords(rekap.alfa, 'Alfa');
      processRecords(rekap.belum, rekap.is_open ? 'Belum Tercatat' : 'Alfa'); 
    });

    data.sort((a, b) => {
      if (a.Tanggal === b.Tanggal) {
        return a['Nama Mahasiswa'].localeCompare(b['Nama Mahasiswa']);
      }
      return 0;
    });

    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [
      { wch: 15 }, { wch: 20 }, { wch: 30 }, { wch: 15 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Rekap Absensi");

    const safeMatkul = matkulNama.replace(/[^a-zA-Z0-9]/g, '_');
    const safeKelas = kelasNama.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `Rekap_Absensi_${safeMatkul}_${safeKelas}`;

    // Web: download langsung via browser
    XLSX.writeFile(wb, `${filename}.xlsx`);
    
    return { success: true, message: 'Excel berhasil diunduh' };
  } catch (error: any) {
    console.error('Export Error:', error);
    return { success: false, message: error.message || 'Gagal mengekspor Excel' };
  }
};
