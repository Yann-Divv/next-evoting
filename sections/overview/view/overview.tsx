"use client"
import { useEffect, useState } from "react"
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { toast } from "@/components/ui/use-toast"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import Link from 'next/link'
import { BarChart, Calendar, HelpCircle, Info, Users } from 'lucide-react'
import ElectionCountdown from '../election-countdown'
 

export default function OverViewPage() {
  // election date countdown
  // const [electionEndDate, setElectionEndDate] = useState<Date | null>(null)
  const [schedule, setSchedule] = useState<{ from: Date; to: Date } | null>(null)

  useEffect(() => {
    const fetchElection = async () => {
      try {
        const res = await fetch('/api/election/settings')
        if (res.ok) {
          const data = await res.json()
          if (data?.schedule?.from && data?.schedule?.to) {
            setSchedule({
              from: new Date(data.schedule.from),
              to: new Date(data.schedule.to),
            })
          }
        }
      } catch (error) {
        toast({
          title: "Gagal memuat jadwal pemilu",
          description:
            error instanceof Error ? error.message : "Periksa koneksi atau konfigurasi server.",
          variant: "destructive",
        })
      }
    }

    fetchElection()
  }, [])

  // Set number admin for customer service
  const adminNumber = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP;
  const message = encodeURIComponent(`Hi Admin, I need help regarding the voting process.`);
  const whatsappLink = `https://wa.me/${adminNumber}?text=${message}`;

  return (
    <PageContainer scrollable={true}>
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-3xl font-bold text-center">Selamat Datang di E-Voting BEM UPB</CardTitle>
              <CardDescription className="text-center text-lg">Ayo berpartisipasi dalam pemungutan suara di era Teknologi Modern!</CardDescription>
            </CardHeader>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Info className="mr-2" />
                  Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Tingkatkan partisipasi dalam berdemokrasi di pemungutan suara pemilihan Presiden BEM Universitas Putra Bangsa! Dengan platform ini, anda telah bergabung dalam Universitas Putra Bangsa yang menuju demokrasi Modern, transparan dan aman</p>
              </CardContent>
            </Card>
            <ElectionCountdown 
                  schedule={schedule}
                  title="Election Countdown"
                  description="The Election is currently open! Make sure to read this guide before voting."
                  linkText="View Voter Guide"
                  linkUrl="/dashboard/voter-guide"
                />
          </div>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Cara melakukan vote:</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-2">
                <li>Pastikan sudah anda sudah Login</li>
                <li>Klik connect wallet di menu profil atas</li>
                <li>Klik menu vote di menu sidebar</li>
                <li>Pilih kandidat yang ingin anda vote</li>
                <li>Anda dapat memantau progress dan hasil vote ketika waktu pemungutan selesai</li>
              </ol>
            </CardContent>
            <CardFooter>
              <Button asChild className="w-full">
                <Link href="/dashboard/vote">
                  Go to Voting Page
                </Link>
              </Button>
            </CardFooter>
          </Card>

          <div className="grid gap-6 md:grid-cols-3 mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="mr-2" />
                  Candidates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Pelajari tentang para kandidat yang maju dalam pemilihan ini dan platform mereka.</p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard/candidates">View Candidates</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart className="mr-2" />
                  Live Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Cek progress terbaru voting dan final results setelah waktu pemungutan suara selesai.</p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full">
                  <Link href="/dashboard/results">View Results</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <HelpCircle className="mr-2" />
                  Need Help?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p>Jangan ragu untuk bertanya terkait masalah dan kendala teknis yang anda alami dalam sistem voting ini!</p>
              </CardContent>
              <CardFooter>
                <Button asChild variant="outline" className="w-full">
                  <Link
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get Help
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
    </PageContainer>
  );
}
