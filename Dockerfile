# Same Caddy the shared proxy runs, so the box already has the image.
FROM caddy:2.11.4
COPY web.Caddyfile /etc/caddy/Caddyfile
# Named one by one, so nothing else in the folder can end up public.
COPY index.html styles.css fonts.css dates.js store.js visits.js app.js /srv/
