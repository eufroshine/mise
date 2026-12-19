FROM serversideup/php:8.5-fpm-nginx

# AUTORUN: saat container start menjalankan storage:link, migrate --force, dan optimize
ENV PHP_OPCACHE_ENABLE=1 \
    AUTORUN_ENABLED=true

# intl dibutuhkan Filament. Hapus 3 baris ini jika Filament sudah di-uninstall.
USER root
RUN install-php-extensions intl
USER www-data

COPY --chown=www-data:www-data . /var/www/html

# --no-scripts: script bawaan (mis. Filament) tidak dijalankan saat build karena belum ada database
RUN composer install --no-dev --no-interaction --prefer-dist --no-scripts \
    && composer dump-autoload --optimize --no-dev --no-scripts \
    && php artisan package:discover --ansi
