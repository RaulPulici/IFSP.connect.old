<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function responderErro(int $status, string $mensagem): never
{
    http_response_code($status);
    echo json_encode([
        'sucesso' => false,
        'mensagem' => $mensagem,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

function contarCaracteres(string $valor): int
{
    $total = preg_match_all('/./us', $valor);

    return $total === false ? PHP_INT_MAX : $total;
}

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
    responderErro(400, 'Corpo da requisição inválido.');
}

$nomeEntrada = $entrada['nome'] ?? null;
$emailEntrada = $entrada['email'] ?? null;

if (!is_string($nomeEntrada) || !is_string($emailEntrada)) {
    responderErro(422, 'Informe um nome e um e-mail válidos.');
}

$nome = trim($nomeEntrada);
$email = trim($emailEntrada);

if ($nome === '' || contarCaracteres($nome) > 120) {
    responderErro(422, 'Informe um nome válido.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || contarCaracteres($email) > 180) {
    responderErro(422, 'Informe um e-mail válido.');
}

$idadeEntrada = $entrada['idade'] ?? null;
$idade = null;

if ($idadeEntrada !== null && $idadeEntrada !== '') {
    if (!is_int($idadeEntrada) && !is_string($idadeEntrada)) {
        responderErro(422, 'Informe uma idade válida.');
    }

    $idade = filter_var($idadeEntrada, FILTER_VALIDATE_INT);
    if ($idade === false || $idade < 16 || $idade > 100) {
        responderErro(422, 'A idade deve estar entre 16 e 100 anos.');
    }
}

$dataEntrada = $entrada['data'] ?? null;
$data = null;

if ($dataEntrada !== null && $dataEntrada !== '') {
    if (!is_string($dataEntrada)) {
        responderErro(422, 'Informe uma data válida.');
    }

    $dataValidada = DateTimeImmutable::createFromFormat('!Y-m-d', $dataEntrada);
    $errosData = DateTimeImmutable::getLastErrors();
    $dataInvalida = $errosData !== false
        && ($errosData['warning_count'] > 0 || $errosData['error_count'] > 0);

    if (
        $dataValidada === false
        || $dataInvalida
        || $dataValidada->format('Y-m-d') !== $dataEntrada
    ) {
        responderErro(422, 'Informe uma data válida.');
    }

    $data = $dataValidada->format('Y-m-d');
}

$cursoEntrada = $entrada['curso_id'] ?? null;
$cursoId = null;

if ($cursoEntrada !== null && $cursoEntrada !== '') {
    if (!is_int($cursoEntrada) && !is_string($cursoEntrada)) {
        responderErro(422, 'Selecione um curso válido.');
    }

    $cursoId = filter_var($cursoEntrada, FILTER_VALIDATE_INT);
    if ($cursoId === false || $cursoId < 1) {
        responderErro(422, 'Selecione um curso válido.');
    }
}

$turnoEntrada = $entrada['turno'] ?? '';
if ($turnoEntrada !== null && !is_string($turnoEntrada)) {
    responderErro(422, 'Selecione um período válido.');
}
$turno = trim($turnoEntrada ?? '');

$sugestaoEntrada = $entrada['sugestao'] ?? '';
if ($sugestaoEntrada !== null && !is_string($sugestaoEntrada)) {
    responderErro(422, 'A sugestão informada é inválida.');
}
$sugestao = trim($sugestaoEntrada ?? '');

if (contarCaracteres($sugestao) > 5000) {
    responderErro(422, 'A sugestão deve ter no máximo 5000 caracteres.');
}

$interesses = $entrada['interesses'] ?? [];

if (!in_array($turno, ['', 'Manhã', 'Tarde', 'Noite'], true)) {
    responderErro(422, 'Período inválido.');
}

if (!is_array($interesses)) {
    responderErro(422, 'A lista de interesses é inválida.');
}

$interessesPermitidos = ['HTML', 'CSS', 'JavaScript'];
foreach ($interesses as $interesse) {
    if (!is_string($interesse) || !in_array($interesse, $interessesPermitidos, true)) {
        responderErro(422, 'A lista de interesses contém um valor inválido.');
    }
}
$interesses = array_values(array_unique($interesses));

try {
    $pdo->beginTransaction();

    if ($cursoId !== null) {
        $cursoStmt = $pdo->prepare('SELECT id FROM cursos WHERE id = :id');
        $cursoStmt->execute([':id' => $cursoId]);

        if (!$cursoStmt->fetch()) {
            $pdo->rollBack();
            responderErro(422, 'Curso inválido.');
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
        ':data_interesse' => $data,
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
} catch (PDOException $erro) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($erro->getMessage());
    http_response_code(500);
    echo json_encode([
        'sucesso' => false,
        'mensagem' => 'Não foi possível salvar o cadastro.',
    ], JSON_UNESCAPED_UNICODE);
}
