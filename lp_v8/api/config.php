<?php
// Direct HTTP access is also denied by .htaccess. No output / closing PHP tag.
if (!defined('COMET_FORM_INTERNAL')) {
    http_response_code(404);
    exit;
}

return array(
    'recipient' => 'contact@comet-event.com',
    'sender' => 'contact@comet-event.com',
    'sender_name' => '株式会社COMET',
    'notification_subject' => '【生前式LP】お問い合わせがありました',
    'reply_subject' => '【COMET】お問い合わせを受け付けました（生前式）',
    'timezone' => 'Asia/Tokyo',
    'token_ttl' => 1800,
    'rate_limit_seconds' => 60,
    // Prefer an absolute writable path OUTSIDE the public document root.
    // The bundled directory is denied by api/.rate-limit/.htaccess.
    'rate_limit_dir' => __DIR__ . '/.rate-limit',
    'reply_template' => <<<'TEXT'
{name} 様

この度は「生前式」についてお問い合わせいただき、誠にありがとうございます。
以下の内容で受け付けました。
面談日程のご案内は、担当より改めてご連絡いたします。

――――――――――――――――
お名前：{name}
メールアドレス：{email}
電話番号：{tel}
ご相談内容：
{message}
{simulation_block}
――――――――――――――――

※本メールはお問い合わせいただいた方へ自動でお送りしています。
※お心当たりのない場合は、お手数ですが本メールを破棄してください。

株式会社COMET
TEXT
);
