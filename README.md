# Pitbox - Unified Karting Management App

One calm place to manage the chaos of racing.

Pitbox is a karting management application built for UAE teams, parents, and drivers to manage race weekends and practice days seamlessly.

## Features

- **Role-based Authentication**: Email/OTP login with Driver, Parent, and Team Owner roles
- **Event Calendar**: Unified view of race weekends and practice days
- **Event Registration**: Quick signup with prefilled driver data
- **Team Management**: Team owners can create and manage events
- **Roster Management**: Real-time roster updates for events
- **Nordic Design**: Clean, minimal interface with smooth animations

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: TailwindCSS with custom design system
- **Animation**: Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **Forms**: React Hook Form + Zod validation
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

### 1. Clone the Repository

\`\`\`bash
git clone <repository-url>
cd pitbox
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API to find your credentials
3. Run the database migrations:
   - Go to the SQL Editor in your Supabase dashboard
   - Copy the contents of [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql)
   - Paste and execute the SQL
4. (Optional) Seed the database with UAE tracks and events:
   - Copy the contents of [supabase/seed.sql](supabase/seed.sql)
   - Paste and execute in the SQL Editor

### 4. Configure Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Update the values in \`.env.local\`:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL=your-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
\`\`\`

### 5. Run the Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

\`\`\`
pitbox/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── auth/              # Authentication pages
│   │   ├── calendar/          # Event calendar
│   │   ├── events/            # Event details and registration
│   │   └── ...
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components
│   │   └── calendar/         # Calendar-specific components
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utility libraries
│   │   └── supabase/        # Supabase client configuration
│   ├── services/             # API service functions
│   └── types/                # TypeScript type definitions
├── supabase/
│   ├── migrations/           # Database schema migrations
│   └── seed.sql             # Seed data for UAE tracks/events
└── public/                   # Static assets
\`\`\`

## Key Features Implementation Status

### Phase 1 - MVP (Completed)
- ✅ Project setup and infrastructure
- ✅ Database schema with RLS policies
- ✅ TypeScript type definitions
- ✅ Authentication flow (Email/OTP)
- ✅ Role selection (Driver, Parent, Team Owner)
- ✅ Event calendar with filtering
- ✅ Event details page
- ✅ Design system with Nordic aesthetic

### Phase 2 - In Progress
- 🚧 Driver profile management
- 🚧 Event registration flow
- 🚧 Team owner dashboard
- 🚧 Event creation
- 🚧 Roster view with real-time updates
- 🚧 Event pack generation

### Phase 3 - Planned
- ⏳ Payment integration
- ⏳ Push notifications
- ⏳ QR code check-in
- ⏳ Driver stats dashboard
- ⏳ Offline mode

## Database Schema

The application uses the following main tables:

- **users**: User accounts with roles and linked drivers
- **driver_profiles**: Driver information and racing details
- **teams**: Team information and ownership
- **tracks**: UAE karting tracks
- **events**: Race weekends and practice days
- **registrations**: Event sign-ups
- **event_packs**: Downloadable event information

See [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql) for the complete schema.

## Design System

Pitbox uses a Nordic-inspired design system:

- **Colors**:
  - Primary: #0077B6 (Blue)
  - Background: #FFFFFF (White)
  - Surface: #F5F7FA (Light Gray)
  - Text: #1E1E1E (Dark Gray)

- **Typography**: Manrope font family
- **Motion**: 200-300ms ease-in-out transitions
- **Components**: 12px border radius, generous whitespace

## Development

### Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

### Linting

\`\`\`bash
npm run lint
\`\`\`

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add your environment variables in Vercel project settings
4. Deploy!

### Environment Variables for Production

Make sure to set these in your Vercel project:
- \`NEXT_PUBLIC_SUPABASE_URL\`
- \`NEXT_PUBLIC_SUPABASE_ANON_KEY\`

## Contributing

This is a private project for UAE karting management. For feature requests or bug reports, please contact the development team.

## License

Proprietary - All rights reserved

---

**Built with ❤️ for the UAE karting community**
