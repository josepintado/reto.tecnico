#!/bin/sh
node /app/endorse-backend/dist/server.js &
/app/routes-backend/server &
nginx -g "daemon off;"
