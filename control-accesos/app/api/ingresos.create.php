<?php
declare(strict_types=1);

require_once __DIR__ . '/../lib/response.php';
require_once __DIR__ . '/../lib/validators.php';
require_once __DIR__ . '/../services/ingresos.service.php';

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) json_fail('JSON inválido', 400);

$missing = require_fields($input, ['nombre', 'apellido', 'cedula', 'tipo', 'fecha_hora']);
if ($missing) json_fail('Faltan campos obligatorios', 422, ['missing' => $missing]);

$id = ingresos_create($input);
json_ok(['id' => $id], 201);
