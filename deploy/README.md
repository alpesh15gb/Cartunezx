# Deploy the combined Cartunez site

System Nginx terminates HTTPS for `cartunez.in` and proxies requests to the combined container on `127.0.0.1:4180`. The combined app serves the homepage, shop, services, workshop information, enquiry form, robots file, and sitemap. The `/graphql` proxy connects checkout to Magento at `shop.cartunez.in`.

## Build and check the storefront

If the combined homepage is already live, run this from the active `cartunez-combined` checkout. Keep the previous revision for rollback.

```sh
cartunez_previous_revision=$(git rev-parse HEAD)
git pull --ff-only
docker compose up -d --build --wait
```

For a first deployment, clone into its own directory on the server and run `docker compose up -d --build --wait` there.

```sh
git clone --branch main https://github.com/alpesh15gb/Cartunezx.git cartunez-combined
cd cartunez-combined
docker compose up -d --build --wait
```

If port 4180 is occupied, use a free loopback port in both `compose.yaml` and `deploy/cartunez-cutover.nginx.inc`. Before switching Nginx, check the container directly.

```sh
docker compose ps
curl -fsS http://127.0.0.1:4180/shop/ | grep -F 'href="https://cartunez.in/shop/"'
curl -fsS http://127.0.0.1:4180/services/car-interiors-seat-covers/ | grep -F '/storefront/assets/'
curl -fsS http://127.0.0.1:4180/enquire/ | grep -F '/storefront/assets/'
curl -fsS http://127.0.0.1:4180/sitemap.xml
curl -fsS http://127.0.0.1:4180/graphql \
  -H 'Content-Type: application/json' -H 'Store: default' \
  --data '{"query":"{ storeConfig { store_code default_display_currency_code } }"}'
```

Expect app asset tags on the HTML routes, the existing Cartunez URLs in the sitemap, and JSON containing `default` and `INR` from Magento. For a browser check, forward the candidate with `ssh -N -L 4180:127.0.0.1:4180 YOUR_USER@YOUR_SERVER` and open `http://localhost:4180/`. Check the 3D model, live catalogue, checkout through payment selection, and enquiry form before sending a message.

## Update the HTTPS routes

If the vhost already includes `/etc/nginx/cartunez-cutover.nginx.inc`, replace that file with the updated version. Keep the old portfolio container running during validation.

```sh
cartunez_previous_include="/root/cartunez-cutover.before-pages.$(date +%Y%m%d-%H%M%S).inc"
sudo cp -a /etc/nginx/cartunez-cutover.nginx.inc "$cartunez_previous_include"
sudo install -m 0644 deploy/cartunez-cutover.nginx.inc /etc/nginx/cartunez-cutover.nginx.inc
sudo nginx -t && sudo systemctl reload nginx
```

On a first deployment, use `sudo nginx -T` to locate the active HTTPS `server` block for `cartunez.in`. Back up the vhost outside Nginx's include directories, install the include, and place the following line directly in that block. This line belongs in the Nginx configuration file.

```nginx
include /etc/nginx/cartunez-cutover.nginx.inc;
```

Keep the existing portfolio `location /` during this transition. If the vhost has locations for these pages that take precedence over the include, remove those locations from the vhost after backing it up. Also replace any identical location definitions before testing and reloading Nginx. On first deployment, run `sudo nginx -t && sudo systemctl reload nginx` after saving the vhost.

## Verify and retire the portfolio container

```sh
curl -fsS https://cartunez.in/ | grep -F '/storefront/assets/'
curl -fsS https://cartunez.in/shop/ | grep -F 'href="https://cartunez.in/shop/"'
curl -fsSI 'https://cartunez.in/shop?category=audio'
curl -fsS https://cartunez.in/services/ | grep -F '/storefront/assets/'
curl -fsS https://cartunez.in/services/car-interiors-seat-covers/ | grep -F '/storefront/assets/'
curl -fsS https://cartunez.in/visit/ | grep -F '/storefront/assets/'
curl -fsS https://cartunez.in/enquire/ | grep -F '/storefront/assets/'
curl -fsSI https://cartunez.in/visit
curl -fsS https://cartunez.in/robots.txt
curl -fsS https://cartunez.in/sitemap.xml
curl -fsS https://cartunez.in/graphql \
  -H 'Content-Type: application/json' -H 'Store: default' \
  --data '{"query":"{ storeConfig { store_code default_display_currency_code } }"}'
```

Slashless pages should return `301` to their trailing-slash URLs. The shop redirect preserves `?category=audio`. To check the origin independently from the public hostname, add `--resolve cartunez.in:443:127.0.0.1` to the HTTPS requests on the host.

After testing all service pages, workshop directions, and the enquiry form, back up the vhost and replace the old portfolio `location /` with the following block. Remove other locations from this vhost that only proxy assets for the old portfolio. Test and reload Nginx again. Once the vhost has no remaining references to the old portfolio upstream and smoke checks pass, stop its container. Keep its image and backup config for rollback.

```nginx
location / {
    proxy_pass http://127.0.0.1:4180;
}
```

## Roll back

For the page migration, restore the saved include and any vhost backup, restart the portfolio container if needed, then test and reload Nginx. The previous include keeps the combined homepage and shop active while the portfolio serves the detail pages.

```sh
sudo cp -a "$cartunez_previous_include" /etc/nginx/cartunez-cutover.nginx.inc
sudo nginx -t && sudo systemctl reload nginx
```

If the new storefront image also needs to be rolled back, check out the previous revision and build it again. Use the saved commit SHA if you have opened a new shell.

```sh
git switch --detach "$cartunez_previous_revision"
docker compose up -d --build --wait
```

For a first deployment, restore the original vhost and reload Nginx to bring back the portfolio homepage. Magento stores orders and quotes independently from the storefront container. Cartunez continues to confirm UPI transfers through the studio.

## Maintain the pages

Edit service descriptions, images and FAQs in `src/data/services.ts`. Keep existing slugs when updating content so links and search results continue to work. Edit the studio’s hours, address and contact details in `src/data/studio.ts`. The build generates the page HTML and sitemap from the same route data.
