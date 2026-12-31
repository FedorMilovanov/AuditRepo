# SitesAnalytics logs ACL and retention metadata

Date: 2026-12-24. Metadata-only Windows inspection; no log contents opened.

- Directory owner: `DESKTOP-O3FDOA4\Fedor`.
- ACL inheritance is enabled.
- Inherited allow rules: SYSTEM FullControl; BUILTIN\Administrators FullControl; current user FullControl.
- 25 `.log` files present.
- Oldest file last-write timestamp: 2026-12-09 06:23:21 +03:00.
- Newest file last-write timestamp: 2026-12-24 10:22:41 +03:00.
- Aggregate file size: 205,685 bytes.

Assessment: directory ACL is restricted to the expected local administrative principals, which is positive. However, the absence of source-level rotation/cleanup and the presence of 25 daily logs establish retained local copies over the observed period. This does not establish external disclosure.

No logs were opened, copied, uploaded, deleted, or changed.