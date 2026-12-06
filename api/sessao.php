<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require __DIR__ . '/session.php';
iniciarSessao();

echo json_encode([
    'autenticado' => isset($_SESSION['usuario_id']),
    'usuario' => $_SESSION['nome_usuario'] ?? null,
], JSON_UNESCAPED_UNICODE);
