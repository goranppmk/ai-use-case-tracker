#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ ${GITHUB_ACTIONS:-} == true && ${RUNNER_ENVIRONMENT:-} == github-hosted ]]
[[ $GITHUB_REF == refs/heads/feature/database-foundation-and-security && $GITHUB_RUN_ATTEMPT == 1 ]]
[[ $(docker context inspect --format '{{.Endpoints.docker.Host}}') == unix:///var/run/docker.sock ]]
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
root="$RUNNER_TEMP/phase03-$GITHUB_RUN_ID"

gate="$PWD/tests/database/gate.ts"
event() { node "$gate" "$1" "$2" "$3"; }

check_absent() {
  local containers volumes
  containers=$(docker ps -aq --filter "name=_tracker-local-$1$")
  volumes=$(docker volume ls -q --filter "name=_tracker-local-$1$")
  [[ -z $containers && -z $volumes ]]
}

stop_stack() (
  trap 'event "$2" teardown FAIL' ERR
  cd "$1"
  [[ -f .started ]] || exit 0
  grep -Fxq "project_id = \"tracker-local-$2\"" supabase/config.toml
  [[ ! -e supabase/.temp/project-ref ]]
  node_modules/.bin/supabase stop --no-backup >/dev/null 2>&1 || {
    printf '{"process":"teardown","copy":"%s","exit":%d,"failures":[]}\n' "$2" "$?"
    event "$2" teardown FAIL
    exit 1
  }
  check_absent "$2"
  mv .started .stopped
  event "$2" teardown PASS
  printf '{"copy":"%s","cleanup":"stack_removed"}\n' "$2"
)

if [[ $1 == cleanup ]]; then
  for copy in a b; do
    if [[ -f "$root/$copy/.started" ]]; then
      printf '{"copy":"%s","cleanup":"fixture_reconciliation_unconfirmed"}\n' "$copy"
      stop_stack "$root/$copy" "$copy"
    fi
  done
  exit 0
fi
[[ $1 == verify && $(node -v) == v26.15.0 ]]
mkdir "$root"
npm install --prefix "$root/tools" --ignore-scripts --no-save npm@11.21.3
export PATH="$root/tools/node_modules/.bin:$PATH"
[[ $(npm -v) == 11.21.3 ]]
docker version --format '{{.Server.Version}}'
failed=0
for copy in a b; do
  stage=isolation
  trap 'event "$copy" "$stage" FAIL' ERR
  dir="$root/$copy"
  mkdir "$dir"
  git archive HEAD package.json package-lock.json tests docs src public index.html \
    tsconfig.json vite.config.ts eslint.config.js supabase/config.toml supabase/migrations | tar -x -C "$dir"
  trap - ERR
  (
    trap 'event "$copy" "$stage" FAIL' ERR
    cd "$dir"
    if [[ $copy == b ]]; then
      sed -i -e 's/tracker-local-a/tracker-local-b/' -e 's/5432\([0-3]\)/5442\1/g' supabase/config.toml
    fi
    grep -Fxq "project_id = \"tracker-local-$copy\"" supabase/config.toml
    [[ ! -e supabase/.temp && ! -e .supabase ]]
    check_absent "$copy"
    ss -Hlnt > .listeners
    if grep -Eq ':54[34]2[0-3] ' .listeners; then event "$copy" isolation FAIL; exit 1; fi
    event "$copy" isolation PASS
    stage=migration
    sha256sum supabase/migrations/*.sql > migration.sha
    if [[ $copy == b ]]; then cmp migration.sha "$root/a/migration.sha"; fi
    event "$copy" migration PASS
    stage=install
    npm ci >/dev/null 2>&1 || { code=$?; printf '{"process":"install","copy":"%s","exit":%d,"failures":[]}\n' "$copy" "$code"; event "$copy" install FAIL; exit 1; }
    [[ $(node_modules/.bin/supabase --version) == 3.6.0 ]]
    event "$copy" install PASS
    stage=verification
    if ! node "$gate" "$copy" quality; then
      touch .failed
      exit 0
    fi
    stage=start
    touch .started
    node_modules/.bin/supabase start >/dev/null 2>&1 || {
      printf '{"process":"start","copy":"%s","exit":%d,"failures":[]}\n' "$copy" "$?"
      event "$copy" start FAIL
      exit 1
    }
    event "$copy" start PASS
    if ! node tests/database/ci.ts "$copy"; then
      touch .failed
    fi
  )
  trap - ERR
  if [[ ! -f "$dir/.reconciled" ]]; then
    printf '{"copy":"%s","cleanup":"fixture_reconciliation_unconfirmed"}\n' "$copy"
    touch "$dir/.failed"
  fi
  stop_stack "$dir" "$copy"
  if [[ -f "$dir/.failed" ]]; then
    failed=1
    printf '{"copy":"%s","event":"verification_failed"}\n' "$copy"
  fi
done
if ((failed)); then
  if [[ -s "$root/a/catalog.json" && -s "$root/b/catalog.json" ]]; then
    if cmp -s "$root/a/catalog.json" "$root/b/catalog.json"; then
      printf '{"copy":"both","event":"catalog_match"}\n'
    else
      printf '{"copy":"both","event":"catalog_mismatch"}\n'
    fi
  fi
  printf '{"copy":"both","event":"comparison_blocked"}\n'
  exit 1
fi
cd "$root"
node "$gate" both compare
cmp a/evidence.json b/evidence.json
echo "Both schema inventories, seeds and API outcomes match."
