# Replace the Cartunez homepage and add the shop

Run the combined app alongside the existing portfolio container. System Nginx continues to terminate HTTPS for `cartunez.in`. It sends the homepage, storefront assets, and checkout API to the new container. Its existing portfolio upstream continues to serve the service pages, visit page, enquiry page, and their assets.

## Start the candidate on the host

Clone the combined project into a separate release directory on the Linux server. The Docker build uses the lockfile and serves the static build with Nginx. The Compose project is named `cartunez-combined` and publishes its port on loopback. If port 4180 is occupied, use a free loopback port in both `compose.yaml` and `deploy/cartunez-cutover.nginx.inc`.

```sh
git clone --branch main https://github.com/alpesh15gb/Cartunezx.git cartunez-combined
cd cartunez-combined
docker compose up -d --build --wait
docker compose ps
curl -fsS http://127.0.0.1:4180/
curl -fsS http://127.0.0.1:4180/graphql \
  -H 'Content-Type: application/json' -H 'Store: default' \
  --data '{"query":"{ storeConfig { store_code default_display_currency_code } }"}'
```

Expect the combined site's HTML and JSON containing `default` and `INR`. For a browser check before cutover, forward the candidate with `ssh -N -L 4180:127.0.0.1:4180 YOUR_USER@YOUR_SERVER` and open `http://localhost:4180/`. Check the 3D model, live catalogue, and checkout through delivery and payment selection.

## Switch the HTTPS homepage

Use `sudo nginx -T` to locate the active HTTPS server block for `cartunez.in`. Back up its source file outside Nginx's include directories. Install the provided include, then add its `include` line inside that server block. If the block already defines a location with the same match, replace that location with its counterpart from the snippet.

```sh
sudo install -m 0644 deploy/cartunez-cutover.nginx.inc /etc/nginx/cartunez-cutover.nginx.inc
```

```nginx
include /etc/nginx/cartunez-cutover.nginx.inc;
```

Keep the existing `location /` and any legacy route locations. The exact root location in the snippet takes precedence for the homepage. Leave the old container running because the service pages still use it.

```sh
sudo nginx -t && sudo systemctl reload nginx
curl -fsS --resolve cartunez.in:443:127.0.0.1 https://cartunez.in/
curl -fsS --resolve cartunez.in:443:127.0.0.1 https://cartunez.in/graphql \
  -H 'Content-Type: application/json' -H 'Store: default' \
  --data '{"query":"{ storeConfig { store_code default_display_currency_code } }"}'
curl -fsS --resolve cartunez.in:443:127.0.0.1 \
  https://cartunez.in/services/car-interiors-seat-covers/ -o /dev/null
```

The `--resolve` checks assume system Nginx listens on loopback for HTTPS. If it binds only to a specific address, use that address instead. Verify the public site in a browser after the origin checks.

## Roll back

Restore the saved vhost file, then run `sudo nginx -t && sudo systemctl reload nginx`. Check that `https://cartunez.in/` returns the portfolio homepage. Successful orders and quotes are stored in Magento. UPI transfers continue to use Cartunez's existing studio confirmation process.
