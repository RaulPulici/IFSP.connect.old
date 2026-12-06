<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/database.php';

fwrite(STDOUT, 'Nome de usuário: ');
$nomeUsuario = trim((string) fgets(STDIN));
if (!preg_match('/^[A-Za-z0-9._-]{3,50}$/', $nomeUsuario)) {
    fwrite(STDERR, "Use de 3 a 50 caracteres: letras, números, ponto, hífen ou sublinhado.\n");
    exit(1);
}

$senha = rtrim((string) fgets(STDIN), "\r\n");
if (strlen($senha) < 12 || strlen($senha) > 1024) {
    fwrite(STDERR, "A senha deve ter entre 12 e 1024 caracteres.\n");
    exit(1);
}

try {
    $stmt = $pdo->prepare(
        'INSERT INTO usuarios (nome_usuario, senha_hash) VALUES (:nome_usuario, :senha_hash)'
    );
    $stmt->execute([
        ':nome_usuario' => $nomeUsuario,
        ':senha_hash' => password_hash($senha, PASSWORD_DEFAULT),
    ]);
    fwrite(STDOUT, "Usuário criado.\n");
} catch (PDOException $erro) {
    error_log($erro->getMessage());
    fwrite(STDERR, "Não foi possível criar o usuário. O nome pode já estar cadastrado.\n");
    exit(1);
}
