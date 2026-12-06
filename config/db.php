<?php

declare(strict_types=1);

/*
 * Database settings. Server-side only.
 *
 * Do NOT put real credentials in this tracked file. Copy config/config.local.php.example
 * to config/config.local.php on the server and fill in the real values there
 * (config.local.php is git-ignored). Real environment variables also work.
 */
if (is_file(__DIR__ . '/config.local.php')) {
    require __DIR__ . '/config.local.php';
}

$env = static fn (string $key, string $default): string => (string)(getenv($key) !== false ? getenv($key) : $default);

defined('DB_HOST') || define('DB_HOST', $env('DB_HOST', 'localhost'));
defined('DB_PORT') || define('DB_PORT', (int)$env('DB_PORT', '3306'));
defined('DB_NAME') || define('DB_NAME', $env('DB_NAME', 'your_database_name'));
defined('DB_USER') || define('DB_USER', $env('DB_USER', 'your_database_user'));
defined('DB_PASS') || define('DB_PASS', $env('DB_PASS', 'your_database_password'));
// Secret used to hash visitor IPs for rate limiting. Set a long random value in config.local.php.
defined('IP_HASH_SALT') || define('IP_HASH_SALT', $env('IP_HASH_SALT', 'change-me'));
// Optional: set to your site origin (e.g. https://baglamukhisevastay.online) to restrict form posts to it.
defined('ALLOWED_HOSTS') || define('ALLOWED_HOSTS', $env('ALLOWED_HOSTS', ''));

function getDbConnection(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);

    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 5,
    ]);

    return $pdo;
}
