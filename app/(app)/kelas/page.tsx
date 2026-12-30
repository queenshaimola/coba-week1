import PageTitle from '@/components/PageTitle';
import ClassManager from '@/components/ClassManager';

export default function KelasPage() {
  return (
    <>
      <PageTitle title="Kelas & Siswa" subtitle="Tambah kelas, lalu isi dengan siswa." />
      <ClassManager />
    </>
  );
}
