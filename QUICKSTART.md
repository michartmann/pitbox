# Pitbox - Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Supabase

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Choose a name, password, and region

2. **Run the Database Migration**
   - In your Supabase dashboard, go to SQL Editor
   - Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
   - Paste and click "Run"

3. **Seed the Database (Optional)**
   - Still in the SQL Editor
   - Copy the contents of `supabase/seed.sql`
   - Paste and click "Run"
   - This adds UAE tracks and sample 2026 race events

4. **Get Your API Keys**
   - Go to Project Settings > API
   - Copy the Project URL and anon/public key

### Step 3: Configure Environment

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 4: Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## ✅ What You Can Do Now

### Test the Authentication Flow
1. Go to `/auth/login`
2. Enter your email
3. Check your email for the OTP code
4. Enter the OTP to sign in
5. Select your role(s): Driver, Parent, or Team Owner
6. Fill in your name and phone (optional)

### Browse the Event Calendar
1. After signing in, you'll see the calendar
2. Toggle between "All Events", "Race Weekends", and "Practice Days"
3. Click on any event to see details

### View Event Details
1. Click on any event card
2. See full event information
3. Click "Join Event" (registration flow coming soon)

## 📁 Project Structure

```
pitbox/
├── src/
│   ├── app/                    # Next.js pages
│   │   ├── auth/              # Login & role selection
│   │   ├── calendar/          # Event calendar
│   │   ├── events/[id]/       # Event details
│   │   └── page.tsx           # Home page
│   ├── components/
│   │   ├── ui/               # Reusable UI (Button, Input, Card)
│   │   └── calendar/         # Calendar components
│   ├── hooks/                # Custom React hooks
│   ├── lib/
│   │   └── supabase/        # Supabase clients
│   └── types/                # TypeScript definitions
├── supabase/
│   ├── migrations/           # Database schema
│   └── seed.sql             # Sample data
└── public/                   # Static files
```

## 🎨 Design System

The app uses a Nordic-inspired design:

- **Primary Color**: #0077B6 (Blue)
- **Background**: #FFFFFF (White)
- **Surface**: #F5F7FA (Light Gray)
- **Font**: Manrope
- **Transitions**: 200-300ms ease-in-out
- **Border Radius**: 12px

## 🔑 Key Features Implemented

✅ Email/OTP authentication
✅ Role-based access (Driver, Parent, Team Owner)
✅ Event calendar with filtering
✅ Event details with track information
✅ Responsive mobile design
✅ Real-time data from Supabase

## 🚧 Coming Soon

- Driver profile management
- Event registration with prefilled data
- Team owner dashboard
- Event creation
- Live roster with real-time updates

## 🐛 Troubleshooting

### Build fails with Supabase type errors
- Make sure your `.env.local` file has the correct Supabase URL and key
- Restart the dev server after changing environment variables

### Can't log in
- Check that you ran the database migration
- Verify your Supabase project is active
- Check your email spam folder for the OTP

### Calendar shows no events
- Run the seed.sql file to add sample events
- Make sure you're logged in
- Check the browser console for errors

## 📚 Learn More

- [Full Documentation](README.md)
- [Implementation Status](IMPLEMENTATION_STATUS.md)
- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [TailwindCSS Docs](https://tailwindcss.com/docs)

## 🆘 Need Help?

Check the README or create an issue in the repository.

---

**Built for the UAE karting community** 🏎️
