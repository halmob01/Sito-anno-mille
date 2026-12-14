-- Disposable PostgreSQL fixture only. Never run this script on a real Supabase project.
\set ON_ERROR_STOP on
do $$ begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; end $$;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated;
grant usage on schema public to anon,authenticated;
create table public.classroom_teachers(user_id uuid primary key references auth.users(id));
grant select on public.classroom_teachers to authenticated;
create table public.classroom_sessions(id uuid primary key default gen_random_uuid(),teacher_id uuid not null default auth.uid() references public.classroom_teachers(user_id),game_key text not null,label text not null,
 join_code_hash bytea not null unique,max_score integer not null,created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '8 hours',closed_at timestamptz);
alter table public.classroom_sessions enable row level security;
grant select,insert on public.classroom_sessions to authenticated;
create policy s_read on public.classroom_sessions for select to authenticated using (teacher_id=(select auth.uid()));
create policy s_ins on public.classroom_sessions for insert to authenticated with check (teacher_id=(select auth.uid()));
insert into auth.users values ('00000000-0000-4000-8000-00000000000a'),('00000000-0000-4000-8000-00000000000b'),('00000000-0000-4000-8000-00000000000c');
insert into public.classroom_teachers values ('00000000-0000-4000-8000-00000000000a'),('00000000-0000-4000-8000-00000000000b');
\ir ../supabase/anno-mille-classes.sql
\ir ../supabase/anno-mille-roster.sql
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000a',false);
do $$ declare c uuid; s uuid; t uuid; n int; begin
 insert into public.classroom_classes(name) values('2B') returning id into c;
 insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values('anno-mille','2B',sha256(convert_to('0123456789ABCDEF','UTF8')),100) returning id into s;
 -- il codice si salva solo se corrisponde all'hash della sessione
 insert into public.classroom_session_codes(session_id,code) values(s,'0123456789ABCDEF');
 begin insert into public.classroom_session_codes(session_id,code) values(s,'FFFFFFFFFFFFFFFF'); raise exception 'wrong code stored'; exception when unique_violation or insufficient_privilege then null; end;
 insert into public.classroom_class_students(class_id,alias) values(c,'Lupo'),(c,'Volpe 7');
 select ticket into t from public.classroom_class_students where alias='Lupo'; if t is null then raise exception 'no ticket'; end if;
 begin insert into public.classroom_class_students(class_id,alias) values(c,' lupo '); raise exception 'duplicate alias accepted'; exception when unique_violation then null; end;
 begin insert into public.classroom_class_students(class_id,alias) values(c,''); raise exception 'blank alias accepted'; exception when check_violation then null; end;
 begin insert into public.classroom_class_students(class_id,alias) values(c,repeat('x',25)); raise exception 'long alias accepted'; exception when check_violation then null; end;
 begin insert into public.classroom_class_students(class_id,alias,ticket) values(c,'Forzato',gen_random_uuid()); raise exception 'forged ticket accepted'; exception when insufficient_privilege then null; end;
 begin update public.classroom_class_students set ticket=gen_random_uuid(); raise exception 'ticket update accepted'; exception when insufficient_privilege then null; end;
 for n in 1..58 loop insert into public.classroom_class_students(class_id,alias) values(c,'S'||n); end loop;
 begin insert into public.classroom_class_students(class_id,alias) values(c,'S61'); raise exception 'class over 60'; exception when check_violation then null; end;
 delete from public.classroom_class_students where alias='S1';
 select count(*) into n from public.classroom_class_students; if n<>59 then raise exception 'count %',n; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000b',false);
do $$ declare n int; c uuid; begin
 select count(*) into n from public.classroom_class_students; if n<>0 then raise exception 'B sees A students'; end if;
 select count(*) into n from public.classroom_session_codes; if n<>0 then raise exception 'B sees A codes'; end if;
 delete from public.classroom_class_students; get diagnostics n=row_count; if n<>0 then raise exception 'B deleted A students'; end if;
 insert into public.classroom_classes(name) values('Bclass') returning id into c;
 begin insert into public.classroom_class_students(class_id,alias) select id,'Intruso' from public.classroom_classes where false; exception when others then null; end;
end $$;
reset role;
do $$ declare c uuid; begin
 select id into c from public.classroom_classes where name='2B';
 set role authenticated; perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000b',false);
 begin insert into public.classroom_class_students(class_id,alias) values(c,'Intruso'); raise exception 'B added student to A class'; exception when insufficient_privilege then null; end;
 reset role;
end $$;
set role anon;
do $$ begin
 begin perform count(*) from public.classroom_class_students; raise exception 'anon reads students'; exception when insufficient_privilege then null; end;
 begin perform count(*) from public.classroom_session_codes; raise exception 'anon reads codes'; exception when insufficient_privilege then null; end;
end $$;
reset role;
delete from public.classroom_classes where name='2B';
do $$ begin if exists(select 1 from public.classroom_class_students where alias='Lupo') then raise exception 'students not cascaded'; end if; end $$;
select 'ROSTER-OK' as result;
