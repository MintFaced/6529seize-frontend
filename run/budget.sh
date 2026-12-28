. "$(dirname "$0")/lib.sh"; cd $W/after; export NODE_OPTIONS=--max-old-space-size=7680
./bin/6529 run build:env-schema >/dev/null && ./bin/6529 run base-build > $OUT/build.log 2>&1 || { tail -60 $OUT/build.log; exit 1; }
{ ./bin/6529 run perf:budget; ./bin/6529 run perf:budget --update; git diff; } 2>&1 | tee $OUT/result.txt
git diff > $OUT/budget.patch
