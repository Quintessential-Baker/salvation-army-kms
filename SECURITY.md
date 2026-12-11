# Security & Access Notes

- Keep private keys, `.env` files, and service secrets out of GitHub. Only public client configuration belongs in frontend code, backed by Supabase Row-Level Security (RLS).
- Use individual PINs, rotate default credentials after setup, and lock shared kitchen tablets when stepping away.
- Avoid committing personal client data (PII) into repository files.
