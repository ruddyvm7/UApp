#!/usr/bin/env bash
# UApp · Respaldo diario de los datos de la base (v2.8.3). Lo corre .github/workflows/respaldo.yml; también sirve a mano.
#   bash _desarrollo/respaldo.sh [carpeta]          → deja <carpeta>/uapp-datos-AAAA-MM-DD.dump.gpg
# Necesita dos variables (en GitHub son claves secretas del repositorio; nunca se escriben en un archivo):
#   SUPABASE_DB_URL  la conexión «Session pooler» de Supabase (botón Connect › Session pooler), con la contraseña de la base
#   RESPALDO_CLAVE   una contraseña larga para cifrar. Guárdala también fuera de GitHub: sin ella el respaldo no se abre
# Respalda los datos del esquema public (avisos, evaluaciones, editores, consultas, visitas, interacciones y salas en
# vivo). La estructura no hace falta (está en esquema.sql) y los archivos del depósito no van aquí.
# El archivo sale cifrado con AES-256 (gpg) y el original sin cifrar se borra; para recuperarlo: restaurar.sh.
set -euo pipefail
: "${SUPABASE_DB_URL:?falta SUPABASE_DB_URL}"; : "${RESPALDO_CLAVE:?falta RESPALDO_CLAVE}"
salida="${1:-respaldo}"; mkdir -p "$salida"
archivo="$salida/uapp-datos-$(TZ=America/Santiago date +%Y-%m-%d).dump"
pg_dump "$SUPABASE_DB_URL" --data-only --schema=public --format=custom --no-owner --no-privileges --file "$archivo"
gpg --batch --yes --quiet --pinentry-mode loopback --passphrase-fd 3 --symmetric --cipher-algo AES256 \
    --output "$archivo.gpg" "$archivo" 3<<<"$RESPALDO_CLAVE"
rm -f "$archivo"
# resumen sin datos de nadie: cuántas filas tiene cada tabla, para notar un respaldo vacío
echo "Respaldo cifrado: $(basename "$archivo").gpg ($(du -h "$archivo.gpg" | cut -f1))"
psql "$SUPABASE_DB_URL" -X -At -F ': ' -c "select relname, n_live_tup from pg_stat_user_tables where schemaname = 'public' order by relname" \
  | sed 's/^/  · /; s/$/ filas/'
