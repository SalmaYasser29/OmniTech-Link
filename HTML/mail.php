<?php
header('Content-Type: application/json; charset=UTF-8');

// ============================================================
// CONFIGURATION — Update these with your Hostinger domain emails
// ============================================================
$siteName  = 'OmniTech-Link';
$recipient = 'yasalma850@gmail.com';     // Email where you receive contact messages
$fromEmail = 'noreply@yourdomain.com';  // Must be an email created on your Hostinger domain
// ============================================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['status' => 'error', 'message' => 'Method not allowed.']);
    exit;
}

// Optional honeypot anti-spam field (if a bot fills a hidden "website" field, silently ignore)
if (!empty($_POST['website'])) {
    http_response_code(200);
    echo json_encode(['status' => 'success']);
    exit;
}

// Retrieve and sanitize inputs
$rawName  = isset($_POST['visitor_name'])  ? trim($_POST['visitor_name'])  : '';
$rawEmail = isset($_POST['visitor_email']) ? trim($_POST['visitor_email']) : '';
$rawMsg   = isset($_POST['visitor_msg'])   ? trim($_POST['visitor_msg'])   : '';

// Prevent header injection by removing CR/LF from single-line fields
$name  = str_replace(["\r", "\n"], ' ', $rawName);
$email = str_replace(["\r", "\n"], '', $rawEmail);

// Validate required fields
if ($name === '' || $rawMsg === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Please fill in your name and message.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Please enter a valid email address.']);
    exit;
}

// Build safe HTML email body
$safeName  = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safeEmail = htmlspecialchars($email, ENT_QUOTES, 'UTF-8');
$safeMsg   = nl2br(htmlspecialchars($rawMsg, ENT_QUOTES, 'UTF-8'));

$subject = "New Contact Message from {$siteName}";
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$body = "
<!DOCTYPE html>
<html lang=\"en\">
<head><meta charset=\"UTF-8\"></head>
<body style=\"font-family: Arial, sans-serif; color: #222; line-height: 1.6;\">
  <h2 style=\"margin-bottom: 12px;\">New message from {$siteName}</h2>
  <p style=\"margin: 4px 0;\"><strong>Name:</strong> {$safeName}</p>
  <p style=\"margin: 4px 0;\"><strong>Email:</strong> {$safeEmail}</p>
  <hr style=\"border: none; border-top: 1px solid #ddd; margin: 16px 0;\">
  <p style=\"margin: 4px 0;\"><strong>Message:</strong></p>
  <p style=\"margin: 4px 0;\">{$safeMsg}</p>
</body>
</html>
";

// Build headers (From must match your Hostinger domain to pass SPF/DMARC)
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    "From: {$siteName} <{$fromEmail}>",
    "Reply-To: {$email}",
    'X-Mailer: PHP/' . phpversion(),
];

$sent = mail($recipient, $encodedSubject, $body, implode("\r\n", $headers));

if ($sent) {
    http_response_code(200);
    echo json_encode(['status' => 'success', 'message' => 'Message sent successfully.']);
} else {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Failed to send message. Please try again later.']);
}
