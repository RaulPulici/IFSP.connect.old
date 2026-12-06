<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo json_encode(['sucesso' => false, 'mensagem' => 'Método não permitido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$entrada = json_decode(file_get_contents('php://input'), true);
$nomeUsuario = is_array($entrada) ? trim((string) ($entrada['usuario'] ?? '')) : '';
$senha = is_array($entrada) ? (string) ($entrada['senha'] ?? '') : '';

if ($nomeUsuario === '' || strlen($nomeUsuario) > 50 || $senha === '' || strlen($senha) > 1024) {
    http_response_code(422);
    echo json_encode(['sucesso' => false, 'mensagem' => 'Informe usuário e senha válidos.'], JSON_UNESCAPED_UNICODE);
    exit;
}

require __DIR__ . '/database.php';
require __DIR__ . '/session.php';

try {
    $stmt = $pdo->prepare(
        'SELECT id, nome_usuario, senha_hash FROM usuarios WHERE nome_usuario = :nome_usuario LIMIT 1'
    );
    $stmt->execute([':nome_usuario' => $nomeUsuario]);
    $usuario = $stmt->fetch();
} catch (PDOException $erro) {
    error_log($erro->getMessage());
    http_response_code(500);
    echo json_encode(['sucesso' => false, 'mensagem' => 'Não foi possível autenticar neste momento.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!$usuario || !password_verify($senha, $usuario['senha_hash'])) {
    http_response_code(401);
    echo json_encode(['sucesso' => false, 'mensagem' => 'Usuário ou senha incorretos.'], JSON_UNESCAPED_UNICODE);
    exit;
}

iniciarSessao();
session_regenerate_id(true);
$_SESSION['usuario_id'] = (int) $usuario['id'];
$_SESSION['nome_usuario'] = $usuario['nome_usuario'];

try {
    $update = $pdo->prepare('UPDATE usuarios SET ultimo_login = CURRENT_TIMESTAMP WHERE id = :id');
    $update->execute([':id' => $usuario['id']]);
} catch (PDOException $erro) {
    error_log($erro->getMessage());
}

echo json_encode([
    'sucesso' => true,
    'mensagem' => 'Login realizado.',
], JSON_UNESCAPED_UNICODE);
