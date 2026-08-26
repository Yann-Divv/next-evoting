import { NavItem } from '@/types';

export type User = {
  id: number;
  name: string;
  company: string;
  role: string;
  verified: boolean;
  status: string;
};
export const users: User[] = [
  {
    id: 1,
    name: 'Candice Schiner',
    company: 'Dell',
    role: 'Frontend Developer',
    verified: false,
    status: 'Active'
  },
  {
    id: 2,
    name: 'John Doe',
    company: 'TechCorp',
    role: 'Backend Developer',
    verified: true,
    status: 'Active'
  },
  {
    id: 3,
    name: 'Alice Johnson',
    company: 'WebTech',
    role: 'UI Designer',
    verified: true,
    status: 'Active'
  },
  {
    id: 4,
    name: 'David Smith',
    company: 'Innovate Inc.',
    role: 'Fullstack Developer',
    verified: false,
    status: 'Inactive'
  },
  {
    id: 5,
    name: 'Emma Wilson',
    company: 'TechGuru',
    role: 'Product Manager',
    verified: true,
    status: 'Active'
  },
  {
    id: 6,
    name: 'James Brown',
    company: 'CodeGenius',
    role: 'QA Engineer',
    verified: false,
    status: 'Active'
  },
  {
    id: 7,
    name: 'Laura White',
    company: 'SoftWorks',
    role: 'UX Designer',
    verified: true,
    status: 'Active'
  },
  {
    id: 8,
    name: 'Michael Lee',
    company: 'DevCraft',
    role: 'DevOps Engineer',
    verified: false,
    status: 'Active'
  },
  {
    id: 9,
    name: 'Olivia Green',
    company: 'WebSolutions',
    role: 'Frontend Developer',
    verified: true,
    status: 'Active'
  },
  {
    id: 10,
    name: 'Robert Taylor',
    company: 'DataTech',
    role: 'Data Analyst',
    verified: false,
    status: 'Active'
  }
];

export type Employee = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string; // Consider using a proper date type if possible
  street: string;
  city: string;
  state: string;
  country: string;
  zipcode: string;
  longitude?: number; // Optional field
  latitude?: number; // Optional field
  job: string;
  profile_picture?: string | null; // Profile picture can be a string (URL) or null (if no picture)
};

export type Product = {
  photo_url: string;
  name: string;
  description: string;
  created_at: string;
  price: number;
  id: number;
  category: string;
  updated_at: string;
};

export const userNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: 'dashboard',
    label: 'Dashboard'
  },
  // {
  //   title: 'Verification',
  //   href: '/dashboard/verification',
  //   icon: 'badgeCheck',
  //   label: 'verification'
  // },
  {
    title: 'Candidates',
    href: '/dashboard/candidates',
    icon: 'user',
    label: 'candidates'
  },
  {
    title: 'Cast Vote',
    href: '/dashboard/vote',
    icon: 'post',
    label: 'vote'
  },
  {
    title: 'Results',
    href: '/dashboard/results',
    icon: 'result',
    label: 'results'
  },
  {
    title: 'History',
    href: '/dashboard/history',
    icon: 'history',
    label: 'history'
  }
];

export const adminNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: 'dashboard',
    label: 'Dashboard'
  },
  {
    title: 'Candidates',
    href: '/admin/candidates',
    icon: 'user2',
    label: 'users'
  },
  {
    title: 'Election',
    href: '/admin/election',
    icon: 'post',
    label: 'election'
  },
  {
    title: 'Results',
    href: '/admin/results',
    icon: 'result',
    label: 'results'
  },
  {
    title: 'History',
    href: '/admin/history',
    icon: 'history',
    label: 'history'
  },
  {
    title: 'Users',
    href: '/admin/users',
    icon: 'user',
    label: 'users'
  }
];

export const votingSteps = [
  {
    title: 'Create Wallet',
    description:
      'Setelah login, Anda perlu membuat wallet Metamask dan terhubung ke jaringan blockchain untuk proses voting!',
    steps: [
      {
        title: 'Install ekstensi Metamask',
        description:
          'Install Metamask, dan tambahkan sebagai ekstensi di browser web Anda.',
        image: '/guide/Metamask1.png',
        tips: 'Disarankan untuk meng-install Metamask di Google Chrome Web Store',
        link: 'https://chromewebstore.google.com/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn'
      },
      {
        title: 'Create Akun Metamask',
        description:
          'Buat akun baru dengan opsi yang ada, lalu ikuti instruksinya.',
        image: '/guide/Metamask2.png',
        tips: 'Ingat baik-baik password Anda!',
        link: 'extension://ejbalbakoplchlghecdalmeeeajnimhm/home.html#/onboarding/welcome?login=new'
      },
      {
        title: 'Hubungkan ke Jaringan Blockchain',
        description:
          'Buka Metamask lalu pergi ke account, lalu klik Add Wallet, lalu pilih Import an account. Kemudian isi private key akun Anda dan klik Import.',
        image: '/guide/Metamask3.png',
        tips: 'Pastikan pilih jaringan yang benar!'
      },
      {
        title: 'Cek saldo Anda',
        description:
          'Periksa saldo Anda. Harus ada minimal 1 ETH di Metamask Anda lalu Anda siap untuk voting.',
        image: '/guide/Metamask4.png',
        tips: 'Pastikan jumlah saldo cukup untuk biaya gas!'
      }
    ]
  },
  {
    title: 'Connect Wallet',
    description:
      'Setelah anda membuat akun Metamask, selanjutnya anda harus menghubungkan sistem anda ke jaringan blockchain!',
    steps: [
      {
        title: 'Klick Connect Wallet',
        description:
          'Pop up metamask akan muncul, lalu masukan password akun metamask anda!',
        image: '/guide/connect.png',
        tips: 'Klik tombol Connect wallet agar pop up muncul!',
        link: 'https://chromewebstore.google.com/detail/metamask/nkbihfbeogaeaoehlefnkodbefgpgknn'
      },
      {
        title: 'Pilih wallet yang akan anda gunakan',
        description:
          'Anda bisa memilih wallet mana yang akan digunakan pada sistem anda. Sistem ini hanya bisa menerima 1 akun 1 vote',
        image: '/guide/wallet.png',
        tips: 'Pastikan jaringan blockchain yang terhubung benar!'
      },
      {
        title: 'Cek Status Koneksi di Sistem',
        description:
          'Jika wallet sudah berhasil terhubung, maka akan muncul wallet address di antar muka sistem anda',
        image: '/guide/connect1.png',
        tips: 'Status ini penting supaya anda bisa kirim suara ke blockchain!'
      }
    ]
  },
  {
    title: 'Casting Vote',
    description: 'Ikuti langkah-langkah berikut untuk memberikan suara Anda!',
    steps: [
      {
        title: 'Tinjau kandidat',
        description:
          'Luangkan waktu untuk meninjau semua kandidat dan informasi mereka.',
        image: '/guide/vote1.png',
        tips: 'Klik info untuk detail informasi kandidat!',
        link: '/dashboard/candidates'
      },
      {
        title: 'Pergi ke halaman Vote dan berikan suara',
        description:
          'Klik vote pada kandidat sesuai dengan pilihan Anda. Lalu tunggu sampai metamask menyiapkan pop up transaksi',
        image: '/guide/vote3.png',
        tips: 'Pastikan anda sudah Connect Wallet!',
        link: '/dashboard/vote'
      },
      {
        title: 'Kirim suara Anda',
        description:
          "Pop up transaksi akan muncul, tinjau permintaannya. Lalu klik tombol 'Confirm' untuk mengirim suara Anda",
        image: '/guide/vote2.png',
        tips: 'Setelah klik confirm, suara Anda tidak bisa diubah atau ditarik kembali!'
      }
    ]
  },
  {
    title: 'After Voting',
    description: 'Apa yang terjadi setelah Anda memberikan suara?',
    steps: [
      {
        title: 'Tanda terima konfirmasi',
        description:
          'Anda akan menerima tanda terima digital yang mengonfirmasi suara Anda terekam. Anda juga bisa mengeceknya di Block explorer',
        image: '/guide/b.png',
        tips: 'Simpan ID transaksi sebagai bukti partisipasi Anda!'
      },
      {
        title: 'Pantau hasil pemilihan',
        description:
          'Kunjungi halaman Results untuk memantau pemilihan secara real-time',
        image: '/guide/r.png',
        tips: 'Hasil diperbarui secara real-time dan langsung diambil dari blockchain!',
        link: '/dashboard/results'
      }
    ]
  }
];

export const faqs = [
  {
    question: 'What if I make a mistake while voting?',
    answer:
      "You can change your selection at any time before submitting your final vote. Once you've submitted your vote, it cannot be changed."
  },
  {
    question: 'Is my vote anonymous?',
    answer:
      'Yes, your vote is completely anonymous. While the system records that you have voted, it does not link your identity to your specific vote choice.'
  },
  {
    question: 'What if I experience technical issues?',
    answer:
      'If you encounter any technical issues, please contact our support team immediately through the Help page or by calling our support hotline at (555) 123-4567.'
  },
  {
    question: 'Can I vote from my mobile device?',
    answer:
      'Yes, our e-voting system is fully compatible with smartphones and tablets. You can vote from any device with an internet connection.'
  },
  {
    question: 'How do I know my vote was counted?',
    answer:
      "After submitting your vote, you'll receive a confirmation receipt with a unique code. This confirms that your vote was successfully recorded in the system."
  }
];
