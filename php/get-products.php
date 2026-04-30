<?php

header('Content-Type: application/json');

require_once __DIR__ . '/db.php';

try {
    $statement = $pdo->query(
        'SELECT id, name, description, price, category, image_url
         FROM products
         WHERE is_available = 1
         ORDER BY id ASC'
    );

    echo json_encode([
        'success' => true,
        'products' => $statement->fetchAll(),
    ]);
} catch (PDOException $exception) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Unable to load products',
    ]);
}
