-- ================================================
-- MEDICATION REMINDER SYSTEM - DATABASE SCHEMA
-- Platform: Supabase
-- Date: November 18, 2025
-- ================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ================================================
-- DROP EXISTING TABLES (untuk development)
-- ================================================
drop table if exists reminder_logs cascade;
drop table if exists reminders cascade;
drop table if exists medication_schedules cascade;
drop table if exists medications cascade;
drop table if exists user_profiles cascade;

-- ================================================
-- TABLE: user_profiles
-- Menyimpan informasi tambahan user
-- ================================================
create table user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone_number text,
  timezone text default 'Asia/Jakarta',
  notification_enabled boolean default true,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ================================================
-- TABLE: medications
-- Menyimpan data obat yang dimiliki user
-- ================================================
create table medications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text,
  dosage text, -- contoh: "500mg", "2 tablet", "1 sendok makan"
  dosage_unit text, -- 'tablet', 'kapsul', 'ml', 'sendok'
  stock_quantity integer default 0,
  stock_alert_threshold integer default 5, -- notifikasi ketika stok tinggal sekian
  instructions text, -- instruksi khusus (diminum sebelum/sesudah makan, dll)
  side_effects text, -- efek samping yang perlu diperhatikan
  color text, -- untuk UI, warna identifikasi obat
  icon text, -- icon identifier
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ================================================
-- TABLE: medication_schedules
-- Menyimpan jadwal minum obat
-- ================================================
create table medication_schedules (
  id uuid primary key default uuid_generate_v4(),
  medication_id uuid references medications(id) on delete cascade not null,
  
  -- Tipe frekuensi
  frequency_type text not null check (frequency_type in ('daily', 'weekly', 'specific_days', 'interval', 'as_needed')),
  
  -- Untuk daily schedule
  times_per_day integer default 1,
  specific_times time[], -- array waktu: ['08:00', '14:00', '20:00']
  
  -- Untuk weekly schedule
  days_of_week integer[], -- [0,1,2,3,4,5,6] dimana 0=Minggu, 1=Senin, dst
  
  -- Untuk interval schedule
  interval_hours integer, -- setiap berapa jam sekali
  
  -- Tanggal aktif
  start_date date not null default current_date,
  end_date date, -- null = tidak ada akhir
  
  -- Status
  is_active boolean default true,
  
  -- Reminder settings
  reminder_minutes_before integer default 0, -- reminder tambahan sebelum waktu minum
  
  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ================================================
-- TABLE: reminders
-- Menyimpan instance reminder individual
-- ================================================
create table reminders (
  id uuid primary key default uuid_generate_v4(),
  schedule_id uuid references medication_schedules(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  medication_id uuid references medications(id) on delete cascade not null,
  
  -- Waktu reminder
  reminder_time timestamp with time zone not null,
  scheduled_date date not null, -- tanggal dijadwalkan untuk grouping
  
  -- Status
  status text default 'pending' check (status in ('pending', 'sent', 'taken', 'skipped', 'missed')),
  
  -- Tracking
  taken_at timestamp with time zone,
  taken_quantity integer, -- berapa yang diminum
  notes text, -- catatan user (contoh: "lupa", "efek samping", dll)
  
  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ================================================
-- TABLE: reminder_logs
-- Menyimpan log aktivitas reminder untuk analytics
-- ================================================
create table reminder_logs (
  id uuid primary key default uuid_generate_v4(),
  reminder_id uuid references reminders(id) on delete cascade not null,
  action text not null check (action in ('created', 'sent', 'opened', 'taken', 'skipped', 'missed', 'snoozed')),
  timestamp timestamp with time zone default now(),
  device_info jsonb, -- informasi device untuk analytics
  metadata jsonb -- data tambahan
);

-- ================================================
-- INDEXES untuk Performance
-- ================================================
create index idx_medications_user_id on medications(user_id);
create index idx_medication_schedules_medication_id on medication_schedules(medication_id);
create index idx_medication_schedules_active on medication_schedules(is_active) where is_active = true;
create index idx_reminders_user_time on reminders(user_id, reminder_time);
create index idx_reminders_status on reminders(status);
create index idx_reminders_scheduled_date on reminders(scheduled_date);
create index idx_reminders_schedule_id on reminders(schedule_id);
create index idx_reminder_logs_reminder_id on reminder_logs(reminder_id);
create index idx_reminder_logs_timestamp on reminder_logs(timestamp);

-- ================================================
-- FUNCTIONS
-- ================================================

-- Function: Update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Triggers untuk auto-update updated_at
create trigger update_user_profiles_updated_at before update on user_profiles
  for each row execute function update_updated_at_column();

create trigger update_medications_updated_at before update on medications
  for each row execute function update_updated_at_column();

create trigger update_medication_schedules_updated_at before update on medication_schedules
  for each row execute function update_updated_at_column();

create trigger update_reminders_updated_at before update on reminders
  for each row execute function update_updated_at_column();

-- Function: Generate reminders untuk hari ini
create or replace function generate_daily_reminders(target_date date default current_date)
returns integer as $$
declare
  reminder_count integer := 0;
  schedule_record record;
  time_slot time;
  reminder_datetime timestamp with time zone;
begin
  -- Loop through active schedules
  for schedule_record in
    select 
      ms.*,
      m.user_id,
      m.id as medication_id
    from medication_schedules ms
    join medications m on m.id = ms.medication_id
    where ms.is_active = true
      and target_date >= ms.start_date
      and (ms.end_date is null or target_date <= ms.end_date)
  loop
    -- Check frequency type and generate accordingly
    if schedule_record.frequency_type = 'daily' then
      -- Generate for each time slot
      foreach time_slot in array schedule_record.specific_times
      loop
        reminder_datetime := target_date + time_slot;
        
        -- Insert if not exists
        insert into reminders (
          schedule_id,
          user_id,
          medication_id,
          reminder_time,
          scheduled_date,
          status
        )
        select
          schedule_record.id,
          schedule_record.user_id,
          schedule_record.medication_id,
          reminder_datetime,
          target_date,
          'pending'
        where not exists (
          select 1 from reminders
          where schedule_id = schedule_record.id
            and scheduled_date = target_date
            and reminder_time = reminder_datetime
        );
        
        reminder_count := reminder_count + 1;
      end loop;
      
    elsif schedule_record.frequency_type = 'weekly' then
      -- Check if today is in days_of_week
      if extract(dow from target_date)::integer = any(schedule_record.days_of_week) then
        foreach time_slot in array schedule_record.specific_times
        loop
          reminder_datetime := target_date + time_slot;
          
          insert into reminders (
            schedule_id,
            user_id,
            medication_id,
            reminder_time,
            scheduled_date,
            status
          )
          select
            schedule_record.id,
            schedule_record.user_id,
            schedule_record.medication_id,
            reminder_datetime,
            target_date,
            'pending'
          where not exists (
            select 1 from reminders
            where schedule_id = schedule_record.id
              and scheduled_date = target_date
              and reminder_time = reminder_datetime
          );
          
          reminder_count := reminder_count + 1;
        end loop;
      end if;
    end if;
  end loop;
  
  return reminder_count;
end;
$$ language plpgsql;

-- Function: Mark missed reminders
create or replace function mark_missed_reminders()
returns integer as $$
declare
  updated_count integer;
begin
  update reminders
  set 
    status = 'missed',
    updated_at = now()
  where status = 'pending'
    and reminder_time < now() - interval '1 hour'
  ;
  
  get diagnostics updated_count = row_count;
  return updated_count;
end;
$$ language plpgsql;

-- Function: Get user statistics
create or replace function get_user_medication_stats(target_user_id uuid)
returns jsonb as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'total_medications', count(distinct m.id),
    'active_schedules', count(distinct ms.id),
    'today_reminders', count(distinct r.id) filter (where r.scheduled_date = current_date),
    'taken_today', count(distinct r.id) filter (where r.scheduled_date = current_date and r.status = 'taken'),
    'missed_today', count(distinct r.id) filter (where r.scheduled_date = current_date and r.status = 'missed'),
    'adherence_rate_7days', 
      case 
        when count(r.id) filter (where r.scheduled_date >= current_date - 7 and r.status in ('taken', 'missed')) > 0
        then round(
          count(r.id) filter (where r.scheduled_date >= current_date - 7 and r.status = 'taken')::numeric / 
          count(r.id) filter (where r.scheduled_date >= current_date - 7 and r.status in ('taken', 'missed'))::numeric * 100,
          2
        )
        else 0
      end
  ) into result
  from medications m
  left join medication_schedules ms on ms.medication_id = m.id and ms.is_active = true
  left join reminders r on r.medication_id = m.id
  where m.user_id = target_user_id;
  
  return result;
end;
$$ language plpgsql;

-- ================================================
-- ROW LEVEL SECURITY (RLS)
-- ================================================

-- Enable RLS
alter table user_profiles enable row level security;
alter table medications enable row level security;
alter table medication_schedules enable row level security;
alter table reminders enable row level security;
alter table reminder_logs enable row level security;

-- Policies for user_profiles
create policy "Users can view own profile" on user_profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on user_profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on user_profiles
  for insert with check (auth.uid() = id);

-- Policies for medications
create policy "Users can view own medications" on medications
  for select using (auth.uid() = user_id);

create policy "Users can insert own medications" on medications
  for insert with check (auth.uid() = user_id);

create policy "Users can update own medications" on medications
  for update using (auth.uid() = user_id);

create policy "Users can delete own medications" on medications
  for delete using (auth.uid() = user_id);

-- Policies for medication_schedules
create policy "Users can view own schedules" on medication_schedules
  for select using (
    auth.uid() = (select user_id from medications where id = medication_id)
  );

create policy "Users can insert own schedules" on medication_schedules
  for insert with check (
    auth.uid() = (select user_id from medications where id = medication_id)
  );

create policy "Users can update own schedules" on medication_schedules
  for update using (
    auth.uid() = (select user_id from medications where id = medication_id)
  );

create policy "Users can delete own schedules" on medication_schedules
  for delete using (
    auth.uid() = (select user_id from medications where id = medication_id)
  );

-- Policies for reminders
create policy "Users can view own reminders" on reminders
  for select using (auth.uid() = user_id);

create policy "Users can update own reminders" on reminders
  for update using (auth.uid() = user_id);

-- Policies for reminder_logs
create policy "Users can view own reminder logs" on reminder_logs
  for select using (
    auth.uid() = (select user_id from reminders where id = reminder_id)
  );

create policy "Users can insert own reminder logs" on reminder_logs
  for insert with check (
    auth.uid() = (select user_id from reminders where id = reminder_id)
  );

-- ================================================
-- SAMPLE DATA (optional - untuk testing)
-- ================================================

-- Uncomment untuk insert sample data
/*
-- Insert sample user profile (ganti dengan UUID user yang ada)
insert into user_profiles (id, full_name, phone_number)
values (
  'YOUR-USER-UUID-HERE'::uuid,
  'John Doe',
  '+6281234567890'
);

-- Insert sample medications
insert into medications (user_id, name, dosage, dosage_unit, stock_quantity, instructions, color)
values 
  ('YOUR-USER-UUID-HERE'::uuid, 'Paracetamol', '500mg', 'tablet', 30, 'Diminum sesudah makan', '#FF6B6B'),
  ('YOUR-USER-UUID-HERE'::uuid, 'Vitamin C', '1000mg', 'tablet', 60, 'Diminum pagi hari', '#4ECDC4'),
  ('YOUR-USER-UUID-HERE'::uuid, 'Obat Darah Tinggi', '50mg', 'tablet', 30, 'Diminum sebelum tidur', '#95E1D3');
*/

-- ================================================
-- VIEWS untuk kemudahan query
-- ================================================

create or replace view v_upcoming_reminders as
select 
  r.id,
  r.reminder_time,
  r.status,
  r.taken_at,
  r.notes,
  m.name as medication_name,
  m.dosage,
  m.dosage_unit,
  m.instructions,
  m.color,
  u.full_name as user_name
from reminders r
join medications m on m.id = r.medication_id
left join user_profiles u on u.id = r.user_id
where r.status = 'pending'
  and r.reminder_time >= now()
  and r.reminder_time <= now() + interval '24 hours'
order by r.reminder_time;

create or replace view v_medication_adherence as
select 
  m.user_id,
  m.id as medication_id,
  m.name as medication_name,
  count(r.id) filter (where r.status = 'taken') as times_taken,
  count(r.id) filter (where r.status = 'missed') as times_missed,
  count(r.id) filter (where r.status = 'skipped') as times_skipped,
  count(r.id) filter (where r.status in ('taken', 'missed')) as total_scheduled,
  case 
    when count(r.id) filter (where r.status in ('taken', 'missed')) > 0
    then round(
      count(r.id) filter (where r.status = 'taken')::numeric / 
      count(r.id) filter (where r.status in ('taken', 'missed'))::numeric * 100,
      2
    )
    else 0
  end as adherence_percentage
from medications m
left join reminders r on r.medication_id = m.id
  and r.scheduled_date >= current_date - interval '30 days'
group by m.user_id, m.id, m.name;

-- ================================================
-- CRON JOBS (via pg_cron extension)
-- Note: pg_cron perlu diaktifkan di Supabase dashboard
-- ================================================

-- Generate reminders setiap hari jam 00:00
-- select cron.schedule(
--   'generate-daily-reminders',
--   '0 0 * * *',
--   $$select generate_daily_reminders()$$
-- );

-- Mark missed reminders setiap jam
-- select cron.schedule(
--   'mark-missed-reminders',
--   '0 * * * *',
--   $$select mark_missed_reminders()$$
-- );

-- ================================================
-- SETUP COMPLETE
-- ================================================
-- Untuk menggunakan:
-- 1. Copy seluruh file ini
-- 2. Buka Supabase Dashboard > SQL Editor
-- 3. Paste dan Execute
-- 4. Setup Edge Functions untuk notifications (opsional)
-- ================================================
