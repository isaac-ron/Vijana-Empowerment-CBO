# Sanity CMS Setup Guide (Vijana Empowerment Initiative)

Sanity powers all **public website content** (blog posts, graduate stories, team photos, program details, and optional Direct Transfer / Paybill info) with a full rich-text Studio hosted free on `sanity.io`.

> **Privacy Note:** Sanity's free dataset is public. Student enrolments and donor payment records remain strictly private inside **Cloudflare D1** (never stored in Sanity).

---

## 1. Create the Free Sanity Project (2 minutes)

1. Go to [sanity.io/manage](https://www.sanity.io/manage) and sign in.
2. Click **Create new project** -> Name it `Vijana Empowerment Initiative` -> Dataset name: `production` (**Public**).
3. Copy the **Project ID** (short alphanumeric string like `ab12cd34`).

---

## 2. Configure & Deploy Sanity Studio

1. Create `studio/.env.local` (ignored by git):
   ```ini
   SANITY_STUDIO_PROJECT_ID=your_project_id
   SANITY_STUDIO_DATASET=production
   ```
2. Install Studio dependencies and test locally:
   ```bash
   cd studio
   npm install
   npm run dev
   ```
   Open `http://localhost:3333` to inspect the Studio.
3. Deploy the hosted Studio (free forever at `https://vijana-empowerment.sanity.studio`):
   ```bash
   npm run deploy
   ```
   *(If `vijana-empowerment` hostname is taken, edit `studioHost` in `studio/sanity.cli.ts`.)*

---

## 3. Connect the Website & Auto-Publish on Every Edit

1. **Local Next.js testing:** Add to your root `.env.local`:
   ```ini
   NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
   NEXT_PUBLIC_SANITY_DATASET=production
   ```
2. **Cloudflare Pages:** Go to **Settings -> Variables and Secrets** and add:
   - `NEXT_PUBLIC_SANITY_PROJECT_ID` = `your_project_id`
   - `NEXT_PUBLIC_SANITY_DATASET` = `production`
3. **Auto-rebuild when staff click "Publish" (Zero developer effort!):**
   - In **Cloudflare Pages -> Settings -> Builds & deployments -> Deploy hooks**, click **Add deploy hook**, name it `Sanity Publish`, branch `main`, and copy the generated webhook URL.
   - In **[sanity.io/manage](https://www.sanity.io/manage) -> Your Project -> API -> Webhooks -> Create webhook**:
     - **Name:** `Rebuild Cloudflare Site`
     - **URL:** *(paste the Cloudflare Deploy Hook URL)*
     - **Dataset:** `production`
     - **Trigger on:** `Create`, `Update`, `Delete`
     - **Filter:** `_type in ["post", "graduateStory", "teamMember", "program", "siteSettings"]`
   - Now, whenever Valary, Pheny, or Hilda publishes a blog post, updates a graduate story, or turns on M-Pesa Paybill details in **Site Settings**, the live site updates automatically in ~60 seconds!

---

## 4. Invite Staff Editors (Up to 20 Free Seats)

1. In **[sanity.io/manage](https://www.sanity.io/manage) -> Your Project -> Members -> Invite members**.
2. Add staff emails (e.g., `info@vijanaempowerment.org` and leadership emails).
3. Bookmark **`https://vijana-empowerment.sanity.studio`** for them.

### What Staff Can Manage in Studio
- **Site Settings & Direct Transfer:** Update contact details or toggle on M-Pesa Paybill / Till / Bank details under the donation form.
- **Blog & Field Updates:** Write articles with rich text, quotes, and photos. The homepage **"From the field"** section and `/updates/` page activate automatically as soon as the first post is published!
- **Graduate Success Stories:** Replace the placeholder stories on `/impact` with real graduate profiles and photos.
- **Team & Staff:** Add, reorder, or update staff portraits on `/about`.
- **Training Programs:** Toggle **"Enrollment open"** on/off, update photos, modules, or intake options for any of the 4 tracks.
