<?php
declare(strict_types=1);

require_once __DIR__ . '/../lib/response.php';
require_once __DIR__ . '/../services/ingresos.service.php';

$filters = [
  'empresa' => $_GET['empresa'] ?? null,
  'area' => $_GET['area'] ?? null,
];

$rows = ingresos_list_en_planta($filters);
json_ok(['rows' => $rows]);
    