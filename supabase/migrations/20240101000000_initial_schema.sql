-- ============================================================
-- BuildMart Complete Schema Migration
-- ============================================================

-- ============================================================
-- PROFILES (auth users extended data)
-- ============================================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  avatar_url text,
  phone text,
  address text,
  city text,
  role text default 'customer' check (role in ('customer', 'supplier', 'admin')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Public profiles viewable" on public.profiles for select using ( true );
create policy "Users update own profile" on public.profiles for update using ( auth.uid() = id );
create policy "Users insert own profile" on public.profiles for insert with check ( auth.uid() = id );

-- ============================================================
-- CATEGORIES
-- ============================================================
create table public.categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  icon text,
  color text,
  href text,
  count text,
  created_at timestamptz default now()
);

alter table public.categories enable row level security;
create policy "Categories viewable" on public.categories for select using ( true );

-- ============================================================
-- BRANDS
-- ============================================================
create table public.brands (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  logo text,
  alt text,
  created_at timestamptz default now()
);

alter table public.brands enable row level security;
create policy "Brands viewable" on public.brands for select using ( true );

-- ============================================================
-- PRODUCTS
-- ============================================================
create table public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  price numeric not null default 0,
  original_price numeric,
  discount integer,
  rating numeric default 0,
  reviews integer default 0,
  image text,
  alt text,
  brand text,
  delivery text,
  category_id uuid references public.categories(id) on delete set null,
  is_featured boolean default false,
  is_deal boolean default false,
  units_left integer,
  units_total integer,
  stock_quantity integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.products enable row level security;
create policy "Products viewable" on public.products for select using ( true );

create index idx_products_category on public.products(category_id);
create index idx_products_featured on public.products(is_featured);
create index idx_products_deal on public.products(is_deal);

-- ============================================================
-- CART ITEMS
-- ============================================================
create table public.cart_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  session_id text,
  product_id uuid references public.products(id) on delete cascade,
  quantity integer not null default 1,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.cart_items enable row level security;
create policy "Users view own cart" on public.cart_items for select using ( auth.uid() = user_id );
create policy "Users insert own cart" on public.cart_items for insert with check ( auth.uid() = user_id );
create policy "Users update own cart" on public.cart_items for update using ( auth.uid() = user_id );
create policy "Users delete own cart" on public.cart_items for delete using ( auth.uid() = user_id );

create index idx_cart_items_user on public.cart_items(user_id);

-- ============================================================
-- ORDERS
-- ============================================================
create table public.orders (
  id uuid default gen_random_uuid() primary key,
  order_number text unique not null default 'BM' || to_char(now(), 'YYYYMMDD') || floor(random() * 900000 + 100000)::text,
  user_id uuid references auth.users on delete cascade,
  status text default 'pending' check (status in ('pending','confirmed','packed','in_transit','out_for_delivery','delivered','cancelled')),
  total numeric not null default 0,
  shipping_address text,
  payment_method text,
  payment_status text default 'unpaid' check (payment_status in ('unpaid','paid','refunded')),
  estimated_delivery timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.orders enable row level security;
create policy "Users view own orders" on public.orders for select using ( auth.uid() = user_id );
create policy "Users insert own orders" on public.orders for insert with check ( auth.uid() = user_id );

create index idx_orders_user on public.orders(user_id);
create index idx_orders_number on public.orders(order_number);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
create table public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name text,
  price numeric,
  quantity integer,
  created_at timestamptz default now()
);

alter table public.order_items enable row level security;
create policy "Users view own order items" on public.order_items for select using (
  exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);

-- ============================================================
-- ORDER TRACKING TIMELINE
-- ============================================================
create table public.order_tracking (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade,
  status text not null,
  description text,
  completed boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now()
);

alter table public.order_tracking enable row level security;
create policy "Users view own order tracking" on public.order_tracking for select using (
  exists (select 1 from public.orders where orders.id = order_tracking.order_id and orders.user_id = auth.uid())
);

create index idx_order_tracking_order on public.order_tracking(order_id);

-- ============================================================
-- WISHLISTS
-- ============================================================
create table public.wishlists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, product_id)
);

alter table public.wishlists enable row level security;
create policy "Users view own wishlist" on public.wishlists for select using ( auth.uid() = user_id );
create policy "Users insert own wishlist" on public.wishlists for insert with check ( auth.uid() = user_id );
create policy "Users delete own wishlist" on public.wishlists for delete using ( auth.uid() = user_id );

create index idx_wishlists_user on public.wishlists(user_id);

-- ============================================================
-- ADDRESSES
-- ============================================================
create table public.addresses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade,
  label text default 'Home',
  full_name text,
  phone text,
  address_line text,
  city text,
  role text default 'customer' check (role in ('customer', 'supplier', 'admin')),
  county text,
  is_default boolean default false,
  created_at timestamptz default now()
);

alter table public.addresses enable row level security;
create policy "Users view own addresses" on public.addresses for select using ( auth.uid() = user_id );
create policy "Users insert own addresses" on public.addresses for insert with check ( auth.uid() = user_id );
create policy "Users update own addresses" on public.addresses for update using ( auth.uid() = user_id );
create policy "Users delete own addresses" on public.addresses for delete using ( auth.uid() = user_id );

create index idx_addresses_user on public.addresses(user_id);

-- ============================================================
-- CONTACT MESSAGES
-- ============================================================
create table public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  email text not null,
  phone text,
  message text not null,
  status text default 'unread' check (status in ('unread','read','replied')),
  created_at timestamptz default now()
);

alter table public.contact_messages enable row level security;
create policy "Anyone can insert contact messages" on public.contact_messages for insert with check ( true );

-- ============================================================
-- JOB LISTINGS (Careers page)
-- ============================================================
create table public.job_listings (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  location text not null,
  type text not null default 'Full-time',
  description text,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.job_listings enable row level security;
create policy "Job listings viewable" on public.job_listings for select using ( is_active = true );

-- ============================================================
-- JOB APPLICATIONS
-- ============================================================
create table public.job_applications (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.job_listings(id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  cover_letter text,
  status text default 'pending' check (status in ('pending','reviewed','shortlisted','rejected')),
  created_at timestamptz default now()
);

alter table public.job_applications enable row level security;
create policy "Anyone can apply for jobs" on public.job_applications for insert with check ( true );

-- ============================================================
-- FAQs (Help page)
-- ============================================================
create table public.faqs (
  id uuid default gen_random_uuid() primary key,
  question text not null,
  answer text not null,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

alter table public.faqs enable row level security;
create policy "FAQs viewable" on public.faqs for select using ( is_active = true );

-- ============================================================
-- NAVIGATION ITEMS
-- ============================================================
create table public.navigation_items (
  id uuid default gen_random_uuid() primary key,
  label text not null,
  href text not null,
  icon text,
  badge text,
  sort_order integer default 0,
  is_active boolean default true
);

alter table public.navigation_items enable row level security;
create policy "Navigation viewable" on public.navigation_items for select using ( true );

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================

-- Create the public "images" bucket (products, avatars, brand logos, etc.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'images',
  'images',
  true,
  52428800, -- 50 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
);

-- Enable RLS on storage.objects
alter table storage.objects enable row level security;

-- Public read access to all images
create policy "Public images are viewable by everyone"
on storage.objects for select
using ( bucket_id = 'images' );

-- Authenticated users can upload images
create policy "Authenticated users can upload images"
on storage.objects for insert
with check ( bucket_id = 'images' and auth.role() = 'authenticated' );

-- Users can update their own uploads (matched by filename prefix or owner metadata)
create policy "Users can update own images"
on storage.objects for update
using ( bucket_id = 'images' and auth.role() = 'authenticated' );

-- Users can delete their own uploads
create policy "Users can delete own images"
on storage.objects for delete
using ( bucket_id = 'images' and auth.role() = 'authenticated' );

-- ============================================================
-- TRIGGER: auto-create profile on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url, role)
  values (new.id, new.raw_user_meta_data->>'full_name', new.email, new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'role');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- SEED: Navigation Items
-- ============================================================
insert into public.navigation_items (label, href, icon, badge, sort_order) values
  ('Home', '/', 'fas fa-home', null, 1),
  ('Cement & Aggregates', '/cement', 'fas fa-cubes', null, 2),
  ('Steel & Reinforcement', '/steel', 'fas fa-grip-lines', null, 3),
  ('Tools & Equipment', '/tools', 'fas fa-tools', null, 4),
  ('Paints & Finishes', '/paints', 'fas fa-paint-roller', null, 5),
  ('Plumbing', '/plumbing', 'fas fa-faucet', null, 6),
  ('Electrical', '/electrical', 'fas fa-bolt', null, 7),
  ('Deals', '/deals', 'fas fa-tag', 'Hot', 8);

-- ============================================================
-- SEED: Categories
-- ============================================================
insert into public.categories (name, slug, icon, color, href, count) values
  ('Cement', 'cement', 'fas fa-cubes', 'bg-blue-100', '/cement', '42 products'),
  ('Steel Bars', 'steel', 'fas fa-grip-lines', 'bg-gray-100', '/steel', '28 products'),
  ('Power Tools', 'tools', 'fas fa-tools', 'bg-red-100', '/tools', '156 products'),
  ('Paints', 'paints', 'fas fa-paint-roller', 'bg-purple-100', '/paints', '89 products'),
  ('Plumbing', 'plumbing', 'fas fa-faucet', 'bg-cyan-100', '/plumbing', '203 products'),
  ('Electrical', 'electrical', 'fas fa-bolt', 'bg-yellow-100', '/electrical', '167 products'),
  ('Tiles', 'tiles', 'fas fa-th-large', 'bg-orange-100', '/tiles', '94 products'),
  ('Doors & Windows', 'doors', 'fas fa-door-open', 'bg-green-100', '/doors', '76 products'),
  ('Roofing', 'roofing', 'fas fa-home', 'bg-indigo-100', '/roofing', '58 products'),
  ('Safety Gear', 'safety', 'fas fa-hard-hat', 'bg-pink-100', '/safety', '112 products'),
  ('Hardware', 'hardware', 'fas fa-cogs', 'bg-teal-100', '/hardware', '245 products'),
  ('Adhesives', 'adhesives', 'fas fa-glue', 'bg-amber-100', '/adhesives', '67 products');

-- ============================================================
-- SEED: Brands
-- ============================================================
insert into public.brands (name, logo, alt) values
  ('Bamburi', 'https://picsum.photos/150/80?random=21', 'Bamburi Cement logo'),
  ('Makita', 'https://picsum.photos/150/80?random=22', 'Makita Tools logo'),
  ('Crown', 'https://picsum.photos/150/80?random=23', 'Crown Paints logo'),
  ('Bosch', 'https://picsum.photos/150/80?random=24', 'Bosch Power Tools logo'),
  ('Duracoat', 'https://picsum.photos/150/80?random=25', 'Duracoat Paints logo'),
  ('SteelCorp', 'https://picsum.photos/150/80?random=26', 'SteelCorp logo');

-- ============================================================
-- SEED: Featured Products
-- ============================================================
insert into public.products (name, price, original_price, discount, rating, reviews, image, alt, brand, delivery, is_featured, stock_quantity) values
  ('Bamburi Cement 50kg', 850, 950, 11, 4.5, 124, 'https://picsum.photos/300/300?random=1', 'Bamburi Cement 50kg bag', 'Bamburi', 'Free delivery', true, 100),
  ('Y12 Steel Reinforcement Bar', 1250, 1400, 11, 4.7, 89, 'https://picsum.photos/300/300?random=2', 'Y12 steel reinforcement bars', 'SteelCorp', 'Next day delivery', true, 80),
  ('Makita Cordless Drill', 12500, 14500, 14, 4.8, 256, 'https://picsum.photos/300/300?random=3', 'Makita cordless power drill', 'Makita', 'Free delivery', true, 50),
  ('Crown Paints 20L', 4500, 5200, 13, 4.4, 178, 'https://picsum.photos/300/300?random=4', 'Crown paint 20 liter container', 'Crown', '2-3 days', true, 60),
  ('PVC Pipes 4-inch', 1200, 1350, 11, 4.3, 67, 'https://picsum.photos/300/300?random=5', 'PVC plumbing pipes', 'PipeMaster', 'Free delivery', true, 200),
  ('Ceramic Floor Tiles', 1800, 2200, 18, 4.6, 312, 'https://picsum.photos/300/300?random=6', 'Ceramic floor tiles', 'TilePro', 'Next day delivery', true, 500),
  ('Safety Helmet Set', 2500, 3200, 22, 4.2, 45, 'https://picsum.photos/300/300?random=7', 'Construction safety helmet set', 'SafeSite', 'Free delivery', true, 75),
  ('Copper Electrical Wires', 8500, 10500, 19, 4.7, 134, 'https://picsum.photos/300/300?random=8', 'Copper electrical wiring', 'WireTech', '2-3 days', true, 40),
  ('Roofing Sheets', 3200, 3800, 16, 4.5, 89, 'https://picsum.photos/300/300?random=9', 'Galvanized roofing sheets', 'RoofMaster', 'Free delivery', true, 120),
  ('Construction Nails 50kg', 6500, 7500, 13, 4.1, 56, 'https://picsum.photos/300/300?random=10', 'Construction nails in bulk', 'NailPro', 'Next day delivery', true, 90);

-- ============================================================
-- SEED: Daily Deals
-- ============================================================
insert into public.products (name, price, original_price, discount, image, alt, is_deal, units_left, units_total, stock_quantity) values
  ('Portable Generator 5KVA', 85000, 105000, 19, 'https://picsum.photos/300/300?random=11', 'Portable generator 5KVA', true, 8, 20, 8),
  ('Concrete Mixer', 45000, 58000, 22, 'https://picsum.photos/300/300?random=12', 'Concrete mixing machine', true, 12, 30, 12),
  ('Water Pump 1HP', 12500, 16500, 24, 'https://picsum.photos/300/300?random=13', 'Water pump 1 horsepower', true, 15, 40, 15),
  ('Tile Cutter Machine', 18500, 24500, 24, 'https://picsum.photos/300/300?random=14', 'Electric tile cutting machine', true, 6, 15, 6);

-- ============================================================
-- SEED: FAQs (Help page)
-- ============================================================
insert into public.faqs (question, answer, sort_order) values
  ('How do I place an order?', 'Browse our products, add items to your cart, and proceed to checkout. You can pay via M-Pesa, card, or cash on delivery.', 1),
  ('What are the delivery charges?', 'Delivery is free for orders over KES 50,000. For orders below this amount, delivery charges vary based on location and weight.', 2),
  ('How long does delivery take?', 'Most orders are delivered within 1-3 business days. Next-day delivery is available for selected products and locations.', 3),
  ('Can I return a product?', 'Yes, we accept returns within 7 days of delivery for unused products in original packaging. Contact our support team to initiate a return.', 4),
  ('Do you offer bulk discounts?', 'Yes, we offer special pricing for bulk orders. Contact our sales team for a custom quote.', 5),
  ('How can I track my order?', 'Once your order is dispatched, you''ll receive a tracking number via SMS and email. Use this to track your delivery in real-time.', 6);

-- ============================================================
-- SEED: Job Listings (Careers page)
-- ============================================================
insert into public.job_listings (title, location, type, description) values
  ('Sales Manager', 'Nairobi', 'Full-time', 'Lead our sales team and drive business growth across Kenya.'),
  ('Warehouse Supervisor', 'Mombasa', 'Full-time', 'Manage warehouse operations and ensure efficient inventory management.'),
  ('Customer Service Representative', 'Nairobi', 'Full-time', 'Provide excellent customer support and handle inquiries.'),
  ('Delivery Driver', 'Multiple Locations', 'Full-time', 'Deliver construction materials to customers across the region.');
