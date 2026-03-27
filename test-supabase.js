import { createClient } from '@supabase/supabase-js';

// Ambil nilai dari .env - perhatikan prefix NEXT_PUBLIC_ jika pakai Next.js
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("❌ Error: Variable .env untuk Supabase tidak ditemukan!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
  console.log(`🔌 Mencoba koneksi ke: ${supabaseUrl}`);
  // Coba query ke tabel (ganti 'your_table_name' dengan nama tabel yang ada)
  const { data, error } = await supabase.from('your_table_name').select('*').limit(1);

  if (error) {
    console.error("❌ Koneksi GAGAL:", error.message);
    // Error umum: "relation does not exist" (tabel belum ada) atau "permission denied" (RLS)
  } else {
    console.log("✅ Koneksi BERHASIL!");
    console.log("📦 Data sample:", data);
  }
}

testConnection();