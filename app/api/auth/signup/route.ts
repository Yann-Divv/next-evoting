// app/api/auth/signup/route.ts
import { NextResponse } from 'next/server';
import { hash } from 'bcrypt';
import { prisma } from '@/lib/prisma';
import crypto from 'crypto';
import { sendVerificationEmail } from '@/lib/email';

export const runtime = 'nodejs';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: Request) {
  const { name, email, password } = await req.json();

  if (!email || !password || !name) {
    return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { message: 'Please enter a valid email address.' },
      { status: 400 }
    );
  }

  // Password validation
  if (password.length < 6) {
    return NextResponse.json(
      { message: 'Password must be at least 6 characters.' },
      { status: 400 }
    );
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json(
      { message: 'User already exists' },
      { status: 409 }
    );
  }

  // Generate verification token
  const token = crypto.randomBytes(32).toString('hex');
  const tokenExpires = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24 Hours

  const hashedPassword = await hash(password, 10);
  const newUser = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role: 'user',
      status: 'Verified',
      emailVerified: new Date(),
      verificationToken: token,
      verificationTokenExpiry: tokenExpires
    }
  });

  try {
    await sendVerificationEmail(email, token);
  } catch (error) {
    console.error('Error sending verification email:', error);
  }

  return NextResponse.json(
    { message: 'User created successfully.', user: newUser },
    { status: 201 }
  );
}
