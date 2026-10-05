dev:
    npm run dev

build:
    npm run build

copy:
    rm -rf /var/www/heart_os/*
    cp -r dist/* /var/www/heart_os

deploy:
    systemctl stop nginx.service
    just --justfile {{ justfile() }} build
    just --justfile {{ justfile() }} copy
    systemctl start nginx.service

copy-heart-os:
    rsync -av --exclude 'node_modules' --exclude '.git' --exclude '.direnv' ./ root@192.168.0.4:/root/heart_os
