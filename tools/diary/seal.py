#!/usr/bin/env python3
"""Seal a diary JSON payload using only Winter's public key.
Usage: python3 seal.py vault.json private-input.json sealed-output.json
Never commit private-input.json. The output contains no dates/titles/photos in plaintext.
"""
import argparse, base64, hashlib, json, os
from pathlib import Path
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding, rsa
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

def b64(b): return base64.b64encode(b).decode("ascii")
def un64(s): return base64.b64decode(s,validate=True)

def seal(vault,payload):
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
    for e in payload["entries"]:
        if not isinstance(e.get("date"),str) or not isinstance(e.get("title"),str) or not isinstance(e.get("paragraphs"),list):
            raise ValueError("Incomplete diary entry")
    raw=os.urandom(32);iv=os.urandom(12)
    ct=AESGCM(raw).encrypt(iv,json.dumps(payload,ensure_ascii=False,separators=(",",":")).encode("utf-8"),None)
    wrapped=key.encrypt(raw,padding.OAEP(mgf=padding.MGF1(hashes.SHA256()),algorithm=hashes.SHA256(),label=None))
    return {"version":1,"fingerprint":vault["fingerprint"],"iv":b64(iv),"wrapped_key":b64(wrapped),"ciphertext":b64(ct)}

def main():
    p=argparse.ArgumentParser();p.add_argument("vault");p.add_argument("input");p.add_argument("output");a=p.parse_args()
    out=seal(json.loads(Path(a.vault).read_text()),json.loads(Path(a.input).read_text()))
    Path(a.output).write_text(json.dumps(out,indent=2)+"\n")
if __name__=="__main__":main()
