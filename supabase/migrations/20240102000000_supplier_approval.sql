-- Add superadmin to profiles role constraint
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role in ('customer', 'supplier', 'admin', 'superadmin'));

-- Add approved column for supplier approval workflow
alter table public.profiles
  add column if not exists approved boolean default false;

-- Superadmins can read all profiles
create policy "Superadmins can view all profiles"
  on public.profiles for select
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'superadmin'
    )
  );

-- Superadmins can update any profile (for approving suppliers)
create policy "Superadmins can update any profile"
  on public.profiles for update
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'superadmin'
    )
  );
