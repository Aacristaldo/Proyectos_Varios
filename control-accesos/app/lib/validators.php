<?php
declare(strict_types=1);

function require_fields(array $input, array $fields): array {
  $missing = [];
  foreach ($fields as $f) {
    if (!isset($input[$f]) || trim((string)$input[$f]) === '') $missing[] = $f;
  }
  return $missing;
}
