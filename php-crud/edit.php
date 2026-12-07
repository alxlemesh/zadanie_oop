<?php
require __DIR__ . '/db.php';

$id = (int) ($_GET['id'] ?? 0);

$stmt = $pdo->prepare('SELECT * FROM students WHERE id = ?');
$stmt->execute([$id]);
$student = $stmt->fetch();

if (!$student) {
    http_response_code(404);
    exit('Student not found.');
}

$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    [$student, $errors] = read_student($_POST);

    if (!$errors) {
        $stmt = $pdo->prepare('UPDATE students SET name = ?, email = ?, group_name = ? WHERE id = ?');
        $stmt->execute([$student['name'], $student['email'], $student['group_name'], $id]);
        header('Location: index.php');
        exit;
    }
}

$title = 'Edit student';
require __DIR__ . '/form.php';
