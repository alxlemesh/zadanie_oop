<?php
require __DIR__ . '/db.php';

// Deleting only works through a POST form, never through a plain link.
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $stmt = $pdo->prepare('DELETE FROM students WHERE id = ?');
    $stmt->execute([(int) ($_POST['id'] ?? 0)]);
}

header('Location: index.php');
exit;
