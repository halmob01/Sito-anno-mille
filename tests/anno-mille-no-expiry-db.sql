-- Disposable PostgreSQL fixture only. Never run this script on a real Supabase project.
\set ON_ERROR_STOP on
do $$ begin if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if; if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if; end $$;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to anon,authenticated;
grant usage on schema public to anon,authenticated;
create schema classroom_private;
revoke all on schema classroom_private from public,anon,authenticated;
grant usage on schema classroom_private to anon;
create table public.classroom_teachers(user_id uuid primary key references auth.users(id));
create table public.classroom_sessions(id uuid primary key default gen_random_uuid(),teacher_id uuid not null default auth.uid() references public.classroom_teachers(user_id),game_key text not null,label text not null,
 join_code_hash bytea not null unique,max_score integer not null,created_at timestamptz not null default now(),expires_at timestamptz not null default now()+interval '8 hours',closed_at timestamptz,
 check(expires_at>created_at and expires_at<=created_at+interval '7 days'));
alter table public.classroom_sessions enable row level security;
grant select,insert on public.classroom_sessions to authenticated;
grant update(closed_at,expires_at) on public.classroom_sessions to authenticated;
create policy s_read on public.classroom_sessions for select to authenticated using (teacher_id=(select auth.uid()));
create policy s_ins on public.classroom_sessions for insert to authenticated with check (teacher_id=(select auth.uid()));
create policy s_upd on public.classroom_sessions for update to authenticated using (teacher_id=(select auth.uid()));
insert into auth.users values ('00000000-0000-4000-8000-00000000000a');
insert into public.classroom_teachers values ('00000000-0000-4000-8000-00000000000a');
-- sessioni precedenti: una Anno Mille scaduta, una chiusa a mano, una del quiz scaduta
insert into public.classroom_sessions(teacher_id,game_key,label,join_code_hash,max_score,created_at,expires_at,closed_at) values
 ('00000000-0000-4000-8000-00000000000a','anno-mille','vecchia',sha256('A'::bytea),100,now()-interval '3 days',now()-interval '2 days',null),
 ('00000000-0000-4000-8000-00000000000a','anno-mille','chiusa',sha256('B'::bytea),100,now()-interval '3 days',now()-interval '2 days',now()-interval '2 days'),
 ('00000000-0000-4000-8000-00000000000a','feudo-ii','quiz',sha256('C'::bytea),8,now()-interval '3 days',now()-interval '2 days',null);
\ir ../supabase/anno-mille-no-expiry.sql
\ir ../supabase/anno-mille-no-expiry.sql
do $$ begin
 if (select expires_at from public.classroom_sessions where label='vecchia')<>'2100-01-01 00:00:00+00' then raise exception 'expired session not revived'; end if;
 if (select closed_at from public.classroom_sessions where label='chiusa') is null then raise exception 'closed session reopened'; end if;
 if (select expires_at from public.classroom_sessions where label='quiz')>now() then raise exception 'quiz session touched'; end if;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-00000000000a',false);
do $$ declare e timestamptz; begin
 insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values('anno-mille','2B',sha256('D'::bytea),100) returning expires_at into e;
 if e<>'2100-01-01 00:00:00+00' then raise exception 'new anno-mille session expires'; end if;
 insert into public.classroom_sessions(game_key,label,join_code_hash,max_score,expires_at) values('anno-mille','2C',sha256('E'::bytea),100,now()+interval '8 hours') returning expires_at into e;
 if e<>'2100-01-01 00:00:00+00' then raise exception 'explicit expiry not overridden'; end if;
 insert into public.classroom_sessions(game_key,label,join_code_hash,max_score) values('feudo-ii','quiz 2',sha256('F'::bytea),8) returning expires_at into e;
 if e>now()+interval '9 hours' then raise exception 'quiz default changed'; end if;
 begin insert into public.classroom_sessions(game_key,label,join_code_hash,max_score,expires_at) values('feudo-ii','quiz 3',sha256('G'::bytea),8,now()+interval '30 days'); raise exception 'quiz limit lost'; exception when check_violation then null; end;
 update public.classroom_sessions set closed_at=now() where label='2B';
 if (select closed_at from public.classroom_sessions where label='2B') is null then raise exception 'cannot close'; end if;
end $$;
reset role;
select 'anno-mille no-expiry ok';
