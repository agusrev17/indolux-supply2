export const DEFAULT_STORE_SETTINGS = {
  brandName: 'IndoLux Supply',
  businessName: 'Indolux Elektrik Ngawi',
  address: 'Jl. Basuki Rahmat No.128, Besaran, Karangasri, Kec. Ngawi, Kabupaten Ngawi, Jawa Timur 63218.',
  email: 'Indoluxsupply@gmail.com',
  whatsapp: '08169651164',
  tagline: 'Distributor Perlengkapan Listrik Profesional & Original',
  description:
    'IndoLux Supply (Indolux Elektrik Ngawi) melayani kebutuhan perlengkapan listrik rumah tangga, kontraktor, proyek bangunan, dan grosir dengan produk berstandar SNI dan bergaransi resmi.',
  operationalHours: 'Senin - Sabtu, 08:00 - 17:00 WIB'
};

export const INITIAL_PRODUCTS = [
  {
    name: 'Kabel Ties Tofuda 100mm / 150mm / 200mm',
    slug: 'kabel-ties-tofuda-100mm-150mm-200mm',
    price: 7500,
    category: 'Peralatan instalasi listrik',
    stock: 120,
    isActive: true,
    isFeatured: false,
    description:
      'Kabel ties nilon berkualitas tinggi merek Tofuda isi 100 pcs per pack. Kuat, lentur, dan tahan terhadap tarikan untuk merapikan instalasi kabel listrik, panel, maupun kebutuhan proyek.',
    specs: {
      Merek: 'Tofuda',
      Ukuran: '100mm / 150mm / 200mm',
      Isi: '100 Pcs / Pack',
      Warna: 'Putih & Hitam',
      Material: 'Nylon 66 Tahan Panas'
    },
    images: ['/images/products/prod-00.png']
  },
  {
    name: 'Steker Cabang Multi Tofuda T-107',
    slug: 'steker-cabang-multi-tofuda-t-107',
    price: 8000,
    category: 'Stop kontak',
    stock: 85,
    isActive: true,
    isFeatured: false,
    description:
      'Steker cabang multi serbaguna Tofuda T-107 (mendukung tipe T-108, T-110) dengan terminal kuningan asli yang menghantarkan listrik lebih stabil dan tidak mudah panas.',
    specs: {
      Merek: 'Tofuda',
      Tipe: 'T-107 / T-108 / T-110',
      Terminal: 'Kuningan Asli',
      Tegangan: '250V~',
      Standar: 'SNI'
    },
    images: ['/images/products/prod-01.png']
  },
  {
    name: 'Glue Gun Tofuda Lem Tembak Hot Melt',
    slug: 'glue-gun-tofuda-lem-tembak-hot-melt',
    price: 20000,
    category: 'Obeng dan perkakas',
    stock: 40,
    isActive: true,
    isFeatured: true,
    description:
      'Pistol lem tembak hot melt Tofuda tersedia varian 20W dan 80W. Pemanasan cepat, pegangan ergonomis, cocok untuk pekerjaan instalasi ringan, kerajinan, hingga perbaikan elektronik.',
    specs: {
      Merek: 'Tofuda',
      Daya: '20W / 80W',
      Tegangan: '110V - 240V AC',
      Aplikasi: 'Lem Batang Hot Melt',
      Kelengkapan: 'Saklar On/Off & Penyangga'
    },
    images: ['/images/products/prod-02.png']
  },
  {
    name: 'Lampu LED Inaled by Starlux Bulb',
    slug: 'lampu-led-inaled-by-starlux-bulb',
    price: 11000,
    category: 'Lampu LED',
    stock: 200,
    isActive: true,
    isFeatured: true,
    description:
      'Lampu LED hemat energi Inaled by Starlux tipe Bulb dengan pilihan daya lengkap 5W hingga 25W. Pencahayaan terang merata, umur pakai panjang, dan menggunakan fitting standar E27.',
    specs: {
      Merek: 'Inaled by Starlux',
      'Pilihan Daya': '5W - 25W',
      Fitting: 'E27',
      'Warna Cahaya': 'Putih (Cool Daylight)',
      Tegangan: '220-240V / 50-60Hz'
    },
    images: ['/images/products/prod-03.png']
  },
  {
    name: 'Steker Gepeng dan Kontra Tofuda',
    slug: 'steker-gepeng-dan-kontra-tofuda',
    price: 5000,
    category: 'Stop kontak',
    stock: 150,
    isActive: true,
    isFeatured: false,
    description:
      'Steker gepeng dan kontra merek Tofuda seri T-205, T-201 KTR, dan T-203 dengan terminal kuningan berkualitas. Presisi, tidak longgar saat dipasang, dan aman untuk perangkat rumah tangga.',
    specs: {
      Merek: 'Tofuda',
      Seri: 'T-205, T-201 KTR, T-203',
      Terminal: 'Kuningan',
      Arus: '6A - 10A / 250V',
      Standar: 'SNI'
    },
    images: ['/images/products/prod-04.png']
  },
  {
    name: 'Lampu Filament Starlux 5W Pijar Bening E27',
    slug: 'lampu-filament-starlux-5w-pijar-bening-e27',
    price: 7000,
    category: 'Lampu dekorasi',
    stock: 95,
    isActive: true,
    isFeatured: true,
    description:
      'Lampu hias vintage filament Starlux 5W dengan kaca pijar bening dan cahaya hangat estetik. Ideal untuk kafe, restoran, teras rumah, dan lampu gantung dekoratif.',
    specs: {
      Merek: 'Starlux',
      Daya: '5 Watt',
      Fitting: 'E27',
      Desain: 'Kaca Pijar Bening Vintage',
      Cahaya: 'Warm White (Kuning Hangat)'
    },
    images: ['/images/products/prod-05.png']
  },
  {
    name: 'Lampu Panel LED Starlux Inbow',
    slug: 'lampu-panel-led-starlux-inbow',
    price: 38950,
    category: 'Lampu LED',
    stock: 60,
    isActive: true,
    isFeatured: true,
    description:
      'Lampu downlight panel LED Starlux tipe Inbow (tanam plafon) tersedia model bulat dan kotak dengan pilihan daya 6W sampai 18W. Desain tipis, cahaya lembut tidak menyilaukan.',
    specs: {
      Merek: 'Starlux',
      Tipe: 'Inbow (Tanam Plafon)',
      Bentuk: 'Bulat & Kotak',
      'Pilihan Daya': '6W - 18W',
      Kelengkapan: 'Sudah Termasuk Driver LED'
    },
    images: ['/images/products/prod-06.png']
  },
  {
    name: 'Lampu LED Starlux Alto PS Kapsul',
    slug: 'lampu-led-starlux-alto-ps-kapsul',
    price: 7500,
    category: 'Lampu LED',
    stock: 180,
    isActive: true,
    isFeatured: false,
    description:
      'Lampu LED kapsul seri Alto PS dari Starlux dengan rentang daya 5W hingga 40W. Memberikan lumen tinggi untuk ruangan luas seperti ruang tamu, toko, dan gudang.',
    specs: {
      Merek: 'Starlux',
      Seri: 'Alto PS Kapsul',
      'Pilihan Daya': '5W - 40W',
      Fitting: 'E27',
      'Warna Cahaya': 'Putih (6500K)'
    },
    images: ['/images/products/prod-07.png']
  },
  {
    name: 'Steker Arde Tofuda T-201 Proteus Oval',
    slug: 'steker-arde-tofuda-t-201-proteus-oval',
    price: 7000,
    category: 'Stop kontak',
    stock: 110,
    isActive: true,
    isFeatured: false,
    description:
      'Steker arde (grounding) Tofuda T-201 Proteus Oval berkapasitas 16A dengan terminal kuningan tebal. Cocok untuk perangkat berdaya besar seperti kulkas, mesin cuci, dan pompa air.',
    specs: {
      Merek: 'Tofuda / Hoshi',
      Tipe: 'T-201 Proteus Oval',
      Kapasitas: '16A / 250V~',
      Terminal: 'Kuningan + Grounding Arde',
      Standar: 'SNI'
    },
    images: ['/images/products/prod-08.png']
  },
  {
    name: 'Lampu LED Starlux Zenix Kapsul',
    slug: 'lampu-led-starlux-zenix-kapsul',
    price: 89775,
    category: 'Lampu LED',
    stock: 45,
    isActive: true,
    isFeatured: true,
    description:
      'Lampu LED Starlux Zenix Kapsul berdaya tinggi 5W sampai 60W dengan efisiensi pencahayaan maksimal dan pendinginan optimal untuk penggunaan komersial maupun industri.',
    specs: {
      Merek: 'Starlux',
      Seri: 'Zenix Kapsul',
      'Pilihan Daya': '5W - 60W',
      Fitting: 'E27',
      Ketahanan: 'Hemat Energi hingga 85%'
    },
    images: ['/images/products/prod-09.png']
  },
  {
    name: 'Lampu LED Starlux Eco Bulb Putih',
    slug: 'lampu-led-starlux-eco-bulb-putih',
    price: 28500,
    category: 'Lampu LED',
    stock: 90,
    isActive: true,
    isFeatured: false,
    description:
      'Lampu LED Starlux seri Eco Bulb Putih varian 7W dan 9W dengan kualitas cahaya stabil, bebas kedip (flicker-free), serta ramah di mata untuk pencahayaan sehari-hari.',
    specs: {
      Merek: 'Starlux',
      Seri: 'Eco Bulb',
      'Pilihan Daya': '7W & 9W',
      Fitting: 'E27',
      'Warna Cahaya': 'Putih Terang'
    },
    images: ['/images/products/prod-10.png']
  },
  {
    name: 'Multitester Digital Tofuda DT-830B',
    slug: 'multitester-digital-tofuda-dt-830b',
    price: 56050,
    category: 'Obeng dan perkakas',
    stock: 35,
    isActive: true,
    isFeatured: true,
    description:
      'Avometer / Multitester Digital Tofuda DT-830B lengkap dengan kabel probe merah & hitam. Akurat untuk mengukur tegangan AC/DC, arus DC, resistansi, serta pengecekan dioda dan kabel putus.',
    specs: {
      Merek: 'Tofuda',
      Model: 'DT-830B',
      Layar: 'LCD Digital 3.5 Digit',
      Fungsi: 'Volt AC/DC, Ampere DC, Ohm, Dioda',
      Kelengkapan: 'Unit + Kabel Probe'
    },
    images: ['/images/products/prod-11.png']
  },
  {
    name: 'Lampu LED Starlux Tabung PS15 6W',
    slug: 'lampu-led-starlux-tabung-ps15-6w',
    price: 12500,
    category: 'Lampu LED',
    stock: 100,
    isActive: true,
    isFeatured: false,
    description:
      'Lampu LED model tabung mini PS15 daya 6W merek Starlux. Bentuk ramping cocok untuk kap lampu sempit, lampu meja, lampu kulkas, atau penerangan sudut ruangan.',
    specs: {
      Merek: 'Starlux',
      Model: 'Tabung PS15',
      Daya: '6 Watt',
      Fitting: 'E27',
      'Warna Cahaya': 'Putih'
    },
    images: ['/images/products/prod-12.png']
  },
  {
    name: 'Lampu LED Starlux New Legend Kapsul',
    slug: 'lampu-led-starlux-new-legend-kapsul',
    price: 141550,
    category: 'Lampu LED',
    stock: 30,
    isActive: true,
    isFeatured: true,
    description:
      'Lampu LED Starlux seri New Legend Kapsul (5W sampai 50W) generasi terbaru dengan driver IC berkualitas tinggi, tahan fluktuasi tegangan, dan pencahayaan super terang.',
    specs: {
      Merek: 'Starlux',
      Seri: 'New Legend Kapsul',
      'Pilihan Daya': '5W - 50W',
      Fitting: 'E27',
      Keunggulan: 'Anti Surge & Cahaya Stabil'
    },
    images: ['/images/products/prod-13.png']
  },
  {
    name: 'Lampu Panel LED Starlux Outbow',
    slug: 'lampu-panel-led-starlux-outbow',
    price: 42750,
    category: 'Lampu LED',
    stock: 55,
    isActive: true,
    isFeatured: false,
    description:
      'Lampu panel LED Starlux tipe Outbow (tempel plafon tanpa melubangi gypsum/beton), tersedia bentuk bulat dan kotak daya 6W sampai 24W.',
    specs: {
      Merek: 'Starlux',
      Tipe: 'Outbow (Tempel Plafon)',
      Bentuk: 'Bulat & Kotak',
      'Pilihan Daya': '6W - 24W',
      Kelengkapan: 'Bracket & Driver Lengkap'
    },
    images: ['/images/products/prod-14.png']
  },
  {
    name: 'Saklar Outbow Tofuda Engkel',
    slug: 'saklar-outbow-tofuda-engkel',
    price: 8500,
    category: 'Sakelar listrik',
    stock: 130,
    isActive: true,
    isFeatured: false,
    description:
      'Saklar tempel dinding (Outbow) engkel merek Tofuda bersertifikat SNI. Material tahan panas, mekanisme tombol empuk dan awet untuk instalasi rumah maupun toko.',
    specs: {
      Merek: 'Tofuda',
      Tipe: 'Outbow Engkel (1 Gang)',
      Kapasitas: '6A - 10A / 250V~',
      Standar: 'SNI / IEC 60669-1',
      Pemasangan: 'Tempel Dinding (Surface Mount)'
    },
    images: ['/images/products/prod-15.png']
  }
];
