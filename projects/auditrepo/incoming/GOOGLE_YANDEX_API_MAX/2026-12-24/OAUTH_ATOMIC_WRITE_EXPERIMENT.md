# OAuth atomic write experiment

2026-12-24. Isolated Linux sandbox, synthetic JSON only; not Windows or production.

Prototype: serialize before opening a file; create unique same-directory temporary file with tempfile.mkstemp; write, flush, fsync, close; os.replace; remove leftover temporary file in finally.

Executed four unittest cases: successful replacement, serialization failure preserves old file, simulated PermissionError on replace preserves old file and removes temporary file, POSIX mode 0600. All four passed (0.016 s).

Limitations: this does not verify Windows ACL preservation, concurrent refresh serialization, crash durability, or integration with Google credentials. POSIX mode is not evidence of Windows ACL security. Do not deploy this prototype as-is. Next gate: Windows synthetic fixture with ACL comparison and existing collector lock ownership review; avoid nested lock acquisition. No live credentials or provider requests used.

Desktop Commander calls 4d250a16-a4b9-404e-9214-0740e00625e2 and 237475c0-56ee-4750-817f-109f4951756b ended in transport timeout; existing Windows auth tests remain unverified.
