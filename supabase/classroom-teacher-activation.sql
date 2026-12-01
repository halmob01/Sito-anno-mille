create table classroom_private.teacher_activation (
 digest bytea primary key check(octet_length(digest)=32),
 expires_at timestamptz not null default now()+interval '24 hours',
 redeemed_at timestamptz
);
alter table classroom_private.teacher_activation enable row level security;
revoke all on classroom_private.teacher_activation from public,anon,authenticated;
grant usage on schema classroom_private to authenticated;

create function classroom_private.activate_teacher(p_code text)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null or p_code is null or p_code !~ '^[A-Fa-f0-9]{32}$' then return false; end if;
 if not exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and u.email is not null) then return false; end if;
 if exists(select 1 from public.classroom_teachers t where t.user_id=uid) then return true; end if;
 update classroom_private.teacher_activation set redeemed_at=now()
 where digest=pg_catalog.sha256(pg_catalog.convert_to(upper(p_code),'UTF8'))
 and redeemed_at is null and expires_at>now();
 if not found then return false; end if;
 insert into public.classroom_teachers(user_id) values(uid);
 return true;
end;
$$;
revoke all on function classroom_private.activate_teacher(text) from public,anon,authenticated;
grant execute on function classroom_private.activate_teacher(text) to authenticated;
create function public.classroom_activate_teacher(p_code text)
returns boolean language sql security invoker set search_path='' as $$
 select classroom_private.activate_teacher(p_code);
$$;
revoke all on function public.classroom_activate_teacher(text) from public,anon,authenticated;
grant execute on function public.classroom_activate_teacher(text) to authenticated;
