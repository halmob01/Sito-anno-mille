-- Disposable PostgreSQL fixture only. Never run this script on a real Supabase project.
\set ON_ERROR_STOP on
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$
 select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid
$$;
grant usage on schema auth to anon,authenticated;
create schema classroom_private;
revoke all on schema classroom_private from public,anon,authenticated;
grant usage on schema classroom_private to anon,authenticated;
create table public.classroom_teachers(user_id uuid primary key references auth.users(id));
insert into auth.users values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002'),('00000000-0000-4000-8000-000000000003');
insert into public.classroom_teachers values ('00000000-0000-4000-8000-000000000001'),('00000000-0000-4000-8000-000000000002');
\ir ../supabase/campaign-classroom.sql
-- Teacher creates a long-lived session; later list returns the same code.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ declare r jsonb; sid text; begin
 r:=public.campaign_teacher('test-game',2,'create','{"label":"A","days":14,"code":"1111111111111111","seed":42}');
 if r->>'ok'<>'true' then raise exception 'create failed: %',r; end if;
 r:=public.campaign_teacher('test-game',2,'list','{}');
 if r->'sessions'->0->>'code'<>'1111111111111111' then raise exception 'QR not recoverable';end if;
end $$;
reset role;
select id as session_a from classroom_private.campaign_sessions where code='1111111111111111' \gset
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
select public.campaign_teacher('test-game',2,'create','{"label":"B","days":14,"code":"2222222222222222","seed":42}');
select set_config('test.session_a',:'session_a',false);
do $$ declare r jsonb; begin
 r:=public.campaign_teacher('test-game',2,'board',jsonb_build_object('id',current_setting('test.session_a')));
 if r->>'ok'<>'false' then raise exception 'cross-teacher access';end if;
 if jsonb_array_length(public.campaign_teacher('test-game',2,'list','{}')->'sessions')<>1 then raise exception 'teacher session leak';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $$ begin
 if public.campaign_teacher('test-game',2,'list','{}')->>'ok'<>'false' then raise exception 'nonteacher allowed';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
set role anon;
do $$ declare a jsonb;b jsonb;c jsonb;r jsonb; begin
 a:=public.campaign_student('test-game',2,'join','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","alias":"Alex"}');
 b:=public.campaign_student('test-game',2,'join','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","alias":"Alex"}');
 c:=public.campaign_student('test-game',2,'join','{"code":"1111111111111111","secret":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","alias":"Alex"}');
 if a->>'ok'<>'true' or a->>'player'<>b->>'player' or a->>'player'=c->>'player' then raise exception 'join idempotency/homonym';end if;
 r:=public.campaign_student('test-game',2,'update','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","revision":1,"cycle":1,"score":425,"status":"playing"}');
 if r->>'ok'<>'true' then raise exception 'update failed';end if;
 r:=public.campaign_student('test-game',2,'update','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","revision":1,"cycle":1,"score":425,"status":"playing"}');
 if r->>'ok'<>'true' then raise exception 'retry failed';end if;
 r:=public.campaign_student('test-game',2,'update','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","revision":1,"cycle":1,"score":9000,"status":"playing"}');
 if r->>'ok'<>'false' then raise exception 'conflicting revision accepted';end if;
 r:=public.campaign_student('test-game',2,'board','{"code":"2222222222222222","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}');
 if r->>'ok'<>'false' then raise exception 'cross-class board';end if;
 r:=public.campaign_student('test-game',2,'board','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}');
 if jsonb_array_length(r->'rows')<>2 or r->'rows'->0->>'score'<>'425' then raise exception 'board wrong';end if;
 if has_table_privilege('classroom_private.campaign_sessions','SELECT') or has_table_privilege('classroom_private.campaign_players','SELECT') then raise exception 'direct table access';end if;
end $$;
reset role;
update classroom_private.campaign_sessions set expires_at=now()-interval '1 minute' where code='1111111111111111';
set role anon;
do $$ begin
 if public.campaign_student('test-game',2,'board','{"code":"1111111111111111","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}')->>'ok'<>'false' then raise exception 'expired session accessible';end if;
end $$;
reset role;

-- Retention: only the owning teacher can remove a closed or expired session.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$ begin
 if public.campaign_teacher('test-game',2,'delete',jsonb_build_object('id',current_setting('test.session_a')))->>'ok'<>'false' then raise exception 'cross-teacher deletion'; end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ begin
 if public.campaign_teacher('test-game',2,'delete',jsonb_build_object('id',current_setting('test.session_a')))->>'ok'<>'true' then raise exception 'expired deletion failed'; end if;
end $$;
reset role;
do $$ begin
 if exists(select 1 from classroom_private.campaign_sessions where id::text=current_setting('test.session_a')) or exists(select 1 from classroom_private.campaign_players where session_id::text=current_setting('test.session_a')) then raise exception 'retention cascade failed'; end if;
end $$;
set role authenticated;
do $$ declare r jsonb; sid text; begin
 r:=public.campaign_teacher('feudo-campaign',8,'create','{"label":"V8","days":1,"code":"8888888888888888","seed":42}');
 if r->>'ok'<>'true' then raise exception 'v8 create failed';end if;
 sid:=r->>'id';
 if public.campaign_teacher('feudo-campaign',8,'delete',jsonb_build_object('id',sid))->>'ok'<>'false' then raise exception 'active deletion accepted';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
set role anon;
do $$ declare r jsonb; begin
 r:=public.campaign_student('feudo-campaign',8,'join','{"code":"8888888888888888","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","alias":"Test"}');
 if r->>'ok'<>'true' then raise exception 'v8 join failed';end if;
 if public.campaign_student('feudo-campaign',8,'update','{"code":"8888888888888888","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","revision":1,"cycle":301,"score":999,"status":"playing"}')->>'ok'<>'false' then raise exception 'cycle bound';end if;
 if public.campaign_student('feudo-campaign',8,'update','{"code":"8888888888888888","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","revision":1,"cycle":100,"score":1001,"status":"playing"}')->>'ok'<>'false' then raise exception 'score bound';end if;
 if public.campaign_student('feudo-campaign',8,'update','{"code":"8888888888888888","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","revision":1,"cycle":100,"score":1000,"status":"playing"}')->>'ok'<>'true' then raise exception 'valid progress rejected';end if;
end $$;
reset role;

select id as session_v8 from classroom_private.campaign_sessions where code='8888888888888888' \gset
select player_id as player_v8 from classroom_private.campaign_players where session_id=:'session_v8' \gset
select set_config('test.session_v8',:'session_v8',false),set_config('test.player_v8',:'player_v8',false);
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$ begin
 if public.campaign_teacher('feudo-campaign',8,'pause-enrollment',jsonb_build_object('id',current_setting('test.session_v8')))->>'ok'<>'false' then raise exception 'cross-teacher pause';end if;
 if public.campaign_teacher('feudo-campaign',8,'remove-player',jsonb_build_object('id',current_setting('test.session_v8'),'player',current_setting('test.player_v8')))->>'ok'<>'false' then raise exception 'cross-teacher removal';end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ begin
 if public.campaign_teacher('feudo-campaign',8,'pause-enrollment',jsonb_build_object('id',current_setting('test.session_v8')))->>'ok'<>'true' then raise exception 'pause failed';end if;
end $$;
reset role;
select set_config('request.jwt.claim.sub','',false);
set role anon;
do $$ begin
 if public.campaign_student('feudo-campaign',8,'join','{"code":"8888888888888888","secret":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","alias":"New"}')->>'error'<>'enrollment-paused' then raise exception 'new join accepted during pause';end if;
 if public.campaign_student('feudo-campaign',8,'join','{"code":"8888888888888888","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","alias":"Test"}')->>'ok'<>'true' then raise exception 'existing participant blocked';end if;
 if public.campaign_student('feudo-campaign',8,'board','{"code":"8888888888888888","secret":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"}')->>'ok'<>'true' then raise exception 'existing board blocked';end if;
end $$;
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ begin
 if public.campaign_teacher('feudo-campaign',8,'remove-player',jsonb_build_object('id',current_setting('test.session_v8'),'player',current_setting('test.player_v8')))->>'ok'<>'true' then raise exception 'removal failed';end if;
end $$;
reset role;
do $$ begin
 if exists(select 1 from classroom_private.campaign_players where player_id::text=current_setting('test.player_v8')) then raise exception 'participant not removed';end if;
end $$;
set role authenticated;
do $$ begin
 if public.campaign_teacher('feudo-campaign',8,'resume-enrollment',jsonb_build_object('id',current_setting('test.session_v8')))->>'ok'<>'true' then raise exception 'resume failed';end if;
end $$;
reset role;
