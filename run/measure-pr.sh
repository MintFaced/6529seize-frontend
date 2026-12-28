. "$(dirname "$0")/lib.sh"
# Home picks the drop on the server with a public on-chain read. Production sets this; without it the drop is never in the HTML.
case "$JOB_ARGS" in pr3w|all) export ETHEREUM_RPC_URL=https://ethereum-rpc.publicnode.com ;; esac
build_before || exit 1
# Trials that switch off one part of PR 2, to find where its live chat time goes. Never pushed as product code.
case "$JOB_ARGS" in
ab-loader|ab-once) sed -i 's/const canKeepPreview =$/const canKeepPreview = false \&\&/' "$W/after/components/waves/WavesRouteLoading.tsx"
      grep -q 'canKeepPreview = false' "$W/after/components/waves/WavesRouteLoading.tsx" || exit 1 ;;
esac
case "$JOB_ARGS" in
ab-noanim) sed -i 's/wrapper\.getAnimations()\[0\]/(undefined as Animation | undefined)/' "$W/after/components/waves/publicWavePreviewStore.ts"
           grep -q 'undefined as Animation' "$W/after/components/waves/publicWavePreviewStore.ts" || exit 1 ;;
ab-loader) sed -i 's/showWhenSlow={"feed" in publicPreview && !opensAtMessage}/showWhenSlow={false}/' "$W/after/app/waves/page.client.tsx"
           grep -q 'showWhenSlow={false}' "$W/after/app/waves/page.client.tsx" || exit 1 ;;
esac
build after || exit 1
serve before 3002 || exit 1; serve after 3001 || exit 1
dirs() { for d in before after; do echo "-- $d"; (cd $W/$d && "$@"); done; }
page_sizes() { for p in 3002 3001; do for u in "$@"; do echo "port $p $u raw $(curl -s http://localhost:$p$u | wc -c) gz $(curl -s --compressed -H 'Accept-Encoding: gzip' -o /dev/null -w '%{size_download}' http://localhost:$p$u)"; done; done; }
# alternate runs so both sides see the same network weather
alt() { for i in $(seq $1); do echo "run $i before"; b "${@:2}"; echo "run $i after"; a "${@:2}"; done; }
{
case "$JOB_ARGS" in
pr1) both $T/measure.mjs mobile 5 / /museum /the-memes; both $T/measure.mjs desktop 5 / /museum /the-memes
     both $T/nav.mjs /museum /waves 5; node $W/lab/tools/links.mjs ;;
pr2) for w in $MAIN $DIVE; do alt 6 $T/trace.mjs mobile $w; done; for w in $MAIN $DIVE; do alt 5 $T/trace.mjs desktop $w; done
     both $T/measure.mjs mobile 5 $MAIN $DIVE; both $T/measure.mjs desktop 5 $MAIN $DIVE
     both $T/film.mjs mobile $DIVE $OUT/wave 700 1500 3000 4300 5000 6000 7000 9000 ;;
film2) for d in before:3002 after:3001; do for w in main:$MAIN dive:$DIVE; do echo "film ${d%:*} ${w%%:*}"; BASE=http://localhost:${d#*:} REPO=$W/before node $T/film.mjs mobile ${w#*:} $OUT/wave-${w%%:*}-${d%:*} 700 1500 2000 3000 4300 5000 6000 7000 9000; done; done ;;
pr3) both $T/measure.mjs mobile 5 /; both $T/measure.mjs desktop 5 /; for d in before:3002 after:3001; do BASE=http://localhost:${d#*:} REPO=$W/before node $T/film.mjs mobile / $OUT/home-${d%:*} 1000 1500 2500 4000 7000; done
     for p in 3002 3001; do echo "port $p html"; curl -s http://localhost:$p/ | grep -oE 'Connect wallet|Start here|How to start' | sort | uniq -c; done ;;
pr4) page_sizes $MAIN $DIVE; both $T/measure.mjs mobile 5 $MAIN ;;
pr5) both $T/measure.mjs mobile 5 $MAIN $DIVE; REPO=$W/before BASE=http://localhost:3002 node $T/profile.mjs $MAIN; REPO=$W/before BASE=http://localhost:3001 node $T/profile.mjs $MAIN ;;
pr6) dirs ./bin/6529 run perf:budget; both $T/measure.mjs mobile 5 / /museum; both $T/measure.mjs desktop 3 / /museum ;;
pr7) both $T/back.mjs /the-memes; both $T/back.mjs "/the-memes?sort=age&sort_dir=desc"; export REQ=1; both $T/measure.mjs desktop 3 /the-memes ;;
pr8) export REQ=1; both $T/measure.mjs mobile 5 $MAIN $DIVE; both $T/measure.mjs desktop 5 $MAIN $DIVE ;;
pr3w) # Keep both servers' home reads warm, as steady traffic does, so the server can pick the drop in time.
     (while [ ! -f $W/stop ]; do for p in 3002 3001; do curl -s -o /dev/null http://localhost:$p/; done; sleep 4; done) & sleep 25
     for p in 3002 3001; do for i in 1 2 3; do echo "port $p has drop: $(curl -s http://localhost:$p/ | grep -c 'data-home-drop')"; sleep 2; done; done
     for i in 1 2 3 4 5; do for m in mobile desktop; do echo "run $i before"; b $T/measure.mjs $m 1 /; echo "run $i after"; a $T/measure.mjs $m 1 /; done; done
     for d in before:3002 after:3001; do for m in mobile desktop; do echo "film ${d%:*} $m"; BASE=http://localhost:${d#*:} REPO=$W/before node $T/film.mjs $m / $OUT/home-$m-${d%:*} 1000 1500 2500 4000 7000; done; done
     for p in 3002 3001; do echo "port $p has drop: $(curl -s http://localhost:$p/ | grep -c 'data-home-drop')"; done; touch $W/stop ;;
rawkeys) node $W/lab/tools/rawkeys.mjs ;;
tl) for w in $MAIN $DIVE; do both $T/timeline.mjs $w 4; done ;;
ab-*) for w in $MAIN $DIVE; do alt 8 $T/trace.mjs mobile $w; done; a $T/timeline.mjs $MAIN 3 ;;
alt) # One run of each side in turn: small differences survive slow drift on the runner.
     for w in $MAIN $DIVE; do for i in $(seq 10); do echo "run $i before"; b $T/measure.mjs mobile 1 $w; echo "run $i after"; a $T/measure.mjs mobile 1 $w; done; done
     for w in $MAIN $DIVE; do alt 8 $T/trace.mjs mobile $w; done ;;
all) both $T/measure.mjs mobile 5 / /museum /the-memes $MAIN $DIVE; both $T/measure.mjs desktop 5 / /museum /the-memes $MAIN $DIVE
     for w in $MAIN $DIVE; do alt 5 $T/trace.mjs mobile $w; done; both $T/back.mjs /the-memes; page_sizes $MAIN; dirs ./bin/6529 run perf:budget
     node $W/lab/tools/console.mjs ;;
esac
[ -f $W/lab/run/extra-$JOB_ARGS.sh ] && . $W/lab/run/extra-$JOB_ARGS.sh
dirs ./bin/6529 run perf:budget
} 2>&1 | tee $OUT/result.txt
exit 0
