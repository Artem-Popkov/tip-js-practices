#!/bin/sh
set -eu
TIP_PG_DATA="${TIP_PG_DATA:-/Users/artem/Downloads/tip-js-local-postgres}"
PG_CTL="${PG_CTL:-/opt/homebrew/bin/pg_ctl}"
case "${1:-status}" in
  start)
    if "$PG_CTL" -D "$TIP_PG_DATA" status >/dev/null 2>&1; then
      echo 'Учебный PostgreSQL уже запущен.'
    else
      "$PG_CTL" -D "$TIP_PG_DATA" -l "$TIP_PG_DATA/server.log" -o '-h 127.0.0.1 -p 55432 -k /private/tmp' start
    fi ;;
  stop) "$PG_CTL" -D "$TIP_PG_DATA" stop -m fast ;;
  status) "$PG_CTL" -D "$TIP_PG_DATA" status ;;
  *) echo 'Использование: sh tools/kr4-db.sh start|stop|status' >&2; exit 1 ;;
esac
