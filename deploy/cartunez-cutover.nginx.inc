# Include inside the existing HTTPS server block for cartunez.in.
# Replace any existing locations with identical matches.
# Keep its existing HTTPS configuration and the portfolio fallback during validation.

location = / {
    proxy_pass http://127.0.0.1:4180;
    proxy_cache off;
}

location ^~ /storefront/ {
    proxy_pass http://127.0.0.1:4180;
}

location ~ ^/(?:shop/?|services(?:/[a-z0-9-]+)?/?|visit/?|enquire/?|robots\.txt|sitemap\.xml)$ {
    proxy_pass http://127.0.0.1:4180;
    proxy_cache off;
    proxy_intercept_errors off;
}

location = /graphql {
    proxy_pass http://127.0.0.1:4180;
    proxy_cache off;
    proxy_next_upstream off;
    proxy_intercept_errors off;
}
