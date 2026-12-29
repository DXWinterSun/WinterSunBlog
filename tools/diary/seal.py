#!/usr/bin/env python3
"""Seal a diary JSON payload using only Winter's public key.
Usage: python3 seal.py vault.json private-input.json sealed-output.json
Never commit private-input.json. The output contains no dates/titles/photos in plaintext.
"""
import argparse, base64, hashlib, json, os
from datetime import datetime, timedelta, timezone
from pathlib import Path
import re
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def b64(b): return base64.b64encode(b).decode("ascii")
def un64(s): return base64.b64decode(s,validate=True)

SHANGHAI = timezone(timedelta(hours=8))
PERIODS = {"凌晨","清晨","早晨","早上","上午","中午","午间","午后","下午","傍晚","晚上","夜里","深夜"}


def prepare_time(entry, *, now=None):
    """Keep event time inside each encrypted entry. Unknown time stays unknown."""
    e = dict(entry)
    source = e.pop("occurred_at", None)
    if now is not None and any(k in e for k in ("time", "period")):
        raise ValueError("--now cannot override an existing time or period")
    if source is not None:
        if now is not None or not isinstance(source, str) or "T" not in source:
            raise ValueError("Use a timestamp with its source time zone")
        now = datetime.fromisoformat(source.replace("Z", "+00:00"))
        if now.tzinfo is None:
            raise ValueError("Missing time zone")
    if now is not None:
        local = now.astimezone(SHANGHAI)
        for k, value in (("date",local.date().isoformat()), ("time",local.strftime("%H:%M"))):
            if k in e and e[k] != value:
                raise ValueError("Time conflicts with diary " + k)
            e[k] = value
    if "time" in e and (not isinstance(e["time"],str) or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]",e["time"])):
        raise ValueError("Use Shanghai local HH:MM or omit time")
    if "period" in e and e["period"] not in PERIODS:
        raise ValueError("Unknown time of day")
    return e


def seal(vault,payload, *, now=None):
    required={"version","algorithm","kdf","iterations","salt","private_iv","private_ciphertext","public_key_spki","fingerprint"}
    if set(vault)!=required or vault["version"]!=1 or vault["algorithm"]!="RSA-OAEP-3072-SHA256+AES-256-GCM" or vault["kdf"]!="PBKDF2-SHA256" or vault["iterations"]!=600000:
        raise ValueError("Invalid vault format")
    pub=un64(vault["public_key_spki"])
    if b64(hashlib.sha256(pub).digest())!=vault["fingerprint"]:
        raise ValueError("Vault fingerprint mismatch")
    if len(un64(vault["salt"]))!=16 or len(un64(vault["private_iv"]))!=12 or len(un64(vault["private_ciphertext"]))<1000:
        raise ValueError("Invalid encrypted vault")
    key=serialization.load_der_public_key(pub)
    if not isinstance(key,rsa.RSAPublicKey) or key.key_size!=3072 or key.public_numbers().e!=65537:
        raise ValueError("Invalid public key")
    if not isinstance(payload,dict) or set(payload)!={"entries"} or not isinstance(payload["entries"],list) or not payload["entries"]:
        raise ValueError("Empty or invalid diary payload")
    if now is not None and len(payload["entries"]) != 1:
        raise ValueError("--now only applies to a single live entry")
    payload = {"entries":[prepare_time(e, now=now) for e in payload["entries"]]}
    for e in payload["entries"]:
        if not isinstance(e.get("date"),str) or not isinstance(e.get("title"),str) or not isinstance(e.get("paragraphs"),list):
            raise ValueError("Incomplete diary entry")
    raw=os.urandom(32);iv=os.urandom(12)
    ct=AESGCM(raw).encrypt(iv,json.dumps(payload,ensure_ascii=False,separators=(",",":")).encode("utf-8"),None)
    wrapped=key.encrypt(raw,padding.OAEP(mgf=padding.MGF1(hashes.SHA256()),algorithm=hashes.SHA256(),label=None))
    return {"version":1,"fingerprint":vault["fingerprint"],"iv":b64(iv),"wrapped_key":b64(wrapped),"ciphertext":b64(ct)}

def main():
    p=argparse.ArgumentParser();p.add_argument("vault");p.add_argument("input");p.add_argument("output")
    p.add_argument("--now",action="store_true",help="Timestamp one live entry in Shanghai time (never for a backfill)")
    a=p.parse_args()
    out=seal(json.loads(Path(a.vault).read_text()),json.loads(Path(a.input).read_text()),
             now=datetime.now(SHANGHAI) if a.now else None)
    Path(a.output).write_text(json.dumps(out,indent=2)+"\n")
if __name__=="__main__":main()
