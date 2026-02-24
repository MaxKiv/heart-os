build:
    npm run build

copy:
    rm -rf /var/www/heart_os/*
    cp dist/* /var/www/heart_os

dev:
    npm run dev
