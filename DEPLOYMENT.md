# Pitbox Deployment Guide

This guide will walk you through deploying Pitbox to Render.com, a modern cloud platform that makes it easy to deploy Next.js applications.

## Prerequisites

Before deploying, ensure you have:

- [x] A GitHub account with the Pitbox repository
- [x] A [Render.com](https://render.com) account (free tier available)
- [x] A Supabase project with the database schema set up
- [x] All environment variables documented

## Deployment Options

### Option 1: Deploy Using Render Blueprint (Recommended)

The repository includes a `render.yaml` file that automates the deployment process.

1. **Push Your Code to GitHub**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Connect to Render**
   - Go to [https://dashboard.render.com](https://dashboard.render.com)
   - Click "New +" → "Blueprint"
   - Connect your GitHub account
   - Select the `pitbox` repository
   - Render will automatically detect `render.yaml`

3. **Configure Environment Variables**

   In the Render dashboard, add these environment variables:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   NODE_ENV=production
   ```

4. **Deploy**
   - Click "Apply" to start the deployment
   - Wait 3-5 minutes for the build to complete
   - Your app will be live at `https://pitbox.onrender.com` (or your custom domain)

---

### Option 2: Manual Deployment

If you prefer manual setup:

1. **Create New Web Service**
   - Go to [https://dashboard.render.com](https://dashboard.render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

2. **Configure Build Settings**
   - **Name:** `pitbox` (or your preferred name)
   - **Region:** Oregon (US West) - *Closest to UAE would be Frankfurt (EU)*
   - **Branch:** `main`
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
   - **Instance Type:** Free (for testing) or Starter ($7/mo for production)

3. **Add Environment Variables**

   Click "Advanced" → "Add Environment Variable" for each:

   | Key | Value | Notes |
   |-----|-------|-------|
   | `NODE_ENV` | `production` | Required |
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | From Supabase dashboard |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | From Supabase dashboard |

4. **Deploy**
   - Click "Create Web Service"
   - Monitor the build logs
   - First deployment takes 3-5 minutes

---

## Post-Deployment Configuration

### 1. Configure Custom Domain (Optional)

If you have a custom domain like `pitbox.ae`:

1. Go to your Render service → Settings → Custom Domain
2. Add your domain (e.g., `pitbox.ae` or `www.pitbox.ae`)
3. Update your DNS records as instructed by Render:
   - **Type:** CNAME
   - **Name:** `@` or `www`
   - **Value:** `pitbox.onrender.com`
4. SSL certificate is automatically provisioned (takes 5-10 minutes)

### 2. Update Supabase Allowed URLs

1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Add your Render URL to **Site URL** and **Redirect URLs**:
   ```
   https://pitbox.onrender.com
   https://your-custom-domain.com (if using custom domain)
   ```

### 3. Test Authentication Flow

1. Visit your deployed app
2. Test dev login: `https://your-app.onrender.com/auth/dev-login`
3. Verify Supabase connection works
4. Test event creation and registration

---

## Automatic Deployments

Render automatically deploys your app whenever you push to the `main` branch:

```bash
# Make changes locally
git add .
git commit -m "Your commit message"
git push origin main

# Render will automatically rebuild and deploy (2-3 minutes)
```

---

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | `https://abc123.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key (public) | `eyJhbGc...` |
| `NODE_ENV` | Node environment | `production` |

### Finding Supabase Credentials

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project → Settings → API
3. Copy **Project URL** and **anon public** key

---

## Monitoring & Logs

### View Build Logs
- Render Dashboard → Your Service → Logs
- Monitor build progress and errors in real-time

### View Runtime Logs
- Render Dashboard → Your Service → Logs → Runtime
- See server errors, API requests, and application logs

### Health Checks
Render automatically monitors your app's health:
- **Health Check Path:** `/` (root path)
- **Frequency:** Every 30 seconds
- **Auto-restart:** If app becomes unresponsive

---

## Troubleshooting

### Build Fails

**Problem:** Build fails with module errors
**Solution:**
```bash
# Locally, ensure dependencies are correct
npm install
npm run build

# If successful, commit package-lock.json
git add package-lock.json
git commit -m "Update dependencies"
git push
```

**Problem:** Build fails with "out of memory"
**Solution:** Upgrade to Starter plan ($7/mo) for more build resources

### App Doesn't Start

**Problem:** App builds but doesn't start
**Solution:**
1. Check environment variables are set correctly
2. Verify Start Command: `npm start`
3. Check runtime logs for errors

### Supabase Connection Fails

**Problem:** Authentication doesn't work
**Solution:**
1. Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
2. Check `NEXT_PUBLIC_SUPABASE_ANON_KEY` is the **anon key** (not service key)
3. Add Render URL to Supabase allowed URLs

### Slow Performance on Free Tier

**Problem:** App is slow or goes to sleep
**Solution:**
- Free tier instances spin down after 15 minutes of inactivity
- First request after sleep takes 30-60 seconds
- Upgrade to Starter plan ($7/mo) for always-on instances

---

## Production Optimizations

### 1. Enable Compression

Update `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true, // Enable gzip compression
};
```

### 2. Add Cache Headers

Already configured via Next.js automatic optimization for:
- Static assets (images, fonts, CSS, JS)
- API routes with proper cache headers

### 3. Monitor Performance

Use Render's built-in metrics:
- CPU usage
- Memory usage
- Request latency
- Error rates

---

## Scaling Considerations

### When to Upgrade from Free Tier

Upgrade to **Starter** ($7/mo) when:
- You have regular users (app needs to stay warm)
- You need faster build times
- You require more memory (512MB → 2GB)

### When to Upgrade to Standard

Upgrade to **Standard** ($25/mo) when:
- You have 100+ concurrent users
- You need horizontal scaling (multiple instances)
- You require 99.9% uptime SLA

---

## Backup & Disaster Recovery

### Database Backups

Supabase handles database backups automatically:
- **Free tier:** Daily backups (7-day retention)
- **Pro tier:** Point-in-time recovery

### Application Backup

Your application code is version controlled in GitHub:
- Every commit is a backup point
- Easy rollback via Render's deployment history

---

## Cost Estimates

| Plan | Cost | Use Case |
|------|------|----------|
| **Free** | $0/mo | Testing, development, personal projects |
| **Starter** | $7/mo | Small teams, 100-500 users |
| **Standard** | $25/mo | Production apps, 1000+ users |

---

## Support & Resources

- **Render Docs:** [https://render.com/docs/deploy-nextjs-app](https://render.com/docs/deploy-nextjs-app)
- **Next.js Docs:** [https://nextjs.org/docs/deployment](https://nextjs.org/docs/deployment)
- **Supabase Docs:** [https://supabase.com/docs](https://supabase.com/docs)
- **GitHub Issues:** Report bugs in your repository

---

## Quick Reference Commands

```bash
# Local development
npm run dev

# Build locally (test before deploy)
npm run build
npm start

# Deploy to Render (automatic)
git push origin main

# View logs
# Go to Render Dashboard → Logs

# Rollback deployment
# Go to Render Dashboard → Deployments → Redeploy previous version
```

---

## Checklist Before Going Live

- [ ] All environment variables set in Render
- [ ] Supabase URL allowlist updated
- [ ] Custom domain configured (if using)
- [ ] SSL certificate active
- [ ] Test authentication flow
- [ ] Test event creation and registration
- [ ] Test event pack PDF generation
- [ ] Test real-time roster updates
- [ ] Monitor logs for errors
- [ ] Set up Render email notifications for deployment status

---

**Deployment Status:** ✅ Production Ready

Your Pitbox app is now deployed and accessible at your Render URL!
