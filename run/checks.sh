. "$(dirname "$0")/lib.sh"; cd $W/after; export NODE_OPTIONS=--max-old-space-size=7680; R=0
step() { echo "::group::$1"; "${@:2}"; local s=$?; echo "::endgroup::"; echo "RESULT $1: $([ $s = 0 ] && echo pass || { R=1; echo FAIL; })" | tee -a $OUT/result.txt; [ $s = 0 ] || R=1; }
step env ./bin/6529 run build:env-schema
step lint ./bin/6529 run lint:changed
step typecheck ./bin/6529 run typecheck:changed
step typecheck-tests ./bin/6529 run typecheck:tests
step check-changed ./bin/6529 run check:changed
step hooks ./bin/6529 run lint:hooks
step debt node scripts/debt-ratchet.cjs
step knip ./bin/6529 run deadcode:knip
step selectors ./bin/6529 run lint:e2e-selectors --base-ref $BASE_SHA
step format ./bin/6529 exec prettier --check $(git diff --name-only --diff-filter=ACMR $BASE_SHA...HEAD)
step contracts ./bin/6529 exec node scripts/file-contract-tests.cjs --changed-from $BASE_SHA
step build ./bin/6529 run base-build
step budget ./bin/6529 run perf:budget
git status --short | head; exit $R
