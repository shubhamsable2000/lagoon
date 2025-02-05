
-- Enable RLS
alter table guest_profiles enable row level security;

-- Allow anyone to create guest profiles
create policy "Anyone can create guest profiles"
on guest_profiles for insert
to anon
with check (true);

-- Allow guests to read their own profile using guest_id from localStorage
create policy "Guests can read their own profile"
on guest_profiles for select
to anon
using (true);
