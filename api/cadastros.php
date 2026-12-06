<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    echo json_encode([
        'sucesso' => false,
        'mensagem' => 'Método não permitido.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

require __DIR__ . '/database.php';

$entrada = json_decode(file_get_contents('php://input'), true);

if (!is_array($entrada)) {
    http_response_code(400);
    echo json_encode([
        'sucesso' => false,
        'mensagem' => 'Corpo da requisição inválido.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$nome = trim((string) ($entrada['nome'] ?? ''));
$email = trim((string) ($entrada['email'] ?? ''));
$idade = filter_var($entrada['idade'] ?? null, FILTER_VALIDATE_INT);
$data = trim((string) ($entrada['data'] ?? ''));
$cursoId = filter_var($entrada['curso_id'] ?? null, FILTER_VALIDATE_INT);
$turno = trim((string) ($entrada['turno'] ?? ''));
$sugestao = trim((string) ($entrada['sugestao'] ?? ''));
$interesses = $entrada['interesses'] ?? [];

if ($nome === '' || mb_strlen($nome) > 120) {
    http_response_code(422);
    echo json_encode(['sucesso' => false, 'mensagem' => 'Informe um nome válido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 180) {
    http_response_code(422);
    echo json_encode(['sucesso' => false, 'mensagem' => 'Informe um e-mail válido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($idade !== false && ($idade < 16 || $idade > 100)) {
    http_response_code(422);
    echo json_encode(['sucesso' => false, 'mensagem' => 'A idade deve estar entre 16 e 100 anos.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($idade === false) {
    $idade = null;
}

if ($cursoId === false) {
    $cursoId = null;
}

if (!in_array($turno, ['', 'Manhã', 'Tarde', 'Noite'], true)) {
    http_response_code(422);
    echo json_encode(['sucesso' => false, 'mensagem' => 'Período inválido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!is_array($interesses)) {
    $interesses = [];
}

$interesses = array_values(array_intersect(['HTML', 'CSS', 'JavaScript'], $interesses));

try {
    $pdo->beginTransaction();

    if ($cursoId !== null) {
        $cursoStmt = $pdo->prepare('SELECT id FROM cursos WHERE id = :id');
        $cursoStmt->execute([':id' => $cursoId]);

        if (!$cursoStmt->fetch()) {
            $pdo->rollBack();
            http_response_code(422);
            echo json_encode([
                'sucesso' => false,
                'mensagem' => 'Curso inválido.',
            ], JSON_UNESCAPED_UNICODE);
            exit;
        }
    }

    $sql = 'INSERT INTO cadastros
            (nome, email, idade, data_interesse, curso_id, turno, sugestao)
            VALUES (:nome, :email, :idade, :data_interesse, :curso_id, :turno, :sugestao)';
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':nome' => $nome,
        ':email' => $email,
        ':idade' => $idade,
        ':data_interesse' => $data !== '' ? $data : null,
        ':curso_id' => $cursoId,
        ':turno' => $turno !== '' ? $turno : null,
        ':sugestao' => $sugestao !== '' ? $sugestao : null,
    ]);

    $cadastroId = (int) $pdo->lastInsertId();

    if ($interesses !== []) {
        $interesseStmt = $pdo->prepare(
            'SELECT id FROM interesses WHERE nome = :nome'
        );
        $cadastroInteresseStmt = $pdo->prepare(
            'INSERT INTO cadastro_interesses (cadastro_id, interesse_id)
             VALUES (:cadastro_id, :interesse_id)'
        );

        foreach ($interesses as $interesse) {
            $interesseStmt->execute([':nome' => $interesse]);
            $interesseRegistro = $interesseStmt->fetch();

            if ($interesseRegistro) {
                $cadastroInteresseStmt->execute([
                    ':cadastro_id' => $cadastroId,
                    ':interesse_id' => (int) $interesseRegistro['id'],
                ]);
            }
        }
    }

    $pdo->commit();

    echo json_encode([
        'sucesso' => true,
        'mensagem' => 'Cadastro realizado com sucesso.',
        'id' => $cadastroId,
    ], JSON_UNESCAPED_UNICODE);
} catch (Throwable $erro) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        'sucesso' => false,
        'mensagem' => 'Não foi possível salvar o cadastro.',
    ], JSON_UNESCAPED_UNICODE);
}
