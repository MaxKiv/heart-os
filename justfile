dev:
    npm run dev

build:
    npm run build

copy:
    rm -rf /var/www/heart_os/*
    cp -r dist/* /var/www/heart_os

deploy:
    systemctl stop nginx.service
    build
    copy
    systemctl start nginx.service
