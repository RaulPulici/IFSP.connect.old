<?php

declare(strict_types=1);

function carregarEnv(string $diretorio): array
{
    $arquivo = $diretorio . DIRECTORY_SEPARATOR . '.env';

    if (!is_readable($arquivo)) {
        return [];
    }

    $variaveis = [];

    foreach (file($arquivo, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $linha) {
        $linha = trim($linha);
        if ($linha === '' || str_starts_with($linha, '#') || !str_contains($linha, '=')) {
            continue;
        }

        [$chave, $valor] = explode('=', $linha, 2);
        $variaveis[trim($chave)] = trim($valor);
    }

    return $variaveis;
}

$env = carregarEnv(dirname(__DIR__));

$host = $env['DB_HOST'] ?? getenv('DB_HOST') ?: '127.0.0.1';
$port = $env['DB_PORT'] ?? getenv('DB_PORT') ?: '3306';
$database = $env['DB_NAME'] ?? getenv('DB_NAME') ?: 'ifsp_connect';
$user = $env['DB_USER'] ?? getenv('DB_USER') ?: 'root';
$password = $env['DB_PASSWORD'] ?? getenv('DB_PASSWORD') ?: '';

$dsn = "mysql:host={$host};port={$port};dbname={$database};charset=utf8mb4";

try {
    $pdo = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (PDOException $erro) {
    error_log($erro->getMessage());
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'sucesso' => false,
        'mensagem' => 'Não foi possível conectar ao banco de dados.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
