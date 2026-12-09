#!/usr/bin/env python3
"""Isolated local TLS promotion/rollback rehearsal. Never targets development data."""
import argparse, base64, datetime, io, json, os, re, secrets, subprocess, tarfile, tempfile, time
from pathlib import Path
from urllib.parse import unquote

ROOT=Path(__file__).resolve().parents[1]
WEB="https://web-bacurim.web-stage.test:9443"
API="https://api-bacurim.web-stage.test:9443"
PROJECT="bacurim-web-release"
VERSION="0.8.0-rc.1"
parser=argparse.ArgumentParser()
parser.add_argument("--api-image",default="bacurim-api:0.8.0-rc.1")
parser.add_argument("--previous",default="f69bfa6")
args=parser.parse_args()
os.umask(0o077)
state=Path(tempfile.mkdtemp(prefix="bacurim-web-stage-"))
log=(state/"commands.log").open("wb")
def run(command,*,input=None,cwd=ROOT,env=None):
    r=subprocess.run(command,cwd=cwd,env=env,input=input,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
    if r.returncode:
        log.write(r.stdout+r.stderr);log.flush()
        raise RuntimeError("Command failed; private diagnostics: "+str(state/"commands.log"))
    return r.stdout
existing=run(["docker","ps","-a","--filter","label=com.docker.compose.project="+PROJECT,"--format","{{.ID}}"])
if existing.strip():raise RuntimeError("Existing rehearsal project found; refusing to replace it.")
revision=run(["git","rev-parse","HEAD"]).decode().strip()
previous=run(["git","rev-parse",args.previous]).decode().strip()
api_image=run(["docker","image","inspect",args.api_image,"--format","{{.Id}}"]).decode().strip()
certs=state/"certs";certs.mkdir()
run(["openssl","req","-x509","-newkey","rsa:2048","-nodes","-days","2","-keyout",str(certs/"tls.key"),"-out",str(certs/"tls.crt"),"-subj","/CN=web-bacurim.web-stage.test","-addext","subjectAltName=DNS:web-bacurim.web-stage.test,DNS:api-bacurim.web-stage.test"])
password=secrets.token_urlsafe(32)
values={
"APP_ENV":"staging","APP_DEBUG":"false","APP_KEY":"base64:"+base64.b64encode(secrets.token_bytes(32)).decode(),"APP_URL":API,
"OPERATIONS_TOKEN":secrets.token_hex(32),"DB_CONNECTION":"pgsql","DB_HOST":"postgres","DB_PORT":"5432","DB_DATABASE":"bacurim_web_stage","DB_USERNAME":"bacurim","DB_PASSWORD":secrets.token_hex(24),"DB_URL":"",
"POSTGRES_DB":"bacurim_web_stage","POSTGRES_USER":"bacurim",
"REDIS_HOST":"redis","REDIS_PORT":"6379","CACHE_STORE":"redis","SESSION_DRIVER":"redis","SESSION_ENCRYPT":"true","SESSION_SECURE_COOKIE":"true","SESSION_DOMAIN":".web-stage.test","SESSION_COOKIE":"bacurim_web_release_session",
"CORS_ALLOWED_ORIGINS":WEB,"SANCTUM_STATEFUL_DOMAINS":"web-bacurim.web-stage.test:9443,api-bacurim.web-stage.test:9443","TRUSTED_PROXIES":"10.89.77.2","LOG_CHANNEL":"stderr","LOG_LEVEL":"error","WEB_STAGE_PASSWORD":password
}
values["POSTGRES_PASSWORD"]=values["DB_PASSWORD"]
runtime=state/"runtime.env";runtime.write_text("\n".join(k+"="+v for k,v in values.items())+"\n")
env={**os.environ,"API_IMAGE":api_image,"STAGE_ENV":str(runtime),"STAGE_CERTS":str(certs)}
def compose(*command,input=None):
    return run(["docker","compose","-p",PROJECT,"-f","deploy/compose.stage.yml",*command],env=env,input=input)
def build(context,tag,version,ref):
    print("Building "+version,flush=True)
    run(["docker","build","-f","deploy/Dockerfile","--build-arg","NEXT_PUBLIC_API_ORIGIN="+API,"--build-arg","RELEASE_VERSION="+version,"--build-arg","SOURCE_REVISION="+ref,"-t",tag,"."],cwd=context)
    return run(["docker","image","inspect",tag,"--format","{{.Id}}"]).decode().strip()
candidate=build(ROOT,"bacurim-web:"+VERSION,VERSION,revision)
old=state/"previous-source";old.mkdir()
archive=run(["git","archive",previous])
with tarfile.open(fileobj=io.BytesIO(archive)) as tar:tar.extractall(old,filter="data")
# Backport packaging/health only, preserving the previous compatible application code.
for name in ["deploy/Dockerfile","deploy/check-runtime.mjs","deploy/entrypoint.sh","src/app/health/route.ts",".dockerignore"]:
    target=old/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes((ROOT/name).read_bytes())
config=old/"next.config.ts";config.write_text(config.read_text().replace("  reactStrictMode: true,",'  reactStrictMode: true,\n  output: "standalone",'))
baseline=build(old,"bacurim-web:0.7.0-rehearsal","0.7.0-rehearsal",previous)
env["WEB_IMAGE"]=candidate
print("Starting isolated staging",flush=True)
compose("up","-d","--wait","--wait-timeout","180")
compose("exec","-T","api","php","deploy/check-runtime.php")
compose("exec","-T","api","php","artisan","migrate","--force","--no-ansi")
identity=json.loads(compose("exec","-T","api","php",input=(ROOT/"deploy/seed-stage.php").read_bytes()))
organization=identity["organization"]
jar=state/"cookies";jar.touch()
def request(path,method="GET",body=None,*,web=False,file=None,expect=200,extra=None):
    header_file=state/"request-headers"
    headers=["Accept: application/json","Origin: "+WEB]
    token=None
    for line in jar.read_text().splitlines():
        cells=line.split("\t")
        if len(cells)==7 and cells[5]=="XSRF-TOKEN":token=unquote(cells[6])
    if method!="GET" and token:headers.append("X-XSRF-TOKEN: "+token)
    if extra:headers.extend(extra)
    data=None
    if body is not None:
        headers.append("Content-Type: application/json");data=json.dumps(body).encode()
    header_file.write_text("\n".join(headers)+"\n")
    host="web-bacurim.web-stage.test" if web else "api-bacurim.web-stage.test"
    command=["curl","--noproxy","*","--silent","--show-error","--max-time","25","--cacert",str(certs/"tls.crt"),"--resolve",host+":9443:127.0.0.1","-b",str(jar),"-c",str(jar),"-D",str(state/"response-headers"),"-H","@"+str(header_file),"-X",method,(WEB if web else API)+path,"-w","\n%{http_code}"]
    if body is not None:command+=["--data-binary","@-"]
    if file:command+=["-F","file=@"+str(file)]
    raw=run(command,input=data)
    payload,status=raw.rsplit(b"\n",1)
    if int(status)!=expect:raise RuntimeError("Unexpected HTTP status "+status.decode()+" on "+path.split("?")[0])
    if not payload:return None
    try:return json.loads(payload)
    except json.JSONDecodeError:return payload.decode()
def financial(path,body):
    return request("/api/v1/organizations/"+organization+path,"POST",body,expect=201,extra=["Idempotency-Key: "+secrets.token_hex(16)[:8]+"-"+secrets.token_hex(2)+"-4"+secrets.token_hex(2)[1:]+"-8"+secrets.token_hex(2)[1:]+"-"+secrets.token_hex(6)])["data"]
request("/sanctum/csrf-cookie",expect=204)
request("/api/v1/auth/login","POST",{"email":"owner@web-stage.test","password":password})
if not any("TRUE" in line.split("\t")[3:4] for line in jar.read_text().splitlines() if "bacurim_web_release_session" in line):raise RuntimeError("Secure session cookie missing")
request("/api/v1/auth/me")
request("/api/v1/operations/ready",extra=["Authorization: Bearer "+values["OPERATIONS_TOKEN"]])
ref=request("/api/v1/organizations/"+organization+"/forecast")["data"]["reference_date"]
account=financial("/financial-accounts",{"name":"Synthetic stage account","type":"bank"})
category=financial("/financial-categories",{"name":"Synthetic stage income","nature":"income","parent_public_id":None})
financial("/financial-accounts/"+account["public_id"]+"/opening-balance",{"amount":"100.00","direction":"in","effective_date":ref,"reason":"Synthetic opening"})
event=financial("/economic-events",{"description":"Synthetic stage event","nature":"income","amount":"10.00","currency":"BRL","competence_date":ref,"category_public_id":category["public_id"],"commitment":{"due_date":ref}})
financial("/economic-events/"+event["public_id"]+"/installment-schedule",{"version":event["version"],"count":2,"first_due_date":ref})
file=state/"synthetic.csv";file.write_text("description,amount\nSynthetic imported event,12.00\n")
batch=request("/api/v1/organizations/"+organization+"/imports","POST",file=file,expect=201,extra=["Idempotency-Key: "+str(__import__("uuid").uuid4())])["data"]
mapping={"columns":{"description":"description","amount":"amount"},"defaults":{"nature":"income","competence_date":ref,"due_date":ref,"category_public_id":category["public_id"]},"date_format":"Y-m-d","amount_format":"decimal_dot"}
mapped=request("/api/v1/organizations/"+organization+"/imports/"+batch["public_id"]+"/mapping","POST",{"version":batch["version"],"mapping":mapping},extra=["Idempotency-Key: "+str(__import__("uuid").uuid4())])["data"]
confirmed=request("/api/v1/organizations/"+organization+"/imports/"+batch["public_id"]+"/confirmation","POST",{"version":mapped["version"]},extra=["Idempotency-Key: "+str(__import__("uuid").uuid4())])["data"]
if confirmed["counts"].get("confirmed")!=1:raise RuntimeError("Import confirmation did not persist")
def fingerprint():
    result={}
    for table in ["economic_events","financial_commitments","financial_realizations","financial_movements","financial_installment_schedules","financial_installment_items","data_import_batches","data_import_rows"]:
        sql="SELECT COUNT(*)::text||':'||md5(COALESCE(string_agg(row_to_json(t)::text,chr(10) ORDER BY row_to_json(t)::text),'')) FROM "+table+" t"
        result[table]=compose("exec","-T","postgres","psql","-U","bacurim","-d","bacurim_web_stage","-Atc",sql).decode().strip()
    return result
before=fingerprint()
def smoke(version):
    health=request("/health",web=True)
    if health!={"status":"ok","version":version}:raise RuntimeError("Unexpected web version")
    html=request("/login",web=True)
    assets=re.findall(r'<script[^>]+src="([^"]+)"',html)
    assets=[x for x in assets if x.startswith("/_next/static/")]
    if not assets:raise RuntimeError("No immutable assets in login document")
    for asset in assets[:3]:request(asset,web=True)
    for suffix in ["","/events","/recurrences","/imports","/reports/result","/forecast"]:
        request("/app/organizations/"+organization+"/financial"+suffix,web=True)
    request("/api/v1/auth/me")
    request("/api/v1/organizations/"+organization+"/reports/financial-result?from="+ref+"&through="+ref)
    request("/api/v1/organizations/"+organization+"/forecast")
    if fingerprint()!=before:raise RuntimeError("Facts changed during web promotion smoke")
    return {"version":version,"health":True,"assets":len(assets),"session":True,"financial_routes":True,"reports_and_forecast":True,"facts_unchanged":True}
print("Checking candidate",flush=True);candidate_smoke=smoke(VERSION)
env["WEB_IMAGE"]=baseline;compose("up","-d","--no-deps","--force-recreate","--wait","web")
print("Checking rollback",flush=True);rollback_smoke=smoke("0.7.0-rehearsal")
env["WEB_IMAGE"]=candidate;compose("up","-d","--no-deps","--force-recreate","--wait","web")
print("Checking re-promotion",flush=True);repromotion_smoke=smoke(VERSION)
artifact_check=compose("exec","-T","web","sh","-c","test ! -f .env && test ! -d .git && test ! -d tests && test ! -d deploy/seed-stage.php")
evidence={"executed_at":datetime.datetime.now(datetime.timezone.utc).isoformat(),"scope":"isolated local TLS staging, synthetic data","source_revision":revision,"previous_application_revision":previous,"previous_packaging_backport":True,"api_image":api_image,"candidate_image":candidate,"previous_image":baseline,"candidate":candidate_smoke,"rollback":rollback_smoke,"repromotion":repromotion_smoke,"artifact_excludes_secrets_and_tests":True,"fingerprint":before,"state_directory":str(state),"production_deployed":False}
(ROOT/"deploy/release-evidence.json").write_text(json.dumps(evidence,indent=2)+"\n")
compose("down","--volumes")
print("Rehearsal passed. Evidence: deploy/release-evidence.json",flush=True)
