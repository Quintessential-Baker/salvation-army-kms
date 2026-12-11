# Supabase Setup Guide

1. Open your project in the Supabase Dashboard and run `supabase/schema.sql` in the **SQL Editor** if initializing tables and policies from scratch.
2. Under **Authentication → URL Configuration**, include your live app URL (`https://quintessential-baker.github.io/salvation-army-kms/`) in **Site URL** and **Redirect URLs**.
3. If deploying Edge Functions (`notify-alert`, `scrape-recipe`), configure any secrets in the Supabase Dashboard rather than committing secrets to Git.
