-- Anno Mille: sessioni di classe senza scadenza (come guerra-no-expiry.sql in Guerra totale).
-- Applicato alla produzione il 15 dicembre 2026 con l'autorizzazione del docente (migrazione anno_mille_no_expiry): le 4 sessioni Anno Mille esistenti risultano attive fino al 2100.
-- Da applicare dopo anno-mille-roster.sql. Il link personale di ogni studente contiene il codice della sessione: se la
-- sessione scade, i link non funzionano più e il salvataggio in classe si perde. Con la sessione permanente ogni classe
-- ha un QR unico e un link fisso per studente, validi anche da casa. Si chiude sempre a mano dall'area docente.
-- Solo il gioco 'anno-mille': le sessioni del quiz (feudo-ii) mantengono il limite di 7 giorni. Idempotente; non tocca
-- risultati, studenti né salvataggi. Le sessioni Anno Mille già scadute (non chiuse a mano) tornano attive.
alter table public.classroom_sessions drop constraint if exists classroom_sessions_check;
alter table public.classroom_sessions add constraint classroom_sessions_check
 check (expires_at>created_at and (expires_at<=created_at+interval '7 days' or game_key='anno-mille'));
create or replace function classroom_private.anno_mille_no_expiry() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.game_key='anno-mille' then new.expires_at:='2100-01-01 00:00:00+00'::timestamptz; end if;
 return new;
end $$;
revoke all on function classroom_private.anno_mille_no_expiry() from public,anon,authenticated;
drop trigger if exists classroom_sessions_anno_mille_no_expiry on public.classroom_sessions;
create trigger classroom_sessions_anno_mille_no_expiry before insert or update of expires_at on public.classroom_sessions
 for each row execute function classroom_private.anno_mille_no_expiry();
update public.classroom_sessions set expires_at=expires_at
 where game_key='anno-mille' and expires_at<'2100-01-01 00:00:00+00'::timestamptz;
