<?php
require __DIR__ . '/db.php';

$students = $pdo->query('SELECT * FROM students ORDER BY id')->fetchAll();

$title = 'Students';
require __DIR__ . '/header.php';
?>
<p><a href="create.php">Add student</a></p>

<?php if (!$students): ?>
    <p>No students yet.</p>
<?php else: ?>
    <table>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Group</th>
            <th>Created</th>
            <th>Actions</th>
        </tr>
        <?php foreach ($students as $s): ?>
            <tr>
                <td><?= e($s['id']) ?></td>
                <td><?= e($s['name']) ?></td>
                <td><?= e($s['email']) ?></td>
                <td><?= e($s['group_name']) ?></td>
                <td><?= e($s['created_at']) ?></td>
                <td>
                    <a href="edit.php?id=<?= e($s['id']) ?>">Edit</a>
                    <form class="inline" method="post" action="delete.php"
                          onsubmit="return confirm('Delete this student?');">
                        <input type="hidden" name="id" value="<?= e($s['id']) ?>">
                        <button type="submit">Delete</button>
                    </form>
                </td>
            </tr>
        <?php endforeach; ?>
    </table>
<?php endif; ?>
<?php require __DIR__ . '/footer.php'; ?>
