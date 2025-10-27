# Supabase Setup Guide for Pitbox

## Option 1: Cloud Supabase (Recommended - Fastest Setup)

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign in or create an account
3. Click **"New Project"**
4. Fill in the details:
   - **Name**: pitbox
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Choose closest to UAE (e.g., Mumbai, Singapore)
5. Click **"Create new project"**
6. Wait ~2 minutes for provisioning

### Step 2: Get Your API Credentials

1. In your Supabase dashboard, go to **Project Settings** (gear icon)
2. Click **API** in the left sidebar
3. You'll see:
   - **Project URL** (starts with `https://`)
   - **anon public** key (long string)

### Step 3: Run the Database Migration

1. In Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **"New query"**
3. Open the file: `supabase/migrations/20250127000000_initial_schema.sql`
4. Copy the entire contents
5. Paste into the SQL Editor
6. Click **"Run"** or press `Ctrl+Enter`
7. You should see: ✅ Success. No rows returned

### Step 4: Seed the Database (Optional but Recommended)

1. Still in the SQL Editor, click **"New query"**
2. Open the file: `supabase/seed.sql`
3. Copy the entire contents
4. Paste into the SQL Editor
5. Click **"Run"**
6. This adds:
   - 4 UAE karting tracks
   - 6 sample race events for 2026 (IAME UAE & Rotax UAE)

### Step 5: Configure Your App

1. In the project root, create `.env.local`:

\`\`\`bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
\`\`\`

2. Replace with YOUR values from Step 2

3. Save the file

### Step 6: Restart the App

\`\`\`bash
# Stop the dev server (Ctrl+C if it's running)
npm run dev
\`\`\`

### Step 7: Test It!

1. Go to http://localhost:3001/auth/login
2. Enter your email
3. Check your email for the OTP code
4. Enter the OTP
5. Select your role (Driver, Parent, or Team Owner)
6. Browse the calendar!

---

## Option 2: Local Supabase (For Development)

### Requirements
- Docker Desktop installed and running
- Supabase CLI installed

### Note
There's currently a Docker filesystem issue on your system. If you want to use local Supabase, you'll need to:

1. Restart Docker Desktop completely
2. In Docker Desktop, go to Settings → Resources → Advanced
3. Increase disk space if needed
4. Click "Apply & Restart"

Then run:

\`\`\`bash
# Clean up any failed containers
docker system prune -a

# Start Supabase
supabase start
\`\`\`

This will:
- Start PostgreSQL, PostgREST, GoTrue, Realtime, Storage, etc.
- Run your migrations automatically
- Give you local URLs and keys

---

## Verification

After setup, verify everything works:

### Check Database Tables

In Supabase dashboard → **Table Editor**, you should see:
- users
- driver_profiles
- teams
- tracks
- events
- registrations
- event_packs

### Check Seed Data

Click on the **tracks** table, you should see:
- Dubai Kartdrome
- Al Ain Raceway
- Yas Marina Karting
- Dubai Autodrome

Click on the **events** table, you should see:
- 6 race events for 2026

### Test Authentication

1. Go to your app: http://localhost:3001
2. Click "Get Started"
3. Enter an email (use a real one!)
4. Check email for OTP
5. Complete role selection
6. You should be redirected to the calendar

---

## Troubleshooting

### "No events found" in calendar
- Make sure you ran the seed.sql file
- Check the events table in Supabase dashboard
- Verify your .env.local has the correct credentials

### Can't receive OTP emails
- Check your spam folder
- Verify your email in Supabase dashboard → Authentication → Users
- Try a different email address
- For development, you can disable email confirmation in Supabase:
  - Go to Authentication → Settings
  - Disable "Enable email confirmations"

### Build errors after adding .env.local
- Make sure the file is named `.env.local` (not .env)
- Restart the dev server completely
- Check that there are no extra spaces in the values

### "Cannot connect to Supabase"
- Verify your Project URL starts with `https://`
- Check the anon key is the correct one (not the service_role key)
- Make sure your Supabase project is not paused (free tier pauses after inactivity)

---

## Next Steps

Once Supabase is set up and working:

1. ✅ Test the authentication flow
2. ✅ Browse the event calendar
3. ✅ View event details
4. 🚧 Create driver profiles (coming in Phase 2)
5. 🚧 Register for events (coming in Phase 2)
6. 🚧 Manage teams (coming in Phase 2)

---

## Current Supabase CLI Setup

You have:
- ✅ Supabase CLI installed (v2.53.6)
- ✅ Project initialized
- ✅ Migration file ready
- ✅ Seed file ready
- ⚠️ Docker running (with filesystem issue)

**Recommendation**: Use Option 1 (Cloud Supabase) for now, it's faster and more reliable!
