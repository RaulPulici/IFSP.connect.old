<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require __DIR__ . '/database.php';

try {
    $sql = 'SELECT id, sigla, nome, carga_horaria, modalidade, turno
            FROM cursos
            ORDER BY nome';
    $cursos = $pdo->query($sql)->fetchAll();

    echo json_encode([
        'sucesso' => true,
        'dados' => $cursos,
    ], JSON_UNESCAPED_UNICODE);
} catch (PDOException $erro) {
    error_log($erro->getMessage());
    http_response_code(500);
    echo json_encode([
        'sucesso' => false,
        'mensagem' => 'Não foi possível consultar os cursos.',
    ], JSON_UNESCAPED_UNICODE);
}
