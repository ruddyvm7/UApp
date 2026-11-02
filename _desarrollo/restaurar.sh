#!/usr/bin/env bash
# UApp · Recupera un respaldo de datos (de respaldo.sh) en una base que ya tiene la estructura de esquema.sql.
#   RESPALDO_CLAVE=… DESTINO_DB_URL=… bash _desarrollo/restaurar.sh uapp-datos-AAAA-MM-DD.dump.gpg
# El respaldo se descarga desde GitHub › Actions › Respaldo › la ejecución del día › Artifacts.
# Ojo: carga los datos encima de lo que haya. Para volver atrás en producción, primero vaciar las tablas que se recuperan
# (o hacerlo en un proyecto nuevo de Supabase con esquema.sql y cambiar la app a ese proyecto).
# Los topes por minuto (disparadores) se apagan mientras se cargan los datos y se vuelven a encender al final.
set -euo pipefail
: "${RESPALDO_CLAVE:?falta RESPALDO_CLAVE}"; : "${DESTINO_DB_URL:?falta DESTINO_DB_URL}"
cifrado="${1:?indica el archivo .dump.gpg}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
gpg --batch --quiet --pinentry-mode loopback --passphrase-fd 3 --decrypt --output "$tmp/datos.dump" "$cifrado" 3<<<"$RESPALDO_CLAVE"
topes="consultas:trg_consultas_limite interacciones:trg_interacciones_limite visitas:trg_visitas_limite"
cambiar() { for t in $topes; do psql "$DESTINO_DB_URL" -X -q -v ON_ERROR_STOP=1 -c "alter table public.${t%%:*} $1 trigger ${t##*:}"; done; }
cambiar disable
trap 'cambiar enable; rm -rf "$tmp"' EXIT
pg_restore --data-only --no-owner --no-privileges --exit-on-error --dbname "$DESTINO_DB_URL" "$tmp/datos.dump"
# las secuencias quedan donde las dejó el respaldo, así que las filas nuevas siguen numerándose después
echo "Datos recuperados en el destino."
