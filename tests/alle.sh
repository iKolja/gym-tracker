cd "$(dirname "$0")" && mkdir -p out && status=0
for t in *.js; do
  echo "== $t"
  log=$(timeout 250 node "$t" 2>&1) || status=1
  echo "$log"
  echo "$log" | grep -qE "FAIL|Fehler: \[ *['\"]|errors: \[ *['\"]" && status=1
done
[ $status = 0 ] && echo "ALLES OK" || echo "FEHLGESCHLAGEN"
exit $status
