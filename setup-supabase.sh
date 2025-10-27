#!/bin/bash

echo "🏎️  Pitbox - Supabase Setup Helper"
echo "=================================="
echo ""
echo "This script will help you set up Supabase for Pitbox."
echo ""

# Check if .env.local exists
if [ -f .env.local ]; then
    echo "✅ Found .env.local file"

    # Check if it has real credentials
    if grep -q "placeholder" .env.local; then
        echo "⚠️  .env.local has placeholder values"
        echo ""
        echo "Please follow these steps:"
        echo ""
        echo "1. Go to https://supabase.com and sign in"
        echo "2. Click 'New Project'"
        echo "3. Fill in:"
        echo "   - Name: pitbox"
        echo "   - Database Password: (choose a strong password)"
        echo "   - Region: Singapore or Mumbai (closest to UAE)"
        echo "4. Wait ~2 minutes for the project to be created"
        echo ""
        echo "5. Once created, go to Project Settings → API"
        echo "6. Copy your credentials:"
        echo "   - Project URL (starts with https://)"
        echo "   - anon public key (long string)"
        echo ""
        echo "7. Edit .env.local and replace the placeholder values"
        echo ""
        echo "8. Run the database migration:"
        echo "   - In Supabase dashboard, click 'SQL Editor'"
        echo "   - Click 'New Query'"
        echo "   - Copy the contents of: supabase/migrations/20250127000000_initial_schema.sql"
        echo "   - Paste into the SQL Editor"
        echo "   - Click 'Run' or press Ctrl+Enter"
        echo ""
        echo "9. (Optional) Seed sample data:"
        echo "   - Still in SQL Editor, click 'New Query'"
        echo "   - Copy the contents of: supabase/seed.sql"
        echo "   - Paste and click 'Run'"
        echo "   - This adds 4 UAE tracks + 6 race events"
        echo ""
        echo "10. Restart the dev server:"
        echo "    npm run dev"
        echo ""
    else
        echo "✅ .env.local appears to have real credentials"
        echo ""
        echo "Next steps:"
        echo "1. Make sure you've run the database migration in Supabase"
        echo "2. (Optional) Run the seed data"
        echo "3. Restart the dev server if needed"
    fi
else
    echo "❌ No .env.local file found"
    echo ""
    echo "Creating .env.local template..."
    cp .env.local.example .env.local
    echo "✅ Created .env.local"
    echo ""
    echo "Please follow the steps above to configure it."
fi

echo ""
echo "Need help? Check these files:"
echo "  - SUPABASE_SETUP.md (detailed guide)"
echo "  - QUICKSTART.md (quick setup)"
echo "  - CURRENT_STATUS.md (current status)"
echo ""
