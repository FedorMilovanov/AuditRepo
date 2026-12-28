#!/usr/bin/env python3
"""Reproduce CSS-layer comment-integrity cases without mutating Product.

Usage:
  python3 reproduce_css_comment_metrics.py --product-root /path/to/Product \
    --source-sha <exact-40-hex-SHA> --output result.json

The script copies only the validator, three governed CSS roots and the baseline
registry into temporary directories. It runs the real Node validator and the
real contract test; it does not build or mutate the Product checkout.
"""
import argparse
import json
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

CSS_NAMES = ("site.css", "home.css", "floating-cluster.css")
COMMAND = ["node", "scripts/css-layer-validator.js", "css/site.css", "--ceiling=200"]


def strip_comments(text):
    return re.sub(r"/\*[\s\S]*?\*/", "", text)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--product-root", required=True, type=Path)
    parser.add_argument("--source-sha", required=True)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    source = args.product_root.resolve()
    required = [
        source / "scripts/css-layer-validator.js",
        source / "scripts/css-layer-baselines-contract-test.js",
        source / "data/css-cascade-baselines.json",
        *[source / "css" / name for name in CSS_NAMES],
    ]
    missing = [str(path) for path in required if not path.is_file()]
    if missing:
        raise SystemExit("Missing required Product files: " + ", ".join(missing))
    if not re.fullmatch(r"[0-9a-f]{40}", args.source_sha):
        raise SystemExit("--source-sha must be a full lowercase Git SHA")

    with tempfile.TemporaryDirectory(prefix="css-comment-metrics-") as temporary:
        work = Path(temporary)

        def make_case(name):
            root = work / name
            (root / "scripts").mkdir(parents=True)
            (root / "css").mkdir()
            (root / "data").mkdir()
            shutil.copy2(source / "scripts/css-layer-validator.js", root / "scripts/css-layer-validator.js")
            for name in CSS_NAMES:
                shutil.copy2(source / "css" / name, root / "css" / name)
            shutil.copy2(source / "data/css-cascade-baselines.json", root / "data/css-cascade-baselines.json")
            return root

        def run_case(root):
            completed = subprocess.run(COMMAND, cwd=root, text=True, capture_output=True, timeout=120)
            text = completed.stdout + completed.stderr
            site = text.rsplit("CSS @layer Validator: css/site.css", 1)[-1]

            def grab(pattern):
                match = re.search(pattern, site)
                return match.group(1) if match else None

            return {
                "exit": completed.returncode,
                "important": grab(r"!important count: (\d+)"),
                "layered_pct": grab(r"Layered: \d+ chars \(([\d.]+)%\)"),
                "floor_ok": "ratchet floor 18%: OK" in site,
                "under_floor": "under the ratchet floor 18%" in site,
                "passed": "VALIDATION PASSED" in site,
                "failed": "VALIDATION FAILED" in site,
                "errors": re.findall(r"❌ ([^\n]+)", site)[-5:],
            }

        control = make_case("control")
        diluted = make_case("diluted")
        padded = make_case("diluted_plus_inert_comment")
        # The same actual unlayered expansion is used in both mutation cases.
        addition = "".join(
            f".mut-{i}{{color:#123456;padding:{i}px;margin:0 auto;border:1px solid #abcdef}}\n"
            for i in range(120)
        )
        for root in (diluted, padded):
            with (root / "css/site.css").open("a") as stream:
                stream.write(addition)

        # Insert only an inert comment immediately inside the first named layer.
        padded_file = padded / "css/site.css"
        padded_text = padded_file.read_text()
        match = re.search(r"@layer\s+[A-Za-z_][\w.-]*\s*\{", padded_text)
        if not match:
            raise SystemExit("No named layer block found for the padding fixture")
        padding = "/*" + (" padding-comment-x " * 500) + "*/"
        padded_file.write_text(padded_text[: match.end()] + padding + padded_text[match.end() :])

        results = {
            "control": run_case(control),
            "diluted": run_case(diluted),
            "diluted_plus_inert_comment": run_case(padded),
        }
        results["comment_stripped_files_equal"] = (
            strip_comments((diluted / "css/site.css").read_text())
            == strip_comments(padded_file.read_text())
        )
        results["layer_token_counts"] = {
            name: len(re.findall(r"@layer\b", (root / "css/site.css").read_text()))
            for name, root in (("diluted", diluted), ("padded", padded))
        }
        results["padding_chars"] = len(padding)
        results["added_unlayered_rules"] = 120

        # Inverse witnesses: comments alone must not create syntax or priority debt.
        inverse = {}
        for name, comment in (
            ("inert_fake_layer_comment", "/* @layer inert-fake{} */"),
            ("inert_important_comment", "/* !important */"),
        ):
            root = make_case(name)
            css_file = root / "css/site.css"
            original = css_file.read_text()
            css_file.write_text(comment + original)
            inverse[name] = {
                "run": run_case(root),
                "comment_stripped_equal": strip_comments(css_file.read_text()) == strip_comments(original),
            }
        results["inverse"] = inverse

        contract = subprocess.run(
            ["node", "scripts/css-layer-baselines-contract-test.js"],
            cwd=source,
            text=True,
            capture_output=True,
            timeout=120,
        )
        results["current_contract_test"] = {
            "exit": contract.returncode,
            "stdout": contract.stdout.strip(),
            "stderr": contract.stderr.strip(),
        }
        results["source_sha"] = args.source_sha
        results["command"] = " ".join(COMMAND)
        results["limitations"] = [
            "Synthetic isolated source-gate experiment; not a browser, build, live or production acceptance witness.",
            "The Product checkout was read-only; all mutations were made in temporary copies.",
        ]
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(json.dumps(results, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
