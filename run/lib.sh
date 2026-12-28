set -uo pipefail
W=$GITHUB_WORKSPACE; OUT=$W/out; T=$W/lab/tools
build() { # dir
  (cd "$W/$1" && git apply "$W/lab/measure-build.patch" && ./bin/6529 run build:env-schema && ./bin/6529 run base-build) > "$OUT/build-$1.log" 2>&1 || { tail -60 "$OUT/build-$1.log"; return 1; }
}
build_before() {
  if [ -f "$W/before-next.tar.zst" ]; then (cd "$W/before" && git apply "$W/lab/measure-build.patch" && ./bin/6529 run build:env-schema >/dev/null && ./bin/6529 exec node scripts/prepare-pdfjs-assets.cjs; tar -I zstd -xf "$W/before-next.tar.zst"); else build before && (cd "$W/before" && tar --exclude=.next/cache -I 'zstd -T0 -3' -cf "$W/before-next.tar.zst" .next); fi
}
serve() { # dir port
  (cd "$W/$1" && setsid ./bin/6529 exec next start -p $2 > "$OUT/server-$1.log" 2>&1 & echo $! > "$W/$1.pid")
  for i in $(seq 60); do curl -sf -o /dev/null "http://localhost:$2/api/version" && return 0; sleep 1; done
  echo "server $1 did not start"; tail -30 "$OUT/server-$1.log"; return 1
}
b() { REPO=$W/before BASE=http://localhost:3002 node "$@"; }
a() { REPO=$W/before BASE=http://localhost:3001 node "$@"; }
both() { echo "-- before: $(basename $1) ${*:2}"; b "$@"; echo "-- after: $(basename $1) ${*:2}"; a "$@"; }
MAIN=/waves/b6128077-ea78-4dd9-b381-52c4eadb2077
DIVE=/waves/b38288e6-ca9d-45ce-8323-3dc5e094f04e
