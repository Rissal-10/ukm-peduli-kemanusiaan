import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const editorPassword = await bcrypt.hash('editor123', 10);

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      name: 'Administrator',
      username: 'admin',
      password: adminPassword,
      role: 'admin',
    },
  });

  const editor = await prisma.user.upsert({
    where: { username: 'editor' },
    update: {},
    create: {
      name: 'Editor',
      username: 'editor',
      password: editorPassword,
      role: 'editor',
    },
  });

  const categoryData = [
    { name: 'Politik', slug: 'politik' },
    { name: 'Teknologi', slug: 'teknologi' },
    { name: 'Olahraga', slug: 'olahraga' },
    { name: 'Pendidikan', slug: 'pendidikan' },
    { name: 'Ekonomi', slug: 'ekonomi' },
    { name: 'Hiburan', slug: 'hiburan' },
    { name: 'Kesehatan', slug: 'kesehatan' },
  ];

  const categoriesBySlug = new Map<string, number>();
  for (const cat of categoryData) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoriesBySlug.set(cat.slug, record.id);
  }

  const articles = [
    {
      title: 'Perkembangan Teknologi AI di Indonesia Semakin Pesat',
      slug: 'perkembangan-teknologi-ai-di-indonesia-semakin-pesat',
      content:
        'Industri kecerdasan buatan (Artificial Intelligence/AI) di Indonesia terus menunjukkan perkembangan yang signifikan. Berbagai startup dan perusahaan teknologi berlomba-lomba mengintegrasikan AI ke dalam produk dan layanan mereka.\n\nMenurut laporan terbaru dari Kementerian Komunikasi dan Informatika, Indonesia telah berhasil menarik investasi senilai triliunan rupiah di sektor teknologi AI dalam dua tahun terakhir. Hal ini menjadikan Indonesia sebagai salah satu pemimpin pengembangan AI di Asia Tenggara.\n\nPara ahli memprediksi bahwa AI akan mengubah landscape dunia kerja secara drastis dalam dekade mendatang. Namun, mereka juga menekankan pentingnya pengembangan sumber daya manusia yang memiliki kemampuan adaptif terhadap perubahan teknologi ini.',
      status: 'published' as const,
      isFeatured: true,
      userId: admin.id,
      categorySlug: 'teknologi',
    },
    {
      title: 'Tim Nasional Indonesia Lolos ke Putaran Final Asia',
      slug: 'tim-nasional-indonesia-lolos-ke-putaran-final-asia',
      content:
        'Kabar gembira bagi pecinta sepak bola tanah air! Tim Nasional Indonesia akhirnya berhasil lolos ke putaran final Piala Asia setelah melalui perjuangan panjang dalam fase kualifikasi.\n\nKemenangan dramatis atas tim lawan dengan skor 2-1 di menit terakhir menjadi tiket emas bagi Garuda Muda untuk berlaga di pentas Asia. Gol kemenangan dicetak oleh striker andalan di menit ke-89, memaksa seluruh stadion meledak dalam kegembiraan.\n\nPelatih kepala menyatakan bahwa kemenangan ini adalah buah dari kerja keras seluruh tim selama berbulan-bulan. "Ini adalah sejarah bagi sepak bola Indonesia. Kami akan terus berjuang dan memberikan yang terbaik," ujarnya dalam konferensi pers pasca pertandingan.',
      status: 'published' as const,
      isFeatured: true,
      userId: admin.id,
      categorySlug: 'olahraga',
    },
    {
      title: 'Kebijakan Baru Pendidikan Tinggi Disambut Positif Mahasiswa',
      slug: 'kebijakan-baru-pendidikan-tinggi-disambut-positif-mahasiswa',
      content:
        'Pemerintah melalui Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi (Kemendikbudristek) resmi meluncurkan kebijakan baru terkait sistem pendidikan tinggi di Indonesia. Kebijakan ini mendapat sambutan positif dari kalangan mahasiswa dan akademisi.\n\nSalah satu poin utama dalam kebijakan baru ini adalah fleksibilitas dalam memilih kurikulum dan jalur pembelajaran. Mahasiswa kini dapat mengambil mata kuliah lintas universitas dan membangun portfolio digital sebagai bagian dari penilaian akademik.\n\nRektor dari berbagai universitas ternama di Indonesia juga memberikan dukungan penuh terhadap kebijakan ini. Mereka berharap perubahan ini dapat meningkatkan kualitas lulusan yang siap bersaing di tingkat global.',
      status: 'published' as const,
      isFeatured: false,
      userId: editor.id,
      categorySlug: 'pendidikan',
    },
    {
      title: 'Pemilihan Kepala Daerah Serentak Berjalan Damai',
      slug: 'pemilihan-kepala-daerah-serentak-berjalan-damai',
      content:
        'Pelaksanaan Pemilihan Kepala Daerah (Pilkada) Serentak di seluruh Indonesia berjalan dengan lancar dan damai. Tingkat partisipasi pemilih mencapai angka yang memuaskan, menunjukkan antusiasme masyarakat yang tinggi terhadap proses demokrasi.\n\nKomisi Pemilihan Umum (KPU) melaporkan bahwa tidak ada insiden berarti yang terjadi selama pemungutan suara berlangsung. Pengamanan yang ketat dari aparat kepolisian dan TNI turut berkontribusi dalam menjaga kondusivitas situasi di lapangan.\n\nBerbagai lembaga survei telah merilis hasil hitung cepat yang menunjukkan perolehan suara dari masing-masing kandidat. Namun, hasil resmi tetap menunggu rekapitulasi dari KPU yang dijadwalkan selesai dalam beberapa hari ke depan.',
      status: 'published' as const,
      isFeatured: false,
      userId: admin.id,
      categorySlug: 'politik',
    },
    {
      title: 'Pertumbuhan Ekonomi Indonesia Kuartal Ini Melampaui Ekspektasi',
      slug: 'pertumbuhan-ekonomi-indonesia-kuartal-ini-melampaui-ekspektasi',
      content:
        'Badan Pusat Statistik (BPS) merilis data pertumbuhan ekonomi Indonesia untuk kuartal terbaru yang hasilnya melampaui ekspektasi para analis. Ekonomi Indonesia tumbuh sebesar 5,4 persen, lebih tinggi dari proyeksi sebelumnya di angka 5,1 persen.\n\nSektor-sektor yang menjadi motor penggerak pertumbuhan antara lain perdagangan, manufaktur, dan jasa digital. Ekspansi sektor digital khususnya e-commerce dan fintech menjadi kontributor signifikan dalam pencapaian ini.\n\nMenteri Keuangan menyatakan optimisme terhadap ketahanan ekonomi Indonesia di tengah ketidakpastian global. Pemerintah berkomitmen untuk terus menjaga stabilitas fiskal dan mendorong investasi yang produktif demi kesejahteraan masyarakat.',
      status: 'published' as const,
      isFeatured: true,
      userId: editor.id,
      categorySlug: 'ekonomi',
    },
    {
      title: 'Tips Menjaga Kesehatan Mental di Era Digital',
      slug: 'tips-menjaga-kesehatan-mental-di-era-digital',
      content:
        'Di era digital yang serba cepat ini, menjaga kesehatan mental menjadi semakin penting. Paparan berlebihan terhadap media sosial dan informasi yang terus mengalir dapat berdampak negatif pada kesejahteraan psikologis seseorang.\n\nPara psikolog klinis merekomendasikan beberapa langkah praktis untuk menjaga keseimbangan mental. Pertama, lakukan digital detox secara rutin dengan membatasi waktu penggunaan perangkat digital. Kedua, prioritaskan interaksi sosial langsung dengan keluarga dan teman-teman.\n\nSelain itu, menjalani gaya hidup sehat seperti olahraga teratur, tidur yang cukup, dan konsumsi makanan bergizi juga berkontribusi besar pada kesehatan mental. Jangan ragu untuk mencari bantuan profesional jika merasa membutuhkannya.',
      status: 'published' as const,
      isFeatured: false,
      userId: editor.id,
      categorySlug: 'kesehatan',
    },
    {
      title: 'Festival Musik Terbesar Asia Tenggara Hadir di Jakarta',
      slug: 'festival-musik-terbesar-asia-tenggara-hadir-di-jakarta',
      content:
        'Jakarta kembali menjadi tuan rumah festival musik internasional yang ditunggu-tunggu oleh para pecinta musik. Festival tahun ini menghadirkan lebih dari 50 artis lokal dan internasional yang akan tampil selama tiga hari berturut-turut.\n\nLineup yang mengesankan mencakup band-band rock ikonik, penyanyi pop internasional, hingga DJ ternama dari berbagai penjuru dunia. Antusiasme penonton sangat tinggi, terbukti dari tiket yang habis terjual dalam waktu kurang dari 24 jam setelah dijual.\n\nPenyelenggara menyiapkan berbagai fasilitas terbaik untuk kenyamanan pengunjung, termasuk area kuliner yang menyajikan hidangan dari berbagai negara, zona hiburan anak, dan layanan kesehatan darurat yang siap siaga.',
      status: 'draft' as const,
      isFeatured: false,
      userId: admin.id,
      categorySlug: 'hiburan',
    },
  ];

  for (const item of articles) {
    const categoryId = categoriesBySlug.get(item.categorySlug);
    if (!categoryId) continue;
    await prisma.article.upsert({
      where: { slug: item.slug },
      update: {},
      create: {
        title: item.title,
        slug: item.slug,
        content: item.content,
        status: item.status,
        isFeatured: item.isFeatured,
        userId: item.userId,
        categoryId,
      },
    });
  }

  console.log('Seed selesai: 2 user, 7 kategori, 7 artikel.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
