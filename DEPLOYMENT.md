# Balance Tab - Deployment Guide

This guide will walk you through deploying your Balance Tab application to the web with Supabase (database) and Vercel (hosting).

## Why This Stack?

- **Supabase**: Free PostgreSQL database with automatic backups, authentication, and real-time capabilities
- **Vercel**: Free hosting with global CDN, automatic SSL, and instant deployments
- **99.99% uptime** and your data is safe even if something crashes

---

## Step 1: Set Up Supabase (Database)

### 1.1 Create Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Start your project"**
3. Sign up with GitHub (recommended) or email
4. It's completely **FREE** (500MB database, 2GB bandwidth/month)

### 1.2 Create a New Project

1. Click **"New Project"**
2. Fill in the details:
   - **Name**: `balance-tab` (or any name you like)
   - **Database Password**: Create a strong password and **SAVE IT SOMEWHERE SAFE**
   - **Region**: Choose the closest region to you
   - **Pricing Plan**: Free tier is selected by default
3. Click **"Create new project"**
4. Wait 2-3 minutes for your database to be ready

### 1.3 Set Up Database Schema

1. In your Supabase dashboard, click on **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Open the `supabase-schema.sql` file in your project folder
4. **Copy all the SQL code** from that file
5. **Paste it** into the Supabase SQL Editor
6. Click **"Run"** (or press Cmd+Enter / Ctrl+Enter)
7. You should see "Success. No rows returned" - that's perfect!

### 1.4 Get Your Supabase Credentials

1. Click on **"Project Settings"** (gear icon in sidebar)
2. Click on **"API"** in the settings menu
3. You'll see two important values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public key** (long string of random characters)
4. **Keep this page open** - you'll need these values soon!

---

## Step 2: Configure Your App for Supabase

### 2.1 Update Environment Variables

1. In your project folder, open the `.env` file
2. Replace the contents with your Supabase credentials:

```env
# Production environment - uses Supabase database
VITE_USE_LOCAL_STORAGE=false
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Replace `your-project-id.supabase.co` with your **Project URL**
4. Replace `your-anon-key-here` with your **anon public key**
5. **Save the file**

### 2.2 Test Locally

Before deploying, let's make sure everything works:

```bash
npm run dev
```

1. Open your browser to http://localhost:5173
2. You should see a **Sign In / Sign Up** screen
3. Create a test account with your email
4. Try adding a client and creating an audit
5. Check that everything works correctly

---

## Step 3: Deploy to Vercel (Web Hosting)

### 3.1 Push Code to GitHub

If you haven't already, create a GitHub repository:

```bash
# Initialize git if not already done
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit - Balance Tab app ready for deployment"

# Create a new repository on GitHub.com, then:
git remote add origin https://github.com/YOUR-USERNAME/balance-tab.git
git branch -M main
git push -u origin main
```

### 3.2 Deploy to Vercel

1. Go to [https://vercel.com](https://vercel.com)
2. Click **"Sign Up"** and sign in with GitHub
3. Click **"Add New..."** → **"Project"**
4. Find your `balance-tab` repository and click **"Import"**
5. **Configure the project**:
   - **Framework Preset**: Vite (should be detected automatically)
   - **Root Directory**: `./` (leave as default)
6. Click **"Environment Variables"** section
7. Add these three variables (click "Add" for each):
   ```
   Name: VITE_USE_LOCAL_STORAGE
   Value: false

   Name: VITE_SUPABASE_URL
   Value: (paste your Supabase Project URL)

   Name: VITE_SUPABASE_ANON_KEY
   Value: (paste your Supabase anon key)
   ```
8. Click **"Deploy"**
9. Wait 2-3 minutes for deployment to complete

### 3.3 Your App is Live!

Once deployed, Vercel will give you a URL like:
```
https://balance-tab-xxxxx.vercel.app
```

**Congratulations! Your app is now accessible from anywhere in the world!** 🎉

---

## Step 4: Configure Custom Domain (Optional)

If you want a custom domain like `balancetab.com`:

1. Buy a domain from Namecheap, GoDaddy, etc.
2. In Vercel dashboard, go to your project
3. Click **"Settings"** → **"Domains"**
4. Add your domain and follow the instructions
5. Vercel provides free SSL certificates automatically

---

## Security & Data Safety

### Your Data is Protected

✅ **Row Level Security (RLS)**: Users can only see their own data
✅ **Authentication Required**: No one can access without an account
✅ **Automatic Backups**: Supabase backs up your database daily
✅ **HTTPS Encryption**: All data is encrypted in transit
✅ **99.99% Uptime**: Your data won't be lost if something crashes

### Daily Backups

Supabase automatically backs up your database daily. To download a backup:

1. Go to Supabase dashboard
2. Click **"Database"** → **"Backups"**
3. Click **"Download"** next to any backup

---

## Maintenance & Updates

### Updating Your App

Whenever you make changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

Vercel automatically deploys your changes in ~2 minutes!

### Monitoring

- **Vercel Dashboard**: See traffic, errors, and performance
- **Supabase Dashboard**: Monitor database usage and API calls

---

## Costs

### Free Tier Limits

**Supabase Free Tier:**
- 500MB database storage
- 2GB bandwidth/month
- 50,000 monthly active users
- Unlimited API requests

**Vercel Free Tier:**
- 100GB bandwidth/month
- Unlimited sites
- Automatic SSL
- Global CDN

### When You Need to Upgrade

If you exceed free tier limits:
- **Supabase Pro**: $25/month (8GB database, 50GB bandwidth)
- **Vercel Pro**: $20/month (1TB bandwidth)

For a small business with 50-100 clients, free tier should be plenty!

---

## Troubleshooting

### "Failed to add client" Error

1. Check Supabase dashboard → **"SQL Editor"**
2. Run: `SELECT * FROM clients;`
3. If you get an error, re-run the schema from `supabase-schema.sql`

### Can't Sign In

1. Check email for confirmation link (check spam folder)
2. In Supabase dashboard → **"Authentication"** → **"Users"**
3. Find your user and click **"Confirm Email"**

### Environment Variables Not Working

1. In Vercel dashboard, go to your project
2. **"Settings"** → **"Environment Variables"**
3. Make sure all three variables are set correctly
4. Click **"Redeploy"** to apply changes

---

## Need Help?

- **Supabase Docs**: https://supabase.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **GitHub Issues**: Create an issue in your repository

---

## Next Steps

Now that your app is deployed:

1. ✅ Share the URL with your team
2. ✅ Create user accounts for everyone who needs access
3. ✅ Start adding clients and tracking balances
4. ✅ Use the calendar to visualize financial activity
5. ✅ Your data is automatically backed up daily!

**Your Balance Tab is now live and secure!** 🚀
