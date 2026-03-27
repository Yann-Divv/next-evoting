/** @type {import('next').NextConfig} */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
let supabaseHost = null
try {
  if (supabaseUrl) {
    supabaseHost = new URL(supabaseUrl).hostname
  }
} catch {}

const remotePatterns = [
  { protocol: 'https', hostname: 'utfs.io', pathname: '/**' },
  { protocol: 'https', hostname: 'api.slingacademy.com', pathname: '/**' },
  { protocol: 'https', hostname: 'i.imgur.com', pathname: '/**' },
  { protocol: 'https', hostname: 'avatar.iran.liara.run', pathname: '/**' },
  // Static allowlist fallback for known Supabase hosts used previously
  { protocol: 'https', hostname: 'idodjgjapyzunqygmnxm.supabase.co', pathname: '/**' },
]

if (supabaseHost) {
  remotePatterns.push({ protocol: 'https', hostname: supabaseHost, pathname: '/**' })
}

const nextConfig = {
  images: {
    remotePatterns,
  },
}

module.exports = nextConfig;
