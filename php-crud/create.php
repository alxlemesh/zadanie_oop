<?php
require __DIR__ . '/db.php';

$student = ['name' => '', 'email' => '', 'group_name' => ''];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    [$student, $errors] = read_student($_POST);

    if (!$errors) {
        $stmt = $pdo->prepare('INSERT INTO students (name, email, group_name) VALUES (?, ?, ?)');
        $stmt->execute([$student['name'], $student['email'], $student['group_name']]);
        header('Location: index.php');
        exit;
    }
}

$title = 'Add student';
require __DIR__ . '/form.php';
