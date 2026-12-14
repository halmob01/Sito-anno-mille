-- Elenco delle classi del docente e collegamento delle sessioni alle classi (Anno Mille).
-- Solo il docente proprietario legge e scrive le proprie righe (RLS, stesso schema di classroom_sessions); anon non accede.
-- Il collegamento sessione-classe è in una tabella a parte: nessuna modifica alle tabelle del quiz.
create table public.classroom_classes(
 id uuid primary key default gen_random_uuid(),
 teacher_id uuid not null default auth.uid() references public.classroom_teachers(user_id) on delete cascade,
 name text not null check(char_length(btrim(name)) between 1 and 60),
 archived_at timestamptz,
 created_at timestamptz not null default now(),
 unique(teacher_id,name)
);
create table public.classroom_class_sessions(
 session_id uuid primary key references public.classroom_sessions(id) on delete cascade,
 class_id uuid not null references public.classroom_classes(id) on delete cascade
);
create index classroom_class_sessions_class_idx on public.classroom_class_sessions(class_id);
alter table public.classroom_classes enable row level security;
alter table public.classroom_class_sessions enable row level security;
revoke all on public.classroom_classes,public.classroom_class_sessions from public,anon,authenticated;
grant select on public.classroom_classes,public.classroom_class_sessions to authenticated;
grant insert(name) on public.classroom_classes to authenticated;
grant update(name,archived_at) on public.classroom_classes to authenticated;
grant insert(session_id,class_id) on public.classroom_class_sessions to authenticated;
create policy classes_read_own on public.classroom_classes for select to authenticated using (teacher_id=(select auth.uid()));
create policy classes_create_own on public.classroom_classes for insert to authenticated
 with check (teacher_id=(select auth.uid()) and exists(select 1 from public.classroom_teachers t where t.user_id=(select auth.uid())));
create policy classes_update_own on public.classroom_classes for update to authenticated
 using (teacher_id=(select auth.uid())) with check (teacher_id=(select auth.uid()));
create policy class_sessions_read_own on public.classroom_class_sessions for select to authenticated
 using (exists(select 1 from public.classroom_classes c where c.id=class_id and c.teacher_id=(select auth.uid())));
create policy class_sessions_link_own on public.classroom_class_sessions for insert to authenticated
 with check (exists(select 1 from public.classroom_classes c where c.id=class_id and c.teacher_id=(select auth.uid()))
  and exists(select 1 from public.classroom_sessions s where s.id=session_id and s.teacher_id=(select auth.uid())));
