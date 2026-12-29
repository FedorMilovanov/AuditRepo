#!/usr/bin/env python3
from __future__ import annotations

import json
import subprocess
import sys
from datetime import UTC, datetime
from pathlib import Path

repo_dir = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/vcm-current")
out_path = Path(__file__).resolve().parent / "evidence" / "wave9-vcm-facts.json"

head = subprocess.check_output(["git", "-C", str(repo_dir), "rev-parse", "HEAD"], text=True).strip()
subject = subprocess.check_output(["git", "-C", str(repo_dir), "log", "-1", "--format=%s"], text=True).strip()

transport = (repo_dir / "src/video_channel_manager/telegram_transport.py").read_text(encoding="utf-8")
cli = (repo_dir / "src/video_channel_manager/telegram_multichannel_cli.py").read_text(encoding="utf-8")
outcome = (repo_dir / "src/video_channel_manager/telegram_multichannel_outcome.py").read_text(encoding="utf-8")
retry_policy = (repo_dir / "src/video_channel_manager/telegram_retry_policy.py").read_text(encoding="utf-8")
charnock = (repo_dir / "src/video_channel_manager/lordchrist_charnock_reschedule.py").read_text(encoding="utf-8")
quote_yml = (repo_dir / ".github/workflows/lordchrist-quote-v6-publisher.yml").read_text(encoding="utf-8")
quote_pub = (repo_dir / "scripts/lordchrist_quote_v6_publisher.py").read_text(encoding="utf-8")
backlog = (repo_dir / "scripts/lordchrist_telegraph_backlog.py").read_text(encoding="utf-8")
lifecycle = (repo_dir / "src/video_channel_manager/queue_lifecycle.py").read_text(encoding="utf-8")

payload = {
    "generatedAt": datetime.now(tz=UTC).isoformat(),
    "vcmMain": {"head": head, "subject": subject},
    "vcmOutcome": {
        "transportConsistentSuccessAndRejection": "consistent_success" in transport and "consistent_rejection" in transport,
        "cliTracksProviderInvokedBeforeAdapter": "provider_invoked = True" in cli and 'effect="may_exist" if provider_invoked else "not_dispatched"' in cli,
        "cliAtomicOutcomeWrite": "def _write_atomic_outcome" in cli,
        "charnockChecksOkIsTrueAndNoErrorCode": 'if sent.get("ok") is not True or "error_code" in sent:' in charnock,
    },
    "vcmRetry": {
        "outcomeSerializesRetryAfterWithTimestamp": 'data.pop("retry_after_seconds", None)' in outcome and "retry_observed_at_utc" in outcome,
        "retryPolicyValidRetryAfterAndPlanRetry": "def valid_retry_after" in retry_policy and "def plan_retry" in retry_policy,
        "quoteV6ReadsCommittedRetryHistory": "def _retry_history(" in quote_pub and "The local ledger alone cannot distinguish a retryable 429 from a 400." in quote_pub,
        "backlogClassifiesConfirmedAbsent": '"confirmed_absent"' in backlog,
    },
    "vcmQuoteAdmission": {
        "admissionJobIsolatedConcurrency": "lordchrist-quote-v6-admission-${{ github.run_id }}" in quote_yml,
        "writerJobQueueMax": "group: lordchrist-telegram-publisher" in quote_yml and "queue: max" in quote_yml,
    },
    "vcmSlotDeadman": {
        "backlogBoundSchedule": "def _bound_schedule(" in backlog and "_bound_schedule(root, path, doc, stats" in backlog,
        "queueLifecycleTracksPendingWindowStatus": "pending_window_status" in lifecycle,
    },
}

out_path.parent.mkdir(parents=True, exist_ok=True)
out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
print(json.dumps(payload, indent=2))
