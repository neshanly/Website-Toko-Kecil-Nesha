export type VariantGroup = {
  group: string;
  options: { label: string; price: number }[];
};

export type SelectedVariant = {
  group: string;
  label: string;
  price: number;
};

export type Item = {
  id: string;
  name: string;
  category: string;
  type: "application" | "task_service";
  description: string;
  price: number | null;
  priceLabel: string;
  duration?: string;
  logoUrl?: string;
  variants?: VariantGroup[];
};

export const catalog: Item[] = [
  // 1. STREAMING APPS
  {
    id: "netflix",
    name: "Netflix",
    category: "Streaming Apps",
    type: "application",
    description: "Tersedia paket Harian dan Bulanan (1P1U, 1P2U, Semi-private).",
    price: 6000,
    priceLabel: "Mulai Rp6.000",
    variants: [
      {
        group: "Harian",
        options: [
          { label: "1 hari", price: 6000 },
          { label: "3 hari", price: 12000 },
          { label: "5 hari", price: 15000 },
          { label: "7 hari", price: 18000 },
        ],
      },
      {
        group: "Bulanan",
        options: [
          { label: "1P1U", price: 45000 },
          { label: "1P2U", price: 30000 },
          { label: "Semi-private", price: 55000 },
        ],
      },
    ],
  },
  {
    id: "prime",
    name: "Prime Video",
    category: "Streaming Apps",
    type: "application",
    description: "Akses streaming film dan serial dengan pilihan Sharing atau Private.",
    price: 4000,
    priceLabel: "Mulai Rp4.000",
    variants: [
      {
        group: "Sharing",
        options: [
          { label: "1 hari", price: 4000 },
          { label: "3 hari", price: 8000 },
          { label: "7 hari", price: 12000 },
          { label: "1 bulan", price: 20000 },
        ],
      },
      {
        group: "Private",
        options: [{ label: "1 bulan", price: 35000 }],
      },
    ],
  },
  {
    id: "disney",
    name: "Disney+",
    category: "Streaming Apps",
    type: "application",
    description: "Premium Plan dengan pilihan durasi harian hingga bulanan (6U & 3U).",
    price: 5000,
    priceLabel: "Mulai Rp5.000",
    variants: [
      {
        group: "Premium Plan",
        options: [
          { label: "1 hari 6U", price: 5000 },
          { label: "3 hari 6U", price: 12000 },
          { label: "7 hari 6U", price: 20000 },
          { label: "1 bulan 6U", price: 35000 },
          { label: "1 bulan 3U", price: 55000 },
        ],
      },
    ],
  },
  {
    id: "hbo",
    name: "HBO",
    category: "Streaming Apps",
    type: "application",
    description: "Tersedia paket Sharing Ultimate dan Sharing Standard.",
    price: 5000,
    priceLabel: "Mulai Rp5.000",
    variants: [
      {
        group: "Sharing Ultimate",
        options: [
          { label: "1 hari", price: 8000 },
          { label: "3 hari", price: 18000 },
          { label: "7 hari", price: 25000 },
          { label: "1 bulan", price: 45000 },
        ],
      },
      {
        group: "Sharing Standard",
        options: [
          { label: "1 hari", price: 5000 },
          { label: "3 hari", price: 8000 },
          { label: "7 hari", price: 15000 },
          { label: "1 bulan", price: 25000 },
        ],
      },
    ],
  },
  {
    id: "iqiyi",
    name: "iQIYI",
    category: "Streaming Apps",
    type: "application",
    description: "Nonton drama & anime dengan pilihan Sharing Standard atau Premium.",
    price: 4000,
    priceLabel: "Mulai Rp4.000",
    variants: [
      {
        group: "Sharing Standard",
        options: [
          { label: "1 hari", price: 4000 },
          { label: "3 hari", price: 8000 },
          { label: "7 hari", price: 12000 },
          { label: "1 bulan", price: 15000 },
        ],
      },
      {
        group: "Sharing Premium",
        options: [{ label: "1 bulan", price: 25000 }],
      },
    ],
  },
  {
    id: "viu",
    name: "Viu",
    category: "Streaming Apps",
    type: "application",
    description: "Paket Private Anti Limit dari 1 hari sampai 3 bulan.",
    price: 3000,
    priceLabel: "Mulai Rp3.000",
    variants: [
      {
        group: "Private Anti Limit",
        options: [
          { label: "1 hari", price: 3000 },
          { label: "3 hari", price: 6000 },
          { label: "7 hari", price: 10000 },
          { label: "1 bulan", price: 15000 },
          { label: "2 bulan", price: 20000 },
          { label: "3 bulan", price: 25000 },
        ],
      },
    ],
  },
  {
    id: "wetv",
    name: "WeTV",
    category: "Streaming Apps",
    type: "application",
    description: "Paket Sharing harian dan bulanan untuk nonton bebas iklan.",
    price: 5000,
    priceLabel: "Mulai Rp5.000",
    variants: [
      {
        group: "Sharing",
        options: [
          { label: "1 hari", price: 5000 },
          { label: "3 hari", price: 7000 },
          { label: "7 hari", price: 10000 },
          { label: "1 bulan", price: 15000 },
        ],
      },
    ],
  },
  {
    id: "vidio",
    name: "Vidio Platinum (Bukan Ultimate)",
    category: "Streaming Apps",
    type: "application",
    description: "Paket 1 bulan Sharing & Private untuk All Device, Mobile Only, atau TV Only.",
    price: 25000,
    priceLabel: "Mulai Rp25.000",
    variants: [
      {
        group: "Sharing 1 Bulan",
        options: [
          { label: "All Device", price: 35000 },
          { label: "Mobile Only", price: 30000 },
          { label: "TV Only", price: 25000 },
        ],
      },
      {
        group: "Private 1 Bulan",
        options: [
          { label: "All Device", price: 55000 },
          { label: "Mobile Only", price: 40000 },
          { label: "TV Only", price: 35000 },
        ],
      },
    ],
  },
  {
    id: "loklok",
    name: "Loklok",
    category: "Streaming Apps",
    type: "application",
    description: "Tersedia Sharing Basic (harian & bulanan) dan Sharing Standard.",
    price: 5000,
    priceLabel: "Mulai Rp5.000",
    variants: [
      {
        group: "Sharing Basic",
        options: [
          { label: "1 hari", price: 5000 },
          { label: "3 hari", price: 8000 },
          { label: "7 hari", price: 15000 },
          { label: "1 bulan", price: 27000 },
        ],
      },
      {
        group: "Sharing Standard",
        options: [{ label: "1 bulan", price: 30000 }],
      },
    ],
  },
  {
    id: "bstation",
    name: "Bstation",
    category: "Streaming Apps",
    type: "application",
    description: "Nonton anime & konten kreatif dengan pilihan Sharing atau Private.",
    price: 15000,
    priceLabel: "Mulai Rp15.000",
    variants: [
      {
        group: "Sharing",
        options: [
          { label: "1 bulan", price: 15000 },
          { label: "3 bulan", price: 25000 },
        ],
      },
      {
        group: "Private",
        options: [{ label: "1 bulan", price: 40000 }],
      },
    ],
  },

  // 2. EDITING APPS
  {
    id: "canva",
    name: "Canva",
    category: "Editing Apps",
    type: "application",
    description: "Desain lebih cepat dengan fitur pro. Tersedia paket Harian & Bulanan.",
    price: 3000,
    priceLabel: "Mulai Rp3.000",
    variants: [
      {
        group: "Harian",
        options: [
          { label: "1 hari", price: 3000 },
          { label: "3 hari", price: 5000 },
          { label: "7 hari", price: 7000 },
        ],
      },
      {
        group: "Bulanan",
        options: [
          { label: "1 bulan", price: 12000 },
          { label: "2 bulan", price: 14000 },
          { label: "3 bulan", price: 17000 },
          { label: "6 bulan", price: 27000 },
        ],
      },
    ],
  },
  {
    id: "capcut",
    name: "CapCut",
    category: "Editing Apps",
    type: "application",
    description: "Edit video dengan template & efek pro. Pilihan Sharing dan Private.",
    price: 7000,
    priceLabel: "Mulai Rp7.000",
    variants: [
      {
        group: "Sharing",
        options: [
          { label: "1 hari", price: 7000 },
          { label: "3 hari", price: 15000 },
          { label: "7 hari", price: 20000 },
          { label: "1 bulan", price: 45000 },
        ],
      },
      {
        group: "Private",
        options: [
          { label: "1 hari", price: 8000 },
          { label: "3 hari", price: 18000 },
          { label: "7 hari", price: 25000 },
          { label: "1 bulan", price: 65000 },
        ],
      },
    ],
  },
  {
    id: "camscanner",
    name: "CamScanner",
    category: "Editing Apps",
    type: "application",
    description: "Scan dokumen rapi tanpa watermark dengan pilihan Sharing & Private.",
    price: 20000,
    priceLabel: "Mulai Rp20.000",
    variants: [
      {
        group: "Sharing",
        options: [{ label: "1 bulan", price: 20000 }],
      },
      {
        group: "Private",
        options: [{ label: "1 bulan", price: 30000 }],
      },
    ],
  },
  {
    id: "alight_motion",
    name: "Alight Motion",
    category: "Editing Apps",
    type: "application",
    description: "Motion graphics & animasi pro, tersedia Sharing dan Private 1 bulan.",
    price: 15000,
    priceLabel: "Mulai Rp15.000",
    variants: [
      {
        group: "Sharing",
        options: [{ label: "1 bulan", price: 15000 }],
      },
      {
        group: "Private",
        options: [{ label: "1 bulan", price: 35000 }],
      },
    ],
  },
  {
    id: "picsart",
    name: "PicsArt",
    category: "Editing Apps",
    type: "application",
    description: "Edit foto, kolase, dan stiker premium dengan Sharing atau Private.",
    price: 15000,
    priceLabel: "Mulai Rp15.000",
    variants: [
      {
        group: "Sharing",
        options: [{ label: "1 bulan", price: 15000 }],
      },
      {
        group: "Private",
        options: [{ label: "1 bulan", price: 25000 }],
      },
    ],
  },
  {
    id: "ibispaint",
    name: "ibis Paint X",
    category: "Editing Apps",
    type: "application",
    description: "Aplikasi gambar & ilustrasi digital paket Sharing 6 bulan atau 1 tahun.",
    price: 30000,
    priceLabel: "Mulai Rp30.000",
    variants: [
      {
        group: "Sharing",
        options: [
          { label: "6 bulan", price: 30000 },
          { label: "1 tahun", price: 40000 },
        ],
      },
    ],
  },

  // 3. MUSIC APPS
  {
    id: "apple_music",
    name: "Apple Music",
    category: "Music Apps",
    type: "application",
    description: "Streaming musik bebas iklan dengan pilihan Famplan & Indplan.",
    price: 23000,
    priceLabel: "Mulai Rp23.000",
    variants: [
      {
        group: "Famplan",
        options: [
          { label: "1 bulan", price: 23000 },
          { label: "2 bulan", price: 30000 },
          { label: "3 bulan", price: 38000 },
        ],
      },
      {
        group: "Indplan",
        options: [{ label: "1 bulan", price: 30000 }],
      },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    category: "Music Apps",
    type: "application",
    description: "Musik & podcast bebas iklan. Pilihan Famplan Bulanan dan Indplan Replace.",
    price: 25000,
    priceLabel: "Mulai Rp25.000",
    variants: [
      {
        group: "Famplan Bulanan",
        options: [
          { label: "1 bulan", price: 25000 },
          { label: "2 bulan", price: 50000 },
        ],
      },
      {
        group: "Indplan Bulanan Replace",
        options: [
          { label: "1 bulan", price: 35000 },
          { label: "2 bulan", price: 55000 },
        ],
      },
    ],
  },

  // 4. JOKI TUGAS
  { id: "formatting", name: "Joki Formatting", category: "Formatting", type: "task_service", description: "Perapian dokumen Word, makalah, laporan, proposal, margin, spasi, dan daftar isi.", price: null, priceLabel: "Mulai Rp10.000" },
  { id: "poster", name: "Joki Poster / Poster Ilmiah", category: "Poster", type: "task_service", description: "Desain poster ilmiah, akademik, promosi, event, dan kebutuhan lainnya.", price: null, priceLabel: "Mulai Rp30.000" },
  { id: "infografis", name: "Joki Infografis", category: "Infografis", type: "task_service", description: "Visualisasi data dan informasi yang menarik dan mudah dipahami.", price: null, priceLabel: "Mulai Rp35.000" },
  { id: "video", name: "Joki Edit Video", category: "Edit Video", type: "task_service", description: "Editing video presentasi, tugas, promosi, dan konten. *Tergantung konsep editan.", price: null, priceLabel: "Rp15.000/menit" },
  { id: "ppt", name: "Joki PPT", category: "PPT", type: "task_service", description: "Pembuatan dan perapian presentasi yang menarik dan terstruktur.", price: null, priceLabel: "Rp4.000/slide" },
  { id: "leaflet", name: "Joki Leaflet", category: "Leaflet", type: "task_service", description: "Desain leaflet untuk edukasi, promosi, dan informasi.", price: null, priceLabel: "Mulai Rp25.000" },
  { id: "handwriting", name: "Joki Tulis Tangan", category: "Tulis Tangan", type: "task_service", description: "Penulisan ulang catatan atau materi secara manual. *Tergantung kertas yang dipakai.", price: null, priceLabel: "Mulai Rp5.000/hal" },
  { id: "custom", name: "Custom Joki", category: "Custom Joki", type: "task_service", description: "Punya kebutuhan lain? Ceritakan pekerjaan yang kamu butuhkan.", price: null, priceLabel: "Harga menyesuaikan" },
];
