<?php
define('COMET_FORM_INTERNAL', true);
require __DIR__ . '/token.php';
$config = require __DIR__ . '/config.php';

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    comet_json(405, array('ok' => false, 'errors' => array('_form' => '送信にはPOSTを使用してください。')));
}
if (isset($_SERVER['CONTENT_LENGTH']) && (int) $_SERVER['CONTENT_LENGTH'] > 65536) {
    comet_json(413, array('ok' => false, 'errors' => array('_form' => '送信内容が大きすぎます。入力内容を短くしてください。')));
}
// Silently accept bot submissions without starting a session or sending mail.
if (isset($_POST['website']) && (!is_string($_POST['website']) || trim($_POST['website']) !== '')) {
    comet_json(200, array('ok' => true));
}

try {
    if (!extension_loaded('mbstring') || !function_exists('mb_send_mail')) {
        throw new RuntimeException('mbstring unavailable');
    }
    comet_session();
    $csrf = isset($_POST['csrf_token']) && is_string($_POST['csrf_token']) ? $_POST['csrf_token'] : '';
    if (empty($_SESSION['comet_csrf']) || empty($_SESSION['comet_csrf_time']) ||
        time() - $_SESSION['comet_csrf_time'] >= $config['token_ttl'] ||
        !hash_equals($_SESSION['comet_csrf'], $csrf)) {
        comet_json(403, array('ok' => false, 'errors' => array('_form' => '送信の有効期限が切れたか、確認情報が一致しません。もう一度送信してください。')));
    }

    $fields = array('name' => 100, 'email' => 254, 'tel' => 20, 'message' => 3000, 'sim_result' => 5000);
    $labels = array('name' => 'お名前', 'email' => 'メールアドレス', 'tel' => '電話番号', 'message' => 'ご相談内容', 'sim_result' => 'シミュレーション結果');
    $data = array();
    $errors = array();
    foreach ($fields as $key => $limit) {
        $value = isset($_POST[$key]) ? $_POST[$key] : '';
        if (!is_string($value) || !mb_check_encoding($value, 'UTF-8') || strpos($value, "\0") !== false) {
            $errors[$key] = $labels[$key] . 'の入力内容を確認してください。';
            $data[$key] = '';
            continue;
        }
        // Check untrimmed input so whitespace cannot bypass the character limits.
        if (mb_strlen($value, 'UTF-8') > $limit) {
            $errors[$key] = $labels[$key] . 'は' . $limit . '字以内でご入力ください。';
        }
        $data[$key] = trim(str_replace(array("\r\n", "\r"), "\n", $value));
    }
    if ($data['name'] === '' && !isset($errors['name'])) {
        $errors['name'] = 'お名前をご入力ください。';
    } elseif (preg_match('/[\r\n\x00-\x1F\x7F]/', $data['name'])) {
        $errors['name'] = 'お名前には改行や制御文字を使用できません。';
    }
    if ($data['email'] === '' && !isset($errors['email'])) {
        $errors['email'] = 'メールアドレスをご入力ください。';
    } elseif (preg_match('/[\r\n\x00-\x20\x7F]/', $data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = '正しい形式のメールアドレスをご入力ください。';
    }
    if ($data['tel'] !== '' && !preg_match('/\A[0-9+() \-]+\z/D', $data['tel'])) {
        $errors['tel'] = '電話番号は数字・ハイフン・空白・括弧・プラス記号でご入力ください。';
    }
    if (!isset($_POST['privacy_agreed']) || !is_string($_POST['privacy_agreed']) || !in_array($_POST['privacy_agreed'], array('on', '1'), true)) {
        $errors['privacy_agreed'] = 'プライバシーポリシーへの同意が必要です。';
    }
    if ($errors) {
        comet_json(422, array('ok' => false, 'errors' => $errors));
    }

    // Only server-provided REMOTE_ADDR is used; untrusted forwarded headers are ignored.
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
    if (!filter_var($ip, FILTER_VALIDATE_IP)) {
        throw new RuntimeException('REMOTE_ADDR unavailable');
    }
    $directory = $config['rate_limit_dir'];
    // FTP clients may skip dot-directories on upload; recreate it (with its deny rule) if missing.
    if (!is_dir($directory) && @mkdir($directory, 0700, true)) {
        @file_put_contents($directory . '/.htaccess', "Require all denied\n");
    }
    if (!is_dir($directory) || !is_writable($directory)) {
        throw new RuntimeException('rate directory unavailable');
    }
    $rate = fopen($directory . '/' . hash('sha256', $ip) . '.json', 'c+');
    if ($rate === false || !flock($rate, LOCK_EX)) {
        throw new RuntimeException('rate lock unavailable');
    }
    // Lock spans timestamp update and both mail attempts, including concurrent sessions.
    $last = trim(stream_get_contents($rate));
    if ($last !== '' && !preg_match('/\A[0-9]+\z/D', $last)) {
        throw new RuntimeException('rate record invalid');
    }
    $now = time();
    $wait = $config['rate_limit_seconds'] - ($now - (int) $last);
    if ($last !== '' && $wait > 0) {
        header('Retry-After: ' . $wait);
        comet_json(429, array('ok' => false, 'errors' => array('_form' => '続けて送信する場合は、60秒以上お待ちください。')));
    }
    rewind($rate);
    $stamp = (string) $now;
    if (!ftruncate($rate, 0) || fwrite($rate, $stamp) !== strlen($stamp) || !fflush($rate)) {
        throw new RuntimeException('rate record write failed');
    }

    mb_language('uni');
    mb_internal_encoding('UTF-8');
    foreach (array('sender', 'recipient') as $key) {
        if (!is_string($config[$key]) || !filter_var($config[$key], FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n\x00-\x20\x7F]/', $config[$key])) {
            throw new RuntimeException('invalid configured address');
        }
    }
    // Header values are single-line; user text is never used in a subject or From.
    $senderName = str_replace(array("\r", "\n", "\0"), '', $config['sender_name']);
    $from = mb_encode_mimeheader($senderName, 'UTF-8', 'B', "\r\n") . ' <' . $config['sender'] . '>';
    $headers = 'From: ' . $from . "\r\n" . 'Reply-To: ' . str_replace(array("\r", "\n"), '', $data['email']);
    $envelope = '-f' . escapeshellarg($config['sender']);
    $date = (new DateTimeImmutable('now', new DateTimeZone($config['timezone'])))->format('Y-m-d H:i:s T');
    $tel = $data['tel'] === '' ? '（未入力）' : $data['tel'];
    $message = $data['message'] === '' ? '（未入力）' : $data['message'];
    $simulation = $data['sim_result'] === '' ? '' : "\nシミュレーション結果：\n" . $data['sim_result'];
    $ua = isset($_SERVER['HTTP_USER_AGENT']) ? $_SERVER['HTTP_USER_AGENT'] : '（未入力）';
    $ua = mb_substr(str_replace(array("\r", "\n", "\0"), ' ', $ua), 0, 1000, 'UTF-8');
    $notification = "お名前：{$data['name']}\nメールアドレス：{$data['email']}\n電話番号：{$tel}\nご相談内容：\n{$message}\n"
        . ($simulation === '' ? "\nシミュレーション結果：（未入力）" : $simulation)
        . "\n\nプライバシーポリシー同意：同意済み\n送信日時：{$date}\n送信元IP：{$ip}\nUser-Agent：{$ua}\n";
    $subject = str_replace(array("\r", "\n", "\0"), '', $config['notification_subject']);
    if (!mb_send_mail($config['recipient'], $subject, $notification, $headers, $envelope)) {
        error_log('COMET form: notification mail rejected');
        comet_json(502, array('ok' => false, 'errors' => array('_form' => '送信できませんでした。60秒以上おいてもう一度お試しください。')));
    }
    $reply = strtr($config['reply_template'], array(
        '{name}' => $data['name'], '{email}' => $data['email'], '{tel}' => $tel,
        '{message}' => $message, '{simulation_block}' => $simulation
    ));
    $replyHeaders = 'From: ' . $from . "\r\n" . 'Reply-To: ' . $config['sender'];
    $replySubject = str_replace(array("\r", "\n", "\0"), '', $config['reply_subject']);
    $replied = mb_send_mail($data['email'], $replySubject, $reply, $replyHeaders, $envelope);
    unset($_SESSION['comet_csrf'], $_SESSION['comet_csrf_time']);
    if (!$replied) {
        error_log('COMET form: auto-reply mail rejected after notification accepted');
        comet_json(502, array('ok' => false, 'errors' => array('_form' => 'お問い合わせは受け付けましたが、受付完了メールを送信できませんでした。再送信はせず、担当からの連絡をお待ちください。')));
    }
    comet_json(200, array('ok' => true));
} catch (Throwable $e) {
    // Do not expose paths, session data or submitted personal data in JSON or logs.
    error_log('COMET form: server processing failed');
    comet_json(500, array('ok' => false, 'errors' => array('_form' => '送信処理でエラーが発生しました。時間をおいてもう一度お試しください。')));
}
