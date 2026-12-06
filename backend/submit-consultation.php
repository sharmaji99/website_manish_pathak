<?php

declare(strict_types=1);

require_once __DIR__ . '/../config/db.php';

const MAX_BODY_BYTES = 8192;
const RATE_LIMIT_PER_MINUTE = 3;
const RATE_LIMIT_PER_HOUR = 10;

function respond(int $status, bool $ok, string $message): never
{
    http_response_code($status);
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

/** Normalise an Indian mobile number: strip formatting, +91 and leading 0. */
function normalizeMobile(string $value): string
{
    $digits = preg_replace('/\D+/', '', $value) ?? '';
    if (strlen($digits) === 12 && str_starts_with($digits, '91')) {
        $digits = substr($digits, 2);
    } elseif (strlen($digits) === 11 && str_starts_with($digits, '0')) {
        $digits = substr($digits, 1);
    }
    return $digits;
}

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, false, 'Method not allowed.');
}

// Same-origin check: browsers send Origin on cross-site POSTs.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = (string)parse_url($origin, PHP_URL_HOST);
    $allowed = array_filter(array_map('trim', explode(',', (string)ALLOWED_HOSTS)));
    $requestHost = preg_replace('/:\d+$/', '', (string)($_SERVER['HTTP_HOST'] ?? ''));
    $sameHost = strcasecmp($originHost, $requestHost) === 0;
    if (!$sameHost && !in_array(strtolower($originHost), array_map('strtolower', $allowed), true)) {
        respond(403, false, 'Forbidden.');
    }
}

$length = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($length > MAX_BODY_BYTES) {
    respond(413, false, 'Request too large.');
}

$rawBody = file_get_contents('php://input', false, null, 0, MAX_BODY_BYTES + 1);
if ($rawBody === false || strlen($rawBody) > MAX_BODY_BYTES) {
    respond(413, false, 'Request too large.');
}

$payload = json_decode($rawBody, true);
if (!is_array($payload)) {
    $payload = $_POST;
}

// Honeypot: bots fill hidden fields. Pretend success so they do not retry.
if (trim((string)($payload['website'] ?? '')) !== '') {
    respond(201, true, 'Consultation submitted successfully.');
}

$fullName = trim((string)($payload['name'] ?? $payload['full_name'] ?? ''));
$fullName = preg_replace('/\s+/u', ' ', $fullName) ?? $fullName;
$mobileNumber = normalizeMobile((string)($payload['phone'] ?? $payload['mobile_number'] ?? ''));
$requirement = trim((string)($payload['message'] ?? $payload['requirement'] ?? ''));

if ($fullName === '' || mb_strlen($fullName) > 120 || preg_match('/[\x00-\x1F\x7F]/', $fullName)) {
    respond(422, false, 'Please enter a valid full name.');
}
if (!preg_match('/^[6-9][0-9]{9}$/', $mobileNumber)) {
    respond(422, false, 'Please enter a valid mobile number.');
}
if ($requirement === '' || mb_strlen($requirement) > 2000) {
    respond(422, false, 'Please enter your requirement.');
}
// Strip control characters except newlines/tabs.
$requirement = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $requirement) ?? $requirement;

$ipHash = hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? ''), (string)IP_HASH_SALT);

try {
    $pdo = getDbConnection();
    $hasIpColumn = true;

    // Rate limiting (needs sql/002_add_ip_hash.sql; skipped gracefully if not applied yet).
    try {
        $stmt = $pdo->prepare(
            'SELECT SUM(created_at >= (NOW() - INTERVAL 1 MINUTE)) AS m, COUNT(*) AS h
             FROM consultations WHERE ip_hash = :ip AND created_at >= (NOW() - INTERVAL 1 HOUR)'
        );
        $stmt->execute([':ip' => $ipHash]);
        $row = $stmt->fetch() ?: ['m' => 0, 'h' => 0];
        if ((int)$row['m'] >= RATE_LIMIT_PER_MINUTE || (int)$row['h'] >= RATE_LIMIT_PER_HOUR) {
            header('Retry-After: 60');
            respond(429, false, 'Too many requests. Please try again shortly.');
        }
    } catch (PDOException $e) {
        if ($e->getCode() !== '42S22') {
            throw $e;
        }
        $hasIpColumn = false;
    }

    if ($hasIpColumn) {
        $stmt = $pdo->prepare(
            'INSERT INTO consultations (full_name, mobile_number, requirement, ip_hash)
             VALUES (:full_name, :mobile_number, :requirement, :ip_hash)'
        );
        $stmt->bindValue(':ip_hash', $ipHash);
    } else {
        $stmt = $pdo->prepare(
            'INSERT INTO consultations (full_name, mobile_number, requirement)
             VALUES (:full_name, :mobile_number, :requirement)'
        );
    }
    $stmt->bindValue(':full_name', $fullName);
    $stmt->bindValue(':mobile_number', $mobileNumber);
    $stmt->bindValue(':requirement', $requirement);
    $stmt->execute();

    respond(201, true, 'Consultation submitted successfully.');
} catch (Throwable $exception) {
    error_log('[submit-consultation] ' . $exception->getMessage());
    respond(500, false, 'Unable to submit right now. Please try again later.');
}
