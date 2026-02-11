# GitHub OAuth – fix HTTP 400

A **400** usually means a redirect URL is wrong in one of these places.

## 1. GitHub OAuth App (required)

1. Open [GitHub → Settings → Developer settings → OAuth Apps](https://github.com/settings/developers).
2. Create an app or edit the one you use for Supabase.
3. Set **Authorization callback URL** to exactly:
   ```
   https://gogxqgzvdvtjkvcethnl.supabase.co/auth/v1/callback
   ```
   (No trailing slash. Use your Supabase project URL if different.)

4. Copy the **Client ID** and generate a **Client secret**, then put them in Supabase (step 2).

## 2. Supabase Dashboard

1. **Authentication → Providers → GitHub**  
   Enable GitHub and paste the **Client ID** and **Client secret** from GitHub.

2. **Authentication → URL Configuration**  
   - **Site URL**: `http://localhost:3000` (or your app URL).  
   - **Redirect URLs**: add `http://localhost:3000/auth/callback` (and your production URL when you deploy).

Save and try “Sign in with GitHub” again.
