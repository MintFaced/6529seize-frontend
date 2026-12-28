. "$(dirname "$0")/lib.sh"
build_before || exit 1
serve before 3002 || exit 1
{ nproc; free -g | head -2
b $T/measure.mjs mobile 5 / /museum $MAIN $DIVE
b $T/measure.mjs desktop 3 / /museum /the-memes $MAIN $DIVE
for m in mobile desktop; do for w in $MAIN $DIVE; do for i in 1 2 3; do echo "trace $m $w"; b $T/trace.mjs $m $w; done; done; done
b $T/nav.mjs /museum /waves 3
b $T/back.mjs /the-memes
REQ=1 b $T/measure.mjs desktop 1 $DIVE
b $T/film.mjs mobile / $OUT/home-before 1500 4000 7000
(cd before && ./bin/6529 run perf:budget; node $T/attr.cjs .next ROOT)
} 2>&1 | tee $OUT/result.txt
