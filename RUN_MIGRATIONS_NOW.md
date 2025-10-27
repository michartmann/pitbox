# 🚀 Run Database Migrations - FINAL STEP!

## ✅ What's Done
- ✅ Supabase credentials configured
- ✅ Dev server restarted with new credentials
- ✅ Migration files ready

## 📋 Complete These 2 Steps (2 minutes)

I've opened the Supabase SQL Editor for you. Now:

### Step 1: Run the Main Migration (1 minute)

1. **In the SQL Editor that just opened:**
   - You should see a new query editor

2. **Copy the migration SQL:**
   - I've opened the file: `supabase/migrations/20250127000000_initial_schema.sql`
   - Select ALL (Cmd+A)
   - Copy (Cmd+C)

3. **Paste and run:**
   - Click in the SQL Editor
   - Paste (Cmd+V)
   - Click "Run" or press `Ctrl+Enter`
   - Wait ~5 seconds
   - You should see: ✅ **Success. No rows returned**

4. **Verify tables were created:**
   - In Supabase dashboard, click "Table Editor" (left sidebar)
   - You should see 7 new tables:
     - users
     - teams
     - driver_profiles
     - tracks
     - events
     - registrations
     - event_packs

### Step 2: Add Sample Data (30 seconds - OPTIONAL but recommended)

1. **In SQL Editor, click "New query"**

2. **Copy the seed data:**
   ```bash
   open supabase/seed.sql
   ```
   - Or find it in your file browser
   - Select ALL
   - Copy

3. **Paste and run:**
   - Paste into SQL Editor
   - Click "Run"
   - This adds:
     - ✅ 4 UAE karting tracks
     - ✅ 6 race events for 2026

4. **Verify the data:**
   - Click "Table Editor" → "tracks"
   - You should see 4 rows (Dubai Kartdrome, Al Ain, Yas Marina, Dubai Autodrome)
   - Click "events" table
   - You should see 6 rows (IAME UAE + Rotax UAE races)

---

## 🎯 After Running Migrations

Your app will be **100% functional**!

### Test It Immediately:

1. **Go to:** http://localhost:3001

2. **You should see:**
   - ✅ Homepage loads without errors
   - ✅ No "Supabase client error" in console

3. **Test Login:**
   - Click "Get Started"
   - Enter your email
   - Click "Send OTP Code"
   - Check your email for the code
   - Enter the code
   - Select your role
   - Fill in your name
   - ✅ You're in!

4. **Test Calendar:**
   - After login, you'll see the Event Calendar
   - If you ran seed.sql: 6 events will appear
   - Try the filters (All / Race Weekends / Practice Days)
   - Click an event to see details

---

## 🎉 Once Complete

You'll have:
- ✅ Full authentication working
- ✅ Event calendar with real data
- ✅ Event details pages
- ✅ 4 UAE tracks in database
- ✅ 6 race events to browse
- ✅ Complete role-based access

---

## ⚡ Quick Commands

If you need to restart the dev server:
\`\`\`bash
# Stop: Ctrl+C
npm run dev
\`\`\`

If you want to check the database:
\`\`\`bash
# In Supabase dashboard
Table Editor → Select a table
\`\`\`

---

## 🆘 Troubleshooting

### Migration fails with "already exists" error
- Tables were already created
- You can skip to Step 2 (seed data)
- Or drop tables first (Table Editor → select table → ... → Delete table)

### Seed data fails
- Make sure migration (Step 1) completed successfully
- Check that tracks table exists
- Run it again (it's idempotent)

### Still seeing "Supabase client error"
- Make sure you restarted the dev server
- Check .env.local has the correct values
- Clear browser cache and reload

---

## 📍 Current Status

\`\`\`
✅ Supabase project created
✅ Credentials configured
✅ Dev server running
👉 YOU ARE HERE: Run migrations in Supabase SQL Editor
⏳ Then: Test the app!
\`\`\`

**The SQL Editor should be open in your browser. Let's finish this!** 🏎️
