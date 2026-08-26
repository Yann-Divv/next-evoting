'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import {
  BarChart,
  CheckCircle,
  ChevronRight,
  HelpCircle,
  Home,
  List,
  Settings,
  Users,
  Vote
} from 'lucide-react';
import PageContainer from '@/components/layout/page-container';
import { votingSteps, faqs } from '@/constants/data';

export default function VoterGuide() {
  const [activeStep, setActiveStep] = useState(0);
  const stepSectionRef = useRef<HTMLDivElement>(null);

  return (
    <PageContainer scrollable>
      <main className="flex-1 overflow-auto p-4 md:p-8">
        <div className="mx-auto max-w-5xl">
          {/* Hero Section */}
          <section className="mb-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white dark:from-blue-700 dark:to-purple-800">
            <h1 className="mb-4 text-3xl font-bold md:text-4xl">
              Panduan Pemilih
            </h1>
            <p className="max-w-2xl text-lg opacity-90 md:text-xl">
              Panduan lengkap Anda untuk berpartisipasi dalam proses pemilihan
              melalui sistem e-voting kampus yang modern
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Button
                variant="default"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20"
                size="lg"
                asChild
              >
                <Link href="#quick-start">Quick Guide</Link>
              </Button>
              {/* <Button
                variant="outline"
                className="bg-white/10 text-white border-white/20 hover:bg-white/20"
                size="lg"
                asChild
              >
                <Link href="/help">Need Help?</Link>
              </Button> */}
            </div>
          </section>

          {/* Quick Navigation */}
          <Card className="mb-8" id="quick-start">
            <CardContent className="p-6">
              <h2 className="mb-4 text-2xl font-bold">Navigasi Cepat</h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {votingSteps.map((section, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="h-auto justify-between px-4 py-3"
                    onClick={() => {
                      setActiveStep(index);
                      setTimeout(() => {
                        stepSectionRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start'
                        });
                      }, 100);
                    }}
                  >
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        {index + 1}
                      </div>
                      <span>{section.title}</span>
                    </div>
                    <ChevronRight className="ml-2 h-5 w-5" />
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Step-by-Step Tabs */}
          <section className="mb-8" ref={stepSectionRef}>
            <h2 className="mb-6 text-2xl font-bold">
              Panduan Voting Langkah-demi-Langkah
            </h2>
            <Tabs
              value={activeStep.toString()}
              onValueChange={(val) => setActiveStep(parseInt(val))}
            >
              <TabsList className="mb-6 grid grid-cols-2 md:grid-cols-4">
                {votingSteps.map((section, index) => (
                  <TabsTrigger key={index} value={index.toString()}>
                    <span className="hidden md:inline">{section.title}</span>
                    <span className="md:hidden">Langkah {index + 1}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              {votingSteps.map((section, i) => (
                <TabsContent
                  key={i}
                  value={i.toString()}
                  className="rounded-lg border p-6 dark:border-gray-700"
                >
                  <h3 className="mb-2 text-xl font-bold">{section.title}</h3>
                  <p className="mb-6 text-gray-600 dark:text-gray-300">
                    {section.description}
                  </p>

                  <div className="space-y-8">
                    {section.steps.map((step, j) => (
                      <div
                        key={j}
                        className="overflow-hidden rounded-lg border dark:border-gray-700"
                      >
                        <div className="border-b bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
                          <h4 className="flex items-center font-medium">
                            <div className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-sm text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                              {j + 1}
                            </div>
                            {step.link ? (
                              <a
                                href={step.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline dark:text-blue-400"
                              >
                                {step.title}
                              </a>
                            ) : (
                              step.title
                            )}
                          </h4>
                        </div>
                        <div className="p-4">
                          <div className="grid gap-6 md:grid-cols-2">
                            <div>
                              <p className="mb-4 text-gray-700 dark:text-gray-300">
                                {step.description}
                              </p>
                              <div className="flex rounded border border-amber-200 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-900">
                                <HelpCircle className="mr-2 mt-0.5 h-4 w-4 text-amber-600 dark:text-amber-300" />
                                <p className="text-sm text-amber-800 dark:text-amber-200">
                                  {step.tips}
                                </p>
                              </div>
                            </div>
                            <div className="order-first mb-4 md:order-last md:mb-0">
                              <Image
                                src={step.image || '/placeholder.svg'}
                                alt={`Illustration for ${step.title}`}
                                width={500}
                                height={300}
                                className="w-full rounded-lg border shadow-sm dark:border-gray-700"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex justify-between">
                    {i > 0 && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          setActiveStep(i - 1);
                          setTimeout(() => {
                            stepSectionRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'start'
                            });
                          }, 100);
                        }}
                      >
                        Sebelumnya: {votingSteps[i - 1].title}
                      </Button>
                    )}
                    <div className="flex-1" />
                    {i < votingSteps.length - 1 && (
                      <Button
                        onClick={() => {
                          setActiveStep(i + 1);
                          setTimeout(() => {
                            stepSectionRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'start'
                            });
                          }, 100);
                        }}
                      >
                        Selanjutnya: {votingSteps[i + 1].title}
                      </Button>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </section>

          {/* FAQ */}
          {/* <section className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="border rounded-lg dark:border-gray-700">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger className="px-4 hover:no-underline dark:text-white">
                    <span className="text-left">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 dark:text-gray-300">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section> */}

          {/* Additional Resources */}
          {/* <section className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 border mb-8 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-4">Additional Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { icon: <List className="h-5 w-5 mr-3 text-blue-600 dark:text-blue-300" />, href: "/candidates", label: "View Candidate Profiles" },
                { icon: <Vote className="h-5 w-5 mr-3 text-blue-600 dark:text-blue-300" />, href: "/voting-demo", label: "Try Voting Demo" },
                { icon: <HelpCircle className="h-5 w-5 mr-3 text-blue-600 dark:text-blue-300" />, href: "/help", label: "Contact Support" }
              ].map((item, i) => (
                <Card key={i}>
                  <CardContent className="p-4 flex items-center dark:text-blue-300">
                    {item.icon}
                    <Link href={item.href} className="hover:underline dark:text-blue-300">
                      {item.label}
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section> */}

          {/* CTA */}
          <Card className="border-green-100 bg-gradient-to-r from-green-50 to-emerald-50 dark:border-green-700 dark:from-green-900 dark:to-emerald-900">
            <CardContent className="flex flex-col items-center justify-between p-6 md:flex-row">
              <div className="mb-4 md:mb-0">
                <h3 className="text-xl font-bold text-green-800 dark:text-green-300">
                  Siap untuk Voting?
                </h3>
                <p className="text-green-700 dark:text-green-200">
                  Pemilihan saat ini sedang berlangsung.
                </p>
              </div>
              <Button
                className="bg-green-600 text-white hover:bg-green-700"
                size="lg"
                asChild
              >
                <Link href="/dashboard/vote">
                  <CheckCircle className="mr-2 h-5 w-5" />
                  Pergi ke Halaman Voting
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </PageContainer>
  );
}
