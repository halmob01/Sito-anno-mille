"""Real concurrent transactions on the disposable CI database, never Supabase live."""
import json
import os
import subprocess
import time

CMD = ["psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1",
       "-h", "127.0.0.1", "-U", "postgres", "-d", "classroom_test"]
CODE = "8888888888888888"
A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"
B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"
APP = "feudo_ci_concurrency_holder"


def sql(query, check=True):
    return subprocess.run(CMD + ["-c", query], capture_output=True, text=True,
                          timeout=8, check=check)


def rpc(op, secret, data=None, check=True):
    payload = json.dumps({"code": CODE, "secret": secret, **(data or {})})
    result = sql("set role anon; set lock_timeout='800ms'; "
                 f"select public.campaign_student('feudo-campaign',8,'{op}','{payload}'::jsonb);",
                 check=check)
    if not check:
        return result
    return json.loads(result.stdout.strip())


def progress(revision):
    return {"revision": revision, "cycle": revision, "score": 400, "status": "playing"}


assert rpc("join", A, {"alias": "Concurrent A"})["ok"]
assert rpc("join", B, {"alias": "Concurrent B"})["ok"]
assert rpc("update", A, progress(1))["ok"]

# Hold a shared session lock and exclusive player A lock in another connection.
# B's update and board must succeed; A's update must wait on its own row.
holder = subprocess.Popen(
    CMD + ["-c", "begin; "
           f"select id from classroom_private.campaign_sessions where code='{CODE}' for share; "
           "select p.player_id from classroom_private.campaign_players p "
           "join classroom_private.campaign_sessions s on s.id=p.session_id "
           f"where s.code='{CODE}' and p.alias='Concurrent A' for update of p; "
           "select pg_sleep(30); rollback;"],
    env={**os.environ, "PGAPPNAME": APP},
    stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True,
)
try:
    deadline = time.monotonic() + 8
    while True:
        ready = sql(f"select count(*) from pg_stat_activity where application_name='{APP}' "
                    "and wait_event='PgSleep'").stdout.strip()
        if ready == "1":
            break
        if holder.poll() is not None or time.monotonic() >= deadline:
            raise AssertionError("Could not establish concurrent lock fixture")
        time.sleep(0.1)
    assert rpc("update", B, progress(1))["ok"], "Unrelated player blocked"
    assert len(rpc("board", B)["rows"]) == 2, "Board blocked by an unrelated update"
    blocked = rpc("update", A, progress(2), check=False)
    assert blocked.returncode != 0 and "lock timeout" in blocked.stderr, blocked.stderr
finally:
    sql(f"select pg_terminate_backend(pid) from pg_stat_activity where application_name='{APP}'")
    holder.communicate(timeout=8)

assert rpc("update", A, progress(2))["ok"]
assert rpc("update", A, progress(1))["error"] == "stale-progress"
assert rpc("update", A, progress(2))["ok"], "Idempotent retry rejected"
assert rpc("not-an-operation", A)["error"] == "invalid-operation"
print("Concurrent classroom RPC: independent progress, board, same-player serialization and retry OK")
