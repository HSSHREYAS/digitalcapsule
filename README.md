# Digital Time Capsule 🕰️

A beautiful, full-featured web application that lets you create encrypted digital time capsules, add memories, and set future unlock dates. Share capsules with friends and family using invite codes.

![Digital Time Capsule](https://via.placeholder.com/800x400/1a1a2e/ffffff?text=Digital+Time+Capsule)

## ✨ Features

- **🔐 Encrypted Memories**: All content is encrypted using AES-256-CBC
- **📅 Scheduled Unlock**: Set a future date for your capsule to unlock
- **👥 Collaboration**: Invite friends and family to contribute memories
- **📷 Rich Media**: Upload text, images, audio, and video
- **🔮 Blurred Preview**: See blurred previews of memories before unlock
- **⏰ Countdown Timer**: Watch the countdown to your unlock date
- **📧 Email Notifications**: Get notified when capsules unlock
- **🎨 Beautiful UI**: Modern, responsive dark theme design

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Next.js API Routes |
| Database | MongoDB Atlas + Mongoose |
| Auth | NextAuth.js v5 (Credentials, JWT) |
| Storage | Cloudinary |
| Encryption | AES-256-CBC (Node.js crypto) |
| Scheduler | node-cron (dev), Vercel Cron (prod) |
| Email | Nodemailer + Gmail SMTP |

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- MongoDB Atlas account (free tier works)
- Cloudinary account (free tier works)
- Gmail account with App Password (for emails)

## 🚀 Quick Start

### 1. Clone and Install

```bash
cd digital-time-capsule
npm install
```

### 2. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/time-capsule

# NextAuth.js
NEXTAUTH_SECRET=your-32-character-secret-key-here
NEXTAUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true

# Encryption Key (64 hex characters = 32 bytes)
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
ENCRYPTION_KEY=your-64-character-hex-key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Gmail SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=Digital Time Capsule <your-email@gmail.com>
```

### 3. Generate Encryption Key

Run this command to generate a secure encryption key:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output to your `.env.local` file.

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 5. Seed Database (Optional)

To populate the database with test data:

```bash
npm install -D tsx dotenv
npx tsx scripts/seed.ts
```

Test credentials after seeding:
- **Email**: alice@example.com
- **Password**: password123

## 📱 Usage Guide

### Creating a Capsule

1. Sign up or log in
2. Click "New Capsule" in the navigation
3. Enter a title and description
4. Select an unlock date
5. Optionally add your first memory
6. Click "Create & Lock Capsule"

### Adding Memories

1. Open your capsule
2. Click "Add Memory"
3. Choose memory type (text, image, audio, video)
4. Enter content or upload a file
5. Click "Add Memory to Capsule"

### Inviting Collaborators

1. Open a capsule you own
2. Click the "Invite" button
3. Generate an invite code
4. Share the invite link with friends
5. They can join using the code

### Unlocking Capsules

- Capsules automatically unlock on their unlock date
- The cron job runs daily to check and unlock capsules
- You can manually trigger unlock via `/api/cron`
- Email notifications are sent when capsules unlock

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/capsules` | Create capsule |
| GET | `/api/capsules` | List user capsules |
| GET | `/api/capsules/[id]` | Get capsule details |
| POST | `/api/capsules/[id]/upload` | Add memory |
| POST | `/api/capsules/[id]/invite` | Generate invite code |
| POST | `/api/capsules/[id]/join` | Join with invite code |
| POST | `/api/capsules/[id]/unlock` | Manual unlock |
| GET | `/api/cron` | Trigger scheduled unlock |

## 🚢 Deployment (Vercel)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/digital-time-capsule.git
git push -u origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repository
3. Add all environment variables from `.env.local`
4. Deploy!

### 3. Set Up Vercel Cron (for scheduled unlocks)

Add this to your `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron",
      "schedule": "0 0 * * *"
    }
  ]
}
```

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── api/
│   │   ├── auth/
│   │   ├── capsules/
│   │   └── cron/
│   ├── capsules/
│   │   ├── new/
│   │   └── [id]/
│   ├── dashboard/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   ├── BlurredPreview.tsx
│   ├── CapsuleCard.tsx
│   ├── CountdownTimer.tsx
│   ├── MemoryForm.tsx
│   ├── Navbar.tsx
│   └── Providers.tsx
├── lib/
│   ├── auth.ts
│   ├── cloudinary.ts
│   ├── cron.ts
│   ├── db.ts
│   ├── encryption.ts
│   ├── mail.ts
│   └── utils.ts
├── models/
│   ├── Capsule.ts
│   └── User.ts
└── types/
    └── index.ts
```

## 🧪 Testing Checklist

After setup, verify:

- [ ] Register a new account
- [ ] Log in with credentials
- [ ] Create a time capsule
- [ ] Add text memory
- [ ] Upload image/audio/video memory
- [ ] See blurred preview (locked capsule)
- [ ] Generate and share invite code
- [ ] Join capsule with invite code (different account)
- [ ] Manually trigger cron: `curl http://localhost:3000/api/cron`
- [ ] View decrypted content (unlocked capsule)

## 🔒 Security Notes

- All memory content is encrypted with AES-256-CBC
- Passwords are hashed with bcrypt (12 rounds)
- JWT tokens expire in 30 days
- File uploads limited to 10MB
- Never commit `.env.local` to version control

## 📄 License

MIT License - feel free to use for personal or commercial projects.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for beautiful components
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [NextAuth.js](https://authjs.dev/) for authentication
- [MongoDB](https://www.mongodb.com/) for database
- [Cloudinary](https://cloudinary.com/) for media storage

---

Made with ❤️
