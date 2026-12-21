<?php
// Shared response/session helpers; send.php includes this without issuing a token.
ini_set('display_errors', '0');

function comet_json($status, array $data)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store, max-age=0');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function comet_session()
{
    // Dedicated cookie name avoids collisions with generic PHP sessions.
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('COMET_FORM_SESSION');
    $path = str_replace('\\', '/', dirname(isset($_SERVER['SCRIPT_NAME']) ? $_SERVER['SCRIPT_NAME'] : '/api/token.php'));
    session_set_cookie_params(array(
        'lifetime' => 0,
        'path' => rtrim($path, '/') . '/',
        'secure' => !empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off',
        'httponly' => true,
        'samesite' => 'Lax'
    ));
    if (!session_start()) {
        throw new RuntimeException('session_start failed');
    }
}

if (!defined('COMET_FORM_INTERNAL')) {
    if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'GET') {
        header('Allow: GET');
        comet_json(405, array('ok' => false, 'errors' => array('_form' => 'この操作は許可されていません。')));
    }
    define('COMET_FORM_INTERNAL', true);
    $config = require __DIR__ . '/config.php';
    try {
        comet_session();
        $now = time();
        if (empty($_SESSION['comet_csrf']) || empty($_SESSION['comet_csrf_time']) || $now - $_SESSION['comet_csrf_time'] >= $config['token_ttl']) {
            $_SESSION['comet_csrf'] = bin2hex(random_bytes(32));
            $_SESSION['comet_csrf_time'] = $now;
        }
        comet_json(200, array('ok' => true, 'token' => $_SESSION['comet_csrf']));
    } catch (Throwable $e) {
        error_log('COMET form: token initialization failed');
        comet_json(500, array('ok' => false, 'errors' => array('_form' => '送信の準備に失敗しました。時間をおいてもう一度お試しください。')));
    }
}
