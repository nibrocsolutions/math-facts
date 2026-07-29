# Multi-arch friendly (amd64 + arm/v7 + arm64) for Raspberry Pi and servers.
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/

EXPOSE 8081

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8081/ >/dev/null || exit 1

CMD ["nginx", "-g", "daemon off;"]
