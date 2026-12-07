<?php
$dbHost = getenv('DB_HOST') ?: '127.0.0.1';
$dbPort = getenv('DB_PORT') ?: '3306';
$dbName = getenv('DB_NAME') ?: 'crud_app';
$dbUser = getenv('DB_USER') ?: 'crud';
$dbPass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : 'crud';

$pdo = new PDO(
    "mysql:host=$dbHost;port=$dbPort;dbname=$dbName;charset=utf8mb4",
    $dbUser,
    $dbPass,
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]
);

function e($value)
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}
function read_student(array $input)
{
    $student = [
        'name' => trim($input['name'] ?? ''),
        'email' => trim($input['email'] ?? ''),
        'group_name' => trim($input['group_name'] ?? ''),
    ];

    $errors = [];
    if ($student['name'] === '') {
        $errors[] = 'Name is required.';
    } elseif (mb_strlen($student['name']) > 100) {
        $errors[] = 'Name is too long (max 100 characters).';
    }
    if (!filter_var($student['email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Email is not valid.';
    } elseif (mb_strlen($student['email']) > 150) {
        $errors[] = 'Email is too long (max 150 characters).';
    }
    if (mb_strlen($student['group_name']) > 50) {
        $errors[] = 'Group is too long (max 50 characters).';
    }

    return [$student, $errors];
}
