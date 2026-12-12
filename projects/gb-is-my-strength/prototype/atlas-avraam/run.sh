set -eu
python build.py
python print.py
pdftoppm -scale-to 900 -singlefile -png Abraham.pdf proof
python interactions.py
python compare.py
python -u qa.py &
qa=$!
python scan.py &
scan=$!
python pathcheck.py &
pathcheck=$!
python measure.py
wait "$qa"
wait "$scan"
wait "$pathcheck"
