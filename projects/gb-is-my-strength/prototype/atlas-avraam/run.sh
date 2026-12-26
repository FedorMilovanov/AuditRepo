set -eu
python integrity.py
python terraincheck.py
python build.py
python nocturne.py
python specimen.py
python print.py
python folio_print.py
pdftoppm -scale-to 900 -f 1 -l 1 -singlefile -png Abraham.pdf proof
python interactions.py
for suite in 'qa gallerycheck hotspots' 'scan pathcheck measure compare' 'returncheck leaders' 'audit corpuscheck motion' 'transitions flight' 'native lookupcheck pinch switches' 'interrupt' 'duet resilience embedded rotation' 'graphite' 'coastcheck cabinet seaproof' 'folio_check album_entry' 'words'; do
 pids=''
 for test in $suite; do
  python -u "$test.py" > "$test.log" 2>&1 &
  pids="$pids $!"
 done
 failed=0
 for pid in $pids; do wait "$pid" || failed=1; done
 for test in $suite; do cat "$test.log"; done
 test "$failed" = 0 || exit 1
done
