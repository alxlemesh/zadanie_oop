<?php
require __DIR__ . '/header.php';
?>
<?php if ($errors): ?>
    <ul class="errors">
        <?php foreach ($errors as $error): ?>
            <li><?= e($error) ?></li>
        <?php endforeach; ?>
    </ul>
<?php endif; ?>

<form method="post">
    <p>
        <label for="name">Name</label><br>
        <input type="text" id="name" name="name" maxlength="100" required
               value="<?= e($student['name']) ?>">
    </p>
    <p>
        <label for="email">Email</label><br>
        <input type="email" id="email" name="email" maxlength="150" required
               value="<?= e($student['email']) ?>">
    </p>
    <p>
        <label for="group_name">Group</label><br>
        <input type="text" id="group_name" name="group_name" maxlength="50"
               value="<?= e($student['group_name']) ?>">
    </p>
    <p>
        <button type="submit">Save</button>
        <a href="index.php">Cancel</a>
    </p>
</form>
<?php require __DIR__ . '/footer.php'; ?>
