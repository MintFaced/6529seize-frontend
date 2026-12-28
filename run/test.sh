. "$(dirname "$0")/lib.sh"; cd $W/after; ./bin/6529 run build:env-schema >/dev/null; export NODE_OPTIONS=--max-old-space-size=6144
./bin/6529 run test --shard=$JOB_ARGS --maxWorkers=3 2>&1 | tee $OUT/test.log | grep -vE '^PASS' | tail -400; exit ${PIPESTATUS[0]}
