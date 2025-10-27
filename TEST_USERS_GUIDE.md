# 🧪 Testing with Supabase Database Users

## Current Situation

The dev login page checks if users exist in the **Supabase database** (`public.users` table), but this is separate from **Supabase Auth** (authentication).

## Quick Solution: Run the SQL Script

### Step 1: Run the SQL Script (30 seconds)

I've opened the Supabase SQL Editor for you. Now:

1. **Copy** the entire contents of: `supabase/create_test_users.sql`
2. **Paste** into the Supabase SQL Editor
3. **Click "Run"**

This creates:
- ✅ 4 test users in the `public.users` table
- ✅ 4 driver profiles
- ✅ 1 team (Dubai Racing Academy)
- ✅ 3 sample registrations

### Step 2: Verify in Supabase

1. Go to: https://supabase.com/dashboard/project/fhgtuafjzkcppeioiadp/editor
2. Click on **"users"** table
3. You should see 4 rows with emails ending in `@pitbox.test`

### Step 3: Test the Dev Login

1. Go to: http://localhost:3001/auth/dev-login
2. Click on any persona card
3. The app will:
   - Check if the user exists in Supabase `users` table ✅
   - Store user info for the session
   - Redirect to calendar

---

## Why This Works

The app has **two types of user data**:

1. **Supabase Auth Users** (auth.users)
   - Handles authentication (login, OTP, sessions)
   - Created when someone signs up
   - For production use

2. **Application User Profiles** (public.users)
   - Stores user info (name, roles, linked drivers)
   - Created after authentication
   - What the app actually uses

For **testing/development**, we're:
- ✅ Creating profiles in `public.users` (via SQL script)
- ✅ Bypassing Auth for quick testing (dev login page)
- ✅ Using Supabase database to verify users exist

---

## What Happens When You Click "Login as Max"

```
1. Check Supabase: Does driver@pitbox.test exist in public.users? ✅
2. Load profile: Get Max Verstappen's data from Supabase
3. Store session: Save user ID locally
4. Redirect: Go to calendar page
5. App uses: Real Supabase data for everything!
```

All data comes from **your Supabase database** - not localhost!

---

## Test the SQL Script Now

Run this in Supabase SQL Editor to verify it works:

\`\`\`sql
-- Quick test: Check if users table exists and is empty
SELECT COUNT(*) as existing_users FROM public.users WHERE email LIKE '%@pitbox.test';

-- If returns 0: Run the create_test_users.sql script
-- If returns 4: You're all set! Go to /auth/dev-login
\`\`\`

---

## After Running the SQL Script

You'll have these test users **in your Supabase database**:

| Email | Name | Role | Drivers |
|-------|------|------|---------|
| driver@pitbox.test | Max Verstappen | Driver | Max (#33) |
| parent@pitbox.test | Sarah Johnson | Parent | Emma (#17), Oliver (#24) |
| teamowner@pitbox.test | Ahmed Al Maktoum | Team Owner | - |
| multi@pitbox.test | Lisa Hamilton | Parent + Team Owner | Sophie (#8) |

All stored in your **cloud Supabase database**: `fhgtuafjzkcppeioiadp.supabase.co`

---

## Ready to Test?

1. ✅ SQL Editor is open
2. ✅ create_test_users.sql is open
3. ✅ Dev login page is open

**Just copy, paste, run, and test!** 🏎️

The app will query your **real Supabase database** for all data - tracks, events, users, everything!
