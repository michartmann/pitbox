# 🧪 Test Accounts for Pitbox

## How to Create Test Users

I've prepared SQL to create test user profiles in the database. However, to actually **login** as these users, you have a few options:

### Option 1: Create Auth Users in Supabase (RECOMMENDED)

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard/project/fhgtuafjzkcppeioiadp/auth/users

2. **For each test persona, click "Add user" → "Create new user":**

   **Driver Persona:**
   - Email: `driver@pitbox.test`
   - Password: `TestDriver123!`
   - Auto Confirm User: ✅ Yes

   **Parent Persona:**
   - Email: `parent@pitbox.test`
   - Password: `TestParent123!`
   - Auto Confirm User: ✅ Yes

   **Team Owner Persona:**
   - Email: `teamowner@pitbox.test`
   - Password: `TestOwner123!`
   - Auto Confirm User: ✅ Yes

   **Multi-Role Persona:**
   - Email: `multi@pitbox.test`
   - Password: `TestMulti123!`
   - Auto Confirm User: ✅ Yes

3. **Copy the UUID** of each created user (shows after creation)

4. **Run the SQL script** with the correct UUIDs:
   - Open: `supabase/create_test_users.sql`
   - Replace the hardcoded UUIDs with the actual auth user IDs
   - Run in SQL Editor

### Option 2: Use OTP for Real Email (CURRENT METHOD)

Just use the existing OTP flow with your real email - it works perfectly!

### Option 3: Disable Email Confirmation (DEV ONLY)

1. **Go to**: https://supabase.com/dashboard/project/fhgtuafjzkcppeioiadp/auth/settings
2. **Find**: "Enable email confirmations"
3. **Toggle**: OFF
4. **Now**: You can signup with any email and it auto-confirms

---

## Test User Personas

Once created, you'll have these test accounts:

### 1. 🏎️ Driver - Max Verstappen
**Role**: Driver
**Email**: driver@pitbox.test
**Profile**:
- Racing #33
- Class: X30 Senior
- Chassis: CRG-2024-001
- Engine: IAME-X30-2024
- Team: Dubai Racing Academy
- Registered: IAME UAE Round 1 (Confirmed)

**Use Case**: Test driver self-registration, browsing events

---

### 2. 👨‍👩‍👧 Parent - Sarah Johnson
**Role**: Parent
**Email**: parent@pitbox.test
**Linked Drivers**:
- Emma Johnson (#17, X30 Junior) - Registered for IAME Round 1
- Oliver Johnson (#24, X30 Mini) - Not registered

**Use Case**: Test managing multiple children, parent registration flow

---

### 3. 🏢 Team Owner - Ahmed Al Maktoum
**Role**: Team Owner
**Email**: teamowner@pitbox.test
**Team**: Dubai Racing Academy (owner)
**Responsibilities**: Manage team roster, view registrations

**Use Case**: Test team owner dashboard, roster management

---

### 4. 🌟 Multi-Role - Lisa Hamilton
**Roles**: Parent + Team Owner
**Email**: multi@pitbox.test
**Linked Driver**:
- Sophie Hamilton (#8, X30 Junior) - Registered for Rotax Round 1 (Pending)
**Team**: Dubai Racing Academy (co-owner)

**Use Case**: Test multi-role interface, switching contexts

---

## Team Data

**Dubai Racing Academy**
- Owner: Ahmed Al Maktoum
- Drivers: 4 (Max, Emma, Oliver, Sophie)
- Registrations: 3 active

---

## Sample Registrations Created

1. **Max Verstappen** → IAME UAE Round 1 (Confirmed)
2. **Emma Johnson** → IAME UAE Round 1 (Confirmed)
3. **Sophie Hamilton** → Rotax UAE Round 1 (Pending)

---

## Quick Setup Commands

### 1. Create Auth Users (Supabase Dashboard)
Go to: Auth → Users → Add user (for each persona above)

### 2. Create Profile Data (SQL Editor)
\`\`\`sql
-- Open and run: supabase/create_test_users.sql
\`\`\`

### 3. Verify Creation
\`\`\`sql
-- Check users
SELECT * FROM users WHERE email LIKE '%@pitbox.test';

-- Check drivers
SELECT * FROM driver_profiles;

-- Check registrations
SELECT r.*, e.title, d.name
FROM registrations r
JOIN events e ON r.event_id = e.id
JOIN driver_profiles d ON r.driver_id = d.driver_id;
\`\`\`

---

## Login Testing Flow

1. **Go to**: http://localhost:3001/auth/login
2. **Enter**: One of the test emails (e.g., driver@pitbox.test)
3. **If using Password Auth**:
   - You'll need to modify the login page to accept password
   - Or use Supabase Auth Admin to generate a magic link

4. **If using OTP**:
   - Check the Supabase Auth logs for the OTP code
   - Or use your real email instead

---

## Alternative: Modify Login Page for Testing

If you want to bypass OTP for testing, we can add a "dev mode" to the login page:

1. Add a checkbox "Use test account"
2. When checked, skip OTP and directly create session
3. Only show in development mode

Would you like me to implement this?

---

## Recommended Approach

**For now, the easiest is:**

1. **Disable email confirmations** in Supabase Auth Settings
2. **Use the OTP flow** with any email you have access to
3. **Sign up normally** and you get a real account
4. **Test all features** with your actual account

**Or:**

Let me create a simple dev bypass that lets you login as any test user without OTP - would be much faster for testing!

---

## What's Next?

Would you like me to:
1. ✅ Create a dev login bypass (quickest for testing)
2. ✅ Set up password auth instead of OTP
3. ✅ Create the auth users manually in Supabase
4. ✅ Just use OTP with your real email

Let me know your preference! 🏎️
