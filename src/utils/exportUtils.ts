/**
 * Native export utils — menggunakan expo-file-system dan expo-sharing.
 * Untuk web, lihat exportUtils.web.ts
 */
import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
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

    const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const uri = FileSystem.documentDirectory + `${filename}.xlsx`;
    await FileSystem.writeAsStringAsync(uri, wbout, { encoding: FileSystem.EncodingType.Base64 });
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { 
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Download Rekap Excel' 
      });
    } else {
      throw new Error('Fitur sharing tidak tersedia di perangkat ini');
    }
    
    return { success: true, message: 'Berhasil mengekspor Excel' };
  } catch (error: any) {
    console.error('Export Error:', error);
    return { success: false, message: error.message || 'Gagal mengekspor Excel' };
  }
};
