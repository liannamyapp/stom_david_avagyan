# Դավիթ Ավագյան — ստոմատոլոգիական կայք

Next.js 16 (App Router) + TypeScript + Supabase (Postgres, Auth, RLS)։

## Հնարավորություններ

**Կայք (հիվանդի համար)**
- Ծառայություններ՝ մոտավոր գնով և տևողությամբ
- Առցանց հերթագրում․ ծառայություն → ազատ օր → ազատ ժամ → տվյալներ
- Ազատ ժամերը հաշվարկվում են գրաֆիկից, ընդմիջումից, ոչ աշխատանքային օրերից և զբաղված ժամերից
- Կրկնակի ամրագրում չի լինի․ ստուգումը կատարվում է բազայում (`create_booking`, transaction lock)
- Ամրագրման կոդ, չեղարկում՝ կոդ + հեռախոսի վերջին 4 թիվ
- Հայտարարություններ, շնորհավորանքներ, ակցիաներ
- Կարծիքներ՝ հրապարակվում են ադմինի հաստատումից հետո

**Ադմին (`/admin`)** — իրական մուտք Supabase Auth-ով (էլ. փոստ + գաղտնաբառ)
- Գրանցումներ․ ֆիլտրեր, որոնում, կարգավիճակ, ձեռքով գրանցում
- Վիճակագրություն․ ամսվա այցեր, սպասվող եկամուտ, պահանջված ծառայություններ
- Ծառայություններ և գներ, գրաֆիկ, ընդմիջում, ազատ օրեր
- Հայտարարություններ, կարծիքների հաստատում և պատասխան
- Կայքի տվյալներ (անուն, հեռախոս, հասցե), գաղտնաբառի փոփոխություն

Հիվանդների անձնական տվյալները (անուն, հեռախոս) տեսանելի են միայն ադմինին (RLS)։

## Տեղադրում

### 1. Supabase
1. https://supabase.com → **New project** (Region՝ Frankfurt / EU Central)։
2. **SQL Editor** → տեղադրել `supabase/schema.sql` ֆայլի ամբողջ պարունակությունը → **Run**։
3. **Authentication → Sign In / Providers → Email**․ անջատել **Allow new users to sign up** (որ ոչ ոք ինքնուրույն չգրանցվի)։
4. **Authentication → Users → Add user → Create new user**․ բժշկի էլ. փոստ և գաղտնաբառ (**Auto Confirm User**)։
5. **SQL Editor**-ում գործարկել (փոխելով էլ. փոստը).
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'doctor@example.com';
   ```
6. **Project Settings → API**․ պատճենել `Project URL` և `anon public` բանալին։

### 2. Լոկալ աշխատանք
```bash
cp .env.example .env.local   # լրացնել Supabase-ի տվյալները
npm install
npm run dev                  # http://localhost:3000, ադմին՝ /admin
```

### 3. Vercel
1. Vercel → **Add New → Project** → ընտրել GitHub ռեպոն։
2. **Environment Variables**՝ `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, (ըստ ցանկության) `NEXT_PUBLIC_SITE_URL`։
3. **Deploy**։
4. Դոմեն․ Vercel → Project → **Settings → Domains** → ավելացնել դոմենը և DNS-ում դնել Vercel-ի տված գրառումները։
5. Supabase → **Authentication → URL Configuration**․ `Site URL`-ում դնել կայքի հասցեն։

## Կառուցվածք
```
supabase/schema.sql          աղյուսակներ, RLS, create_booking / busy_slots / cancel_booking
src/proxy.ts                 /admin-ի պաշտպանություն և սեսիայի թարմացում
src/app/page.tsx             գլխավոր էջ
src/app/admin/               մուտք և վահանակ
src/components/              հերթագրում, կարծիքներ, ադմին բաժիններ
src/lib/                     Supabase կլիենտներ, տիպեր, ժամերի հաշվարկ
```

## Հաջորդ քայլեր
- WhatsApp հաստատում և հիշեցում այցից 1 օր առաջ (GREEN-API)
- Telegram ծանուցում բժշկին նոր հայտի մասին
- Լուսանկարների պատկերասրահ (առաջ/հետո), Google Maps քարտեզ
