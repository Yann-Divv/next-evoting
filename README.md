# 🗳️ Next.js E-Voting Application (ChainVote)

A hybrid e-voting application for secure and transparent election processes at **Universitas Putra Bangsa (UPB)**.

The core principle is **hybrid architecture**:

- **Election metadata** (users, candidates, elections, schedules) lives in **PostgreSQL (via Prisma)**.
- **The final vote tally** lives **only on the blockchain** (Solidity + Hardhat). The database never stores vote results — it only records _that_ a user has voted.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Blockchain Setup](#-blockchain-setup)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Docker Deployment](#-docker-deployment)
- [Authentication](#-authentication)
- [Database Schema](#-database-schema)
- [Security Notes](#-security-notes)

## ✨ Features

### 🔐 Authentication & Authorization

- **NextAuth.js** with **Credentials** (email/password) and **Google OAuth** providers
- **Role-based access control** (Admin / User)
- **JWT sessions**, secure password hashing with **bcrypt**
- **Email verification** with expiring tokens (Nodemailer)
- **Route protection** with middleware and automatic role-based redirects (`/admin` ↔ `/dashboard`)

### 🧾 Voter Verification (KYC)

- **NIM verification** — validates a student ID number against the `EligibleVoter` list
- **Face verification** — compares the student ID card (KTM) photo with a live selfie using **AWS Rekognition** (`CompareFaces`, similarity threshold ≥ 80%), transferred with AES encryption
- Account status lifecycle: `Not Verified` → `Verified`, gated by admin or verification flow

### 🗳️ Voting System

- **One vote per user per election** — enforced twice:
  1. **Database**: unique constraint on `ElectionVote [userId, electionId]`
  2. **Smart contract**: `hasVoted` mapping (`"double-lock integrity"`)
- **MetaMask** wallet connection with network (chain ID) validation
- Transaction sent to the **Voting smart contract**, transaction hash stored for auditing
- Confirmation dialog, success receipt with **Etherscan** link, and confetti animation

### 👨‍💼 Admin Dashboard

- **User management** (paginated list, search, verify, delete)
- **Candidate administration** — full CRUD with image upload to **Supabase Storage**
- **Election management** — create elections, set name, schedule (from/to), assign candidates, and activate/deactivate (only one active election at a time)
- **Results monitoring** — real-time tally read directly from the blockchain
- **Dashboard statistics** — total voters, turnout, unverified users count
- Vision: user sync from campus SIM (currently mocked)

### 👤 User Features

- **User dashboard**, profile and session handling
- Browse **candidates** (photo & info gallery)
- **Cast a vote** with on-chain confirmation
- **Results** — live results from the blockchain with pie chart
- **History** — past elections
- **Voter guide** — step-by-step instructions and FAQs

### 🎨 UI/UX

- Modern design with **Tailwind CSS** and **Shadcn UI / Radix**
- **Dark/Light theme** support
- Responsive layouts, animated transitions, glassmorphism styling
- Brand identity: the **Shield + Chain dots** logo (`chainVoteShield`)

## 🛠️ Tech Stack

### Frontend

- **[Next.js 14](https://nextjs.org/)** — App Router
- **[TypeScript](https://www.typescriptlang.org/)**
- **[Tailwind CSS](https://tailwindcss.com/)** + **[Shadcn UI](https://ui.shadcn.com/)** (Radix UI primitives)
- **[React Hook Form](https://react-hook-form.com/)** + **[Zod](https://zod.dev/)** for forms and validation
- **[Lucide React](https://lucide.dev/)** icons, **[Recharts](https://recharts.org/)** charts

### Backend & Database

- **[NextAuth.js](https://next-auth.js.org/)** — authentication (JWT)
- **[bcrypt](https://www.npmjs.com/package/bcrypt)** — password hashing
- **[Prisma](https://www.prisma.io/)** ORM + **PostgreSQL**
- **[Supabase](https://supabase.io/)** Storage — candidate image uploads
- **[Nodemailer](https://nodemailer.com/)** — email verification
- **[Firebase](https://firebase.google.com/)** — Firestore (configured)

### Blockchain

- **[Solidity ^0.8.20](https://soliditylang.org/)** — voting smart contract
- **[Hardhat](https://hardhat.org/)** — compile, test, and deploy
- **[Ethers.js v6](https://ethers.org/)** — client/contract interaction
- **[MetaMask](https://metamask.io/)** — wallet
- **Sepolia Testnet** — deployment target
- **[Echidna](https://github.com/crytic/echidna)** — smart contract fuzzing (Docker)

### Verification Services

- **[AWS Rekognition](https://aws.amazon.com/rekognition/)** — face comparison for voter KYC
- **[react-webcam](https://www.npmjs.com/package/react-webcam)** — selfie capture

### Development Tools

- ESLint, Prettier, Husky, lint-staged, Docker

## 🏗️ Architecture

```
┌───────────────────────────┐        ┌──────────────────────────┐
│   Next.js (App Router)     │        │   MetaMask / Browser     │
│   UI + API routes          │        │   signer                 │
└──────────────┬─────────────┘        └────────────┬─────────────┘
               │                                    │ sign tx
               │ Prisma                             ▼
               ▼                          ┌──────────────────────┐
   ┌────────────────────────┐             │  Voting.sol (chain)  │
   │ PostgreSQL (metadata)  │             │  - votesReceived     │
   │ - User                 │             │  - hasVoted          │
   │ - Candidate            │  read tally │  - totalVotesCast    │
   │ - ElectionSetting      │◀────────────│                      │
   │ - ElectionVote (who    │  (ethers)   └──────────────────────┘
   │   voted, NOT results)  │
   │ - EligibleVoter        │
   └────────────────────────┘
```

**Voting flow**

1. User picks a candidate on `/dashboard/vote`.
2. [lib/actions/vote.ts](lib/actions/vote.ts) requests accounts, validates the chain ID, and calls `vote(candidateId)` on the contract via the MetaMask signer.
3. On success, the frontend calls `POST /api/vote` to record the `ElectionVote` row and set `User.hasVoted` — the DB never stores the tally.
4. Results pages read the tally directly from the contract (`getVotes`).

## 📋 Prerequisites

- **Node.js** 18 or higher
- **npm**
- **PostgreSQL** database
- **MetaMask** browser extension (for the voting flow)
- (Optional) **Docker** for Echidna fuzzing
- (Optional) **AWS account** with Rekognition access for face verification
- (Optional) **Supabase** project for candidate image storage
- **Git**

## 🚀 Installation

1. **Clone the repository**

   ```bash
   git clone "<repository-url>"
   cd next-evoting-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp env.example.txt .env.local
   ```

   Fill in the values (see [Configuration](#-configuration)).

4. **Set up the database**

   ```bash
   npx prisma generate
   npx prisma db push        # or: npx prisma migrate dev
   npm run seed
   ```

5. **Compile & deploy the smart contract** (see [Blockchain Setup](#-blockchain-setup))

6. **Run the development server**

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000).

## ⚙️ Configuration

Create a `.env.local` file (based on `env.example.txt`):

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/evoting"

# Blockchain config
NEXT_PUBLIC_CONTRACT_ADDRESS="0x..."   # deployed Voting contract address
NEXT_PUBLIC_CHAIN_ID="11155111"        # e.g. Sepolia = 11155111
SEPOLIA_RPC_URL="https://sepolia.infura.io/v3/..."
DEPLOYER_PRIVATE_KEY="0x..."           # deployer wallet private key

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."                  # generate: openssl rand -base64 32

# Google OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# WhatsApp admin contact (shown on the "not verified" dialog)
NEXT_PUBLIC_ADMIN_WHATSAPP="62812xxxxxxx"

# Email verification (Nodemailer / SMTP)
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
EMAIL_SERVER_HOST="smtp.example.com"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER=""
EMAIL_SERVER_PASSWORD=""
EMAIL_FROM="no-reply@example.com"

# AWS Rekognition (face verification)
AWS_REGION="ap-southeast-1"
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
NEXT_PUBLIC_FACE_ENCRYPT_KEY=""        # AES key (hex)
NEXT_PUBLIC_FACE_ENCRYPT_IV=""         # AES iv (hex)

# Supabase (candidate image storage, bucket: "uploads")
NEXT_PUBLIC_SUPABASE_URL=""
NEXT_PUBLIC_SUPABASE_ANON_KEY=""
SUPABASE_SERVICE_ROLE_KEY=""

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=""
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=""
NEXT_PUBLIC_FIREBASE_PROJECT_ID=""
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=""
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=""
NEXT_PUBLIC_FIREBASE_APP_ID=""
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=""
```

> Candidate images are stored in a Supabase Storage bucket named **`uploads`** and must be publicly readable.

### Default seeded accounts

`npm run seed` creates an admin and sample candidates (see [prisma/seed.ts](prisma/seed.ts)):

| Role  | Email               | Password     |
| ----- | ------------------- | ------------ |
| Admin | `admin@evoting.com` | `adminevote` |

> ⚠️ These are **development defaults**. Change the password (or remove the seed) before any real deployment.

## ⛓️ Blockchain Setup

The voting contract is [contracts/Voting.sol](contracts/Voting.sol).

**Contract interface**

| Function / State                | Description                                   |
| ------------------------------- | --------------------------------------------- |
| `vote(uint256 candidateId)`     | Cast a vote (reverts if caller already voted) |
| `getVotes(uint256 candidateId)` | Returns vote count for a candidate            |
| `getTotalVotesCast()`           | Returns total votes cast                      |
| `hasAddressVoted(address)`      | Returns whether an address has voted          |
| `votesReceived`, `hasVoted`     | Public mappings                               |
| `Voted(address, uint256)`       | Event emitted on each vote                    |

**Scripts**

```bash
npm run hh:compile            # compile contracts
npm run hh:node               # start a local Hardhat node
npm run hh:deploy:localhost   # deploy to localhost
npm run hh:deploy:sepolia     # deploy to Sepolia
```

After deploying, copy the printed contract address into `NEXT_PUBLIC_CONTRACT_ADDRESS`, and set `NEXT_PUBLIC_CHAIN_ID` to the matching network.

**Testing**

```bash
npx hardhat test              # unit tests (test/Voting.test.js)
npm run test:echidna          # property-based fuzzing (Docker)
```

## 💻 Usage

### For Voters

1. Register a new account or log in
2. Complete verification (NIM + face) or wait for admin approval
3. Browse candidates and review their profiles
4. Connect your wallet (MetaMask) on the user dashboard
5. Cast your vote and confirm the transaction
6. View live results and your transaction receipt

### For Administrators

1. Log in with admin credentials
2. Manage users (verify, view, delete)
3. Add / edit / delete candidates
4. Configure and activate an election (name, schedule, candidates)
5. Monitor turnout and review/export results

## 📁 Project Structure

```
├── app/                      # Next.js App Router
│   ├── (auth)/               # Sign-in page
│   ├── admin/                # Admin dashboard (candidates, election, results, history, users)
│   ├── dashboard/            # User dashboard (candidates, vote, results, history, voter-guide, verification)
│   ├── api/                  # API route handlers
│   ├── verify-email/         # Email verification landing page
│   └── layout.tsx            # Root layout + NextAuth provider
├── components/               # Reusable components
│   ├── ui/                   # Base Shadcn UI components
│   ├── layout/               # Layout, sidebar, header, providers
│   └── modal/                # Modal components
├── contracts/                # Solidity smart contract + ABI (Voting.json)
├── lib/                      # Utilities (prisma, supabase, firebase, email, actions, utils)
├── prisma/                   # Prisma schema + seed
├── sections/                 # Feature/page sections (vote, candidates, results, election, users, ...)
├── hooks/                    # Custom React hooks
├── constants/                # Navigation items, voting guide, FAQs
├── types/                    # TypeScript type definitions
├── scripts/deploy.js         # Hardhat deploy script
├── test/Voting.test.js       # Contract unit tests
├── auth.config.ts            # NextAuth configuration
├── auth.ts                   # Server session helper
└── middleware.ts             # Route protection & role redirects
```

## 📚 API Documentation

### Authentication

- `POST /api/auth/signup` — Register a new user (sends verification email)
- `POST /api/auth/verify-email` — Verify email using a token
- `/api/auth/[...nextauth]` — NextAuth.js endpoints (sign-in, sign-out, session, callbacks)

### User Management (admin)

- `GET /api/users` — List users with pagination (`page`, `limit`, `search`)
- `POST /api/users` — Create a user
- `PUT /api/users/[id]` — Update a user's status
- `DELETE /api/users/[id]` — Delete a user
- `POST /api/users/sync` — Sync users from campus SIM (currently mocked)

### Candidates

- `GET /api/candidates` — List all candidates
- `POST /api/candidates` — Create a candidate with image upload (Supabase)
- `PUT /api/candidates/[id]` — Update a candidate and its image
- `DELETE /api/candidates/[id]` — Delete a candidate (and its image)

### Elections

- `GET /api/elections` — List all elections
- `POST /api/elections` — Create a new election
- `DELETE /api/elections/[id]` — Delete an election
- `GET /api/election/settings` — Get the active election's settings (or by `?id=`)
- `POST /api/election/settings` — Create/update election settings (name, schedule, candidates, active flag)
- `GET /api/election/history` — Election history

### Voting

- `POST /api/vote` — Record a vote in the DB (after the on-chain transaction succeeds)
- `GET /api/user/status` — Current user's status (verification, `hasVoted`, active election)

### Dashboard Statistics

- `GET /api/dashboard/voters` — Total registered voters
- `GET /api/dashboard/turnout` — Total voters and voted count
- `GET /api/dashboard/unverified-users` — Count of unverified users

### Verification

- `POST /api/verification/nim-verification` — Validate a NIM against eligible voters
- `POST /api/verification/face-verification` — Compare KTM photo vs selfie (AWS Rekognition)
- `POST /api/verification/set-verified` — Mark a user as verified

## 🐳 Docker Deployment

A `Dockerfile` and `docker-compose.yml` are provided. `docker-compose.yml` is mainly used to run the **Echidna** fuzzer:

```bash
npm run test:echidna
# equivalent to:
docker-compose run --rm echidna echidna contracts/EchidnaVotingTest.sol \
  --contract EchidnaVotingTest --config echidna.yaml
```

To build and run the app itself:

```bash
docker build -t next-evoting-app .
docker run -p 3000:3000 --env-file .env.local next-evoting-app
```

## 🔐 Authentication

The application uses **NextAuth.js** with:

- **Credentials provider** (email/password, bcrypt-hashed) and **Google OAuth**
- **Prisma adapter** for account/session persistence
- **JWT session strategy**
- **Role-based authorization** (`user` / `admin`)

### User Roles

- **User** — can vote, view candidates, and see results
- **Admin** — full access to management features

Route protection and redirects are handled in [middleware.ts](middleware.ts).

## 🗄️ Database Schema

Defined in [prisma/schema.prisma](prisma/schema.prisma):

| Model                                       | Purpose                                                                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `User`                                      | Account, role, `status`, `hasVoted`, `walletAddress`, verification token                                                        |
| `Account` / `Session` / `VerificationToken` | NextAuth adapter models                                                                                                         |
| `Candidate`                                 | `name`, `party`, `image`, `bio`                                                                                                 |
| `EligibleVoter`                             | Eligible student list (`nim`, `name`, `faculty`)                                                                                |
| `ElectionSetting`                           | Election metadata, schedule, `candidateIds`, `contractAddress`, active flag                                                     |
| `ElectionVote`                              | Records _that_ a user voted (`userId`, `electionId`, `candidateId`, `txHash`) — unique per user/election, **no results stored** |

## 🔒 Security Notes

- **Results are never stored in the database** — the smart contract is the single source of truth.
- **Security by isolation** — private keys and RPC URLs live only in `.env`, never hardcoded.
- **Double-lock integrity** — the DB `ElectionVote` check is used first (gas efficiency) before the on-chain `hasVoted` check.
- Face-verification payloads are **AES-encrypted** in transit to the server.
- The **"Connect Wallet"** button is available only on the user dashboard, not in the admin area.

## 📄 Licensed To Universitas Putra Bangsa

This project is licensed under the E-Voting by Universitas Putra Bangsa.
