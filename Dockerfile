# Marmara Deprem ve Zemin — statik site (nginx)
# Cloud Run, Render, Railway, Fly.io, Hugging Face Spaces vb. ile çalışır.
FROM nginx:1.27-alpine
ENV PORT=8080
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY index.html manifest.webmanifest sw.js README.md *.png /usr/share/nginx/html/
EXPOSE 8080
