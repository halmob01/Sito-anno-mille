-- Studenti creati dal docente (come in Guerra totale): ogni studente ha una chiave personale che finisce nel suo QR.
-- Da applicare dopo anno-mille-classes.sql. Tutto riservato al docente proprietario (RLS); anon non accede.
-- 1) Il codice della sessione resta leggibile dal docente proprietario (serve per ristampare QR e schede in qualsiasi momento);
--    si può inserire solo se corrisponde all'hash già presente nella sessione.
-- 2) Elenco degli studenti di una classe: pseudonimo o codice (niente nomi e cognomi) e chiave personale generata dal server.
create table public.classroom_session_codes(
 session_id uuid primary key references public.classroom_sessions(id) on delete cascade,
 code text not null check(code ~ '^[A-F0-9]{16}$')
);
create table public.classroom_class_students(
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.classroom_classes(id) on delete cascade,
 alias text not null check(char_length(btrim(alias)) between 1 and 24 and alias !~ '[[:cntrl:]]'),
 ticket uuid not null default gen_random_uuid(),
 created_at timestamptz not null default now()
);
create unique index classroom_class_students_alias_idx on public.classroom_class_students(class_id,lower(btrim(alias)));
create function public.classroom_class_students_limit() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if (select count(*) from public.classroom_class_students where class_id=new.class_id)>=60 then raise exception 'class-full' using errcode='23514'; end if;
 return new;
end $$;
create trigger classroom_class_students_limit before insert on public.classroom_class_students for each row execute function public.classroom_class_students_limit();
alter table public.classroom_session_codes enable row level security;
alter table public.classroom_class_students enable row level security;
revoke all on public.classroom_session_codes,public.classroom_class_students from public,anon,authenticated;
revoke all on function public.classroom_class_students_limit() from public,anon,authenticated;
grant select on public.classroom_session_codes,public.classroom_class_students to authenticated;
grant insert(session_id,code) on public.classroom_session_codes to authenticated;
grant insert(class_id,alias) on public.classroom_class_students to authenticated;
grant delete on public.classroom_class_students to authenticated;
create policy session_codes_read_own on public.classroom_session_codes for select to authenticated
 using (exists(select 1 from public.classroom_sessions s where s.id=session_id and s.teacher_id=(select auth.uid())));
create policy session_codes_add_own on public.classroom_session_codes for insert to authenticated
 with check (exists(select 1 from public.classroom_sessions s where s.id=session_id and s.teacher_id=(select auth.uid())
  and s.join_code_hash=sha256(convert_to(upper(code),'UTF8'))));
create policy students_read_own on public.classroom_class_students for select to authenticated
 using (exists(select 1 from public.classroom_classes c where c.id=class_id and c.teacher_id=(select auth.uid())));
create policy students_add_own on public.classroom_class_students for insert to authenticated
 with check (exists(select 1 from public.classroom_classes c where c.id=class_id and c.teacher_id=(select auth.uid())));
create policy students_remove_own on public.classroom_class_students for delete to authenticated
 using (exists(select 1 from public.classroom_classes c where c.id=class_id and c.teacher_id=(select auth.uid())));
