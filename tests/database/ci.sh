#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ ${GITHUB_ACTIONS:-} == true && ${RUNNER_ENVIRONMENT:-} == github-hosted ]]
[[ $GITHUB_REF == refs/heads/feature/database-foundation-and-security && $GITHUB_RUN_ATTEMPT == 1 ]]
[[ $(docker context inspect --format '{{.Endpoints.docker.Host}}') == unix:///var/run/docker.sock ]]
export DOCKER_HOST=unix:///var/run/docker.sock
unset DOCKER_CONTEXT
root="$RUNNER_TEMP/phase03-$GITHUB_RUN_ID"

check_absent() {
  local containers volumes
  containers=$(docker ps -aq --filter "name=_tracker-local-$1$")
  volumes=$(docker volume ls -q --filter "name=_tracker-local-$1$")
  [[ -z $containers && -z $volumes ]]
}

stop_stack() (
  cd "$1"
  [[ -f .started ]] || exit 0
  grep -Fxq "project_id = \"tracker-local-$2\"" supabase/config.toml
  [[ ! -e supabase/.temp/project-ref ]]
  node_modules/.bin/supabase stop --no-backup >/dev/null 2>&1
  check_absent "$2"
  mv .started .stopped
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
for copy in a b; do
  echo "Preparing clean copy $copy"
  dir="$root/$copy"
  mkdir "$dir"
  git archive HEAD package.json package-lock.json tests/database docs/registration-departments.json \
    supabase/config.toml supabase/migrations | tar -x -C "$dir"
  (
    cd "$dir"
    if [[ $copy == b ]]; then
      sed -i -e 's/tracker-local-a/tracker-local-b/' -e 's/5432\([0-3]\)/5442\1/g' supabase/config.toml
    fi
    grep -Fxq "project_id = \"tracker-local-$copy\"" supabase/config.toml
    [[ ! -e supabase/.temp && ! -e .supabase ]]
    check_absent "$copy"
    ss -Hlnt > .listeners
    if grep -Eq ':54[34]2[0-3] ' .listeners; then exit 1; fi
    sha256sum supabase/migrations/*.sql > migration.sha
    if [[ $copy == b ]]; then cmp migration.sha "$root/a/migration.sha"; fi
    npm ci
    [[ $(node_modules/.bin/supabase --version) == 3.6.0 ]]
    touch .started
    node_modules/.bin/supabase start >/dev/null 2>&1
    node tests/database/ci.ts "$copy"
  )
  stop_stack "$dir" "$copy"
done
cmp "$root/a/evidence.json" "$root/b/evidence.json"
echo "Both schema inventories, seeds and API outcomes match."
