# Balance Tab

A modern client balance management system with integrated audit history and calendar visualization.

## Features

### Client Management
- Add and manage clients with full contact information
- Track current balance for each client
- Color-coded balance display (green for positive, red for negative)
- Delete clients with confirmation

### Balance Auditing
- Simple audit input system using +/- format (+400 to add, -200 to subtract)
- Permanent, non-editable audit history
- Add optional notes to each audit entry
- Attach receipts or proof images (up to 5MB)
- Real-time balance updates
- Chronological audit history display

### Calendar Integration
- Modern calendar view with visual activity tracking
- Automatic color-coded markers for audit entries
- Create and manage regular calendar events
- Click on audit markers to view audit details
- Edit/delete regular events (audit entries are locked)
- Navigate to client detail from calendar audit entries

### Data Storage
- **Development Mode**: localStorage for quick testing
- **Production Mode**: Supabase PostgreSQL database
- **Automatic daily backups** (when using Supabase)
- **Row-level security** for multi-user support
- **Easy migration** between storage backends

## Tech Stack

- **Frontend**: React + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui inspired components
- **Calendar**: React Big Calendar
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth

## Deployment

Ready to deploy your app to the web? See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for complete step-by-step instructions.

**Quick Summary:**
1. **Create Supabase account** (free) → Set up database
2. **Push to GitHub** → Version control
3. **Deploy to Vercel** (free) → Your app goes live in minutes!

Your app will be accessible from anywhere in the world with:
- ✅ Secure user authentication
- ✅ Automatic daily database backups
- ✅ 99.99% uptime guarantee
- ✅ HTTPS encryption
- ✅ Global CDN for fast loading

## Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open your browser and navigate to the URL shown in the terminal (typically http://localhost:5173)

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage Guide

### Adding a Client

1. Click the "Add Client" button
2. Fill in the required fields:
   - Full Name
   - Phone Number
   - Address (optional)
   - Initial Balance
3. Click "Add Client" to save

### Auditing a Client Balance

1. Click on a client card to view details
2. In the "Audit Balance" section, enter the amount:
   - Use `+400` to add 400 to the balance
   - Use `-200` to subtract 200 from the balance
3. Optionally add a note explaining the reason
4. Optionally attach a receipt or proof image
5. Click "Submit Audit"

The balance will update immediately, and the audit entry will appear in the history and on the calendar.

### Using the Calendar

1. Click on the "Calendar" tab
2. To create an event:
   - Click on any date/time slot
   - Fill in the event details
   - Click "Create Event"
3. To view an event:
   - Click on any event in the calendar
   - View details in the popup
4. Audit entries appear as color-coded markers:
   - Green: Client has positive balance
   - Red: Client has negative balance
   - Click to view audit details
   - Click "View Audit Details" to navigate to the client

### Deleting a Client

1. Click the trash icon on a client card
2. Confirm the deletion
3. All associated audits and calendar entries will also be deleted

## Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components (Button, Card, Input, etc.)
│   ├── Auth.tsx        # Authentication (Sign in/Sign up)
│   ├── ClientCard.tsx  # Client card display
│   ├── ClientForm.tsx  # Form to add new clients
│   ├── ClientDetail.tsx # Client detail view with audit system
│   └── CalendarView.tsx # Calendar component
├── services/           # Business logic and data services
│   ├── storage.ts      # Storage adapter (switches between backends)
│   ├── localStorageService.ts  # localStorage implementation
│   └── supabaseStorage.ts      # Supabase database implementation
├── types/              # TypeScript type definitions
│   └── index.ts        # All type definitions
├── lib/                # Utility functions
│   ├── utils.ts        # Helper functions (cn, etc.)
│   └── supabase.ts     # Supabase client configuration
├── App.tsx             # Main application component
├── App.auth.tsx        # App wrapper with authentication
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

## Switching Between Storage Modes

The app supports two storage modes:

### Development Mode (localStorage)
Perfect for local testing without setting up a database:
```env
VITE_USE_LOCAL_STORAGE=true
```

### Production Mode (Supabase)
For real-world use with secure cloud database:
```env
VITE_USE_LOCAL_STORAGE=false
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

## Future Enhancements

Potential features to add:

1. ✅ ~~Backend database support~~ (Already implemented!)
2. ✅ ~~User authentication~~ (Already implemented!)
3. ✅ ~~Multi-user support~~ (Already implemented!)
4. Export audit history to PDF or Excel
5. Advanced reporting and analytics
6. Real-time sync across devices
7. SMS/Email notifications for balance changes
8. Currency support (multiple currencies)
9. Recurring transactions
10. Client categories/tags

## License

This project is open source and available under the MIT License.
