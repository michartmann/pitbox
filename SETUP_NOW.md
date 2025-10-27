# 🚀 Pitbox - Setup Supabase Right Now (5 Minutes)

Your Pitbox app is **running and ready**! Just needs database credentials.

## Current Status
- ✅ Dev server running: http://localhost:3001
- ✅ Code complete and built
- ⚠️ Needs Supabase credentials in `.env.local`

---

## Step-by-Step Setup (Do This Now!)

### Step 1: Create Supabase Project (2 minutes)

I've opened https://supabase.com for you in your browser.

1. **Sign in** or create account
2. Click **"New Project"** (green button)
3. Fill in:
   ```
   Name: pitbox
   Database Password: [choose a strong password - save it!]
   Region: ap-south-1 (Mumbai) or ap-southeast-1 (Singapore)
   ```
4. Click **"Create new project"**
5. ⏱️ Wait ~2 minutes while it provisions

### Step 2: Run Database Migration (1 minute)

Once your project is ready:

1. In Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. Click **"New query"** button
3. **Open the file**: `supabase/migrations/20250127000000_initial_schema.sql`
   - I've opened this file for you - copy ALL contents
4. **Paste** into the SQL Editor
5. Click **"Run"** (or press `Ctrl+Enter`)
6. You should see: ✅ **Success. No rows returned**

### Step 3: Add Sample Data (30 seconds - OPTIONAL)

Still in SQL Editor:

1. Click **"New query"**
2. **Open the file**: `supabase/seed.sql`
   - I've opened this file for you - copy ALL contents
3. **Paste** into SQL Editor
4. Click **"Run"**
5. This adds:
   - 4 UAE karting tracks (Dubai Kartdrome, Al Ain, Yas Marina, Dubai Autodrome)
   - 6 race events for 2026 (IAME UAE + Rotax UAE championships)

### Step 4: Get Your Credentials (30 seconds)

1. In Supabase dashboard, click **⚙️ Settings** (bottom left)
2. Click **"API"** in the settings sidebar
3. You'll see two important values:

   **Project URL** (looks like):
   ```
   https://abcdefghijk.supabase.co
   ```

   **anon/public key** (long string, looks like):
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBh...
   ```

4. **Copy both values**

### Step 5: Configure Your App (1 minute)

1. **Open**: `.env.local` file in your project
2. **Replace** the placeholder values:
   ```bash
   # Replace these with YOUR values from Step 4
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
3. **Save** the file

### Step 6: Restart & Test (30 seconds)

1. **Stop** the dev server (go to terminal, press `Ctrl+C`)
2. **Start** it again:
   ```bash
   npm run dev
   ```
3. **Open**: http://localhost:3001
4. Click **"Get Started"**
5. You should see the login page without errors! 🎉

---

## ✅ Verify It's Working

### Test Authentication
1. Go to http://localhost:3001/auth/login
2. Enter your **real email address**
3. Click **"Send OTP Code"**
4. Check your email (might be in spam!)
5. Enter the 6-digit code
6. Select your role(s)
7. Fill in your name
8. Click **"Continue to Dashboard"**

### Test Calendar
1. After login, you should see the **Event Calendar**
2. If you ran the seed data, you'll see **6 events**:
   - 3 IAME UAE rounds
   - 3 Rotax UAE rounds
3. Try the filters: **All Events**, **Race Weekends**, **Practice Days**
4. Click on an event to see **full details**

### Verify Database
In Supabase dashboard → **Table Editor**, you should see:
- ✅ users (your account)
- ✅ tracks (4 UAE tracks if you ran seed.sql)
- ✅ events (6 events if you ran seed.sql)
- ✅ driver_profiles, teams, registrations, event_packs (empty for now)

---

## 🎯 What You Can Do Right Now

After setup:
- ✅ Create an account with email/OTP
- ✅ Select your role (Driver, Parent, Team Owner)
- ✅ Browse the event calendar
- ✅ View event details
- ✅ See UAE track information
- ✅ Filter events by type

## 🚧 Coming in Phase 2

- Create driver profiles
- Register for events
- Create new events (Team Owners)
- View rosters
- Download event packs

---

## 🆘 Troubleshooting

### "Supabase client error" in console
- Check that your `.env.local` has real values (not "placeholder")
- Make sure you copied the entire anon key (it's very long!)
- Restart the dev server after changing `.env.local`

### No events showing in calendar
- Make sure you ran `seed.sql` in Step 3
- Check the `events` table in Supabase Table Editor
- Verify your .env.local is correct

### OTP not arriving
- Check spam folder
- Use a different email
- In Supabase: Auth → Settings → disable "Enable email confirmations" for testing

### Still stuck?
- Run: `./setup-supabase.sh` for a checklist
- Check: `SUPABASE_SETUP.md` for detailed help
- Verify: `CURRENT_STATUS.md` for current state

---

## 📍 You Are Here

```
✅ App built and running
✅ Code complete
✅ Design implemented
👉 YOU ARE HERE: Setting up Supabase database
⏳ Next: Test authentication and calendar
⏳ Then: Build Phase 2 features
```

**Time to complete setup: ~5 minutes**

Good luck! The app will be fully functional once you complete these steps! 🏎️
