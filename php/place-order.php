<?php

header('Content-Type: application/json');

require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Only POST requests are allowed',
    ]);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);

if (!is_array($input)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request body',
    ]);
    exit;
}

$customerName = trim($input['customer_name'] ?? '');
$customerPhone = trim($input['customer_phone'] ?? '');
$customerEmail = trim($input['customer_email'] ?? '');
$items = $input['items'] ?? [];

if ($customerName === '' || $customerPhone === '' || !is_array($items) || count($items) === 0) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Name, phone, and cart items are required',
    ]);
    exit;
}

try {
    $pdo->beginTransaction();

    $productIds = array_values(array_unique(array_map(
        fn ($item) => (int) ($item['id'] ?? 0),
        $items
    )));
    $productIds = array_values(array_filter($productIds, fn ($id) => $id > 0));

    if (count($productIds) === 0) {
        throw new RuntimeException('No valid products in cart');
    }

    $placeholders = implode(',', array_fill(0, count($productIds), '?'));
    $productStatement = $pdo->prepare(
        "SELECT id, name, price FROM products WHERE is_available = 1 AND id IN ($placeholders)"
    );
    $productStatement->execute($productIds);

    $productsById = [];
    foreach ($productStatement->fetchAll() as $product) {
        $productsById[(int) $product['id']] = $product;
    }

    $orderItems = [];
    $totalAmount = 0;

    foreach ($items as $item) {
        $productId = (int) ($item['id'] ?? 0);
        $quantity = (int) ($item['quantity'] ?? 0);

        if ($quantity < 1 || !isset($productsById[$productId])) {
            continue;
        }

        $product = $productsById[$productId];
        $priceEach = (float) $product['price'];
        $totalAmount += $priceEach * $quantity;

        $orderItems[] = [
            'product_id' => $productId,
            'quantity' => $quantity,
            'price_each' => $priceEach,
        ];
    }

    if (count($orderItems) === 0) {
        throw new RuntimeException('No available products in cart');
    }

    $orderStatement = $pdo->prepare(
        'INSERT INTO orders (customer_name, customer_phone, customer_email, total_amount)
         VALUES (?, ?, ?, ?)'
    );
    $orderStatement->execute([
        $customerName,
        $customerPhone,
        $customerEmail !== '' ? $customerEmail : null,
        $totalAmount,
    ]);

    $orderId = (int) $pdo->lastInsertId();

    $itemStatement = $pdo->prepare(
        'INSERT INTO order_items (order_id, product_id, quantity, price_each)
         VALUES (?, ?, ?, ?)'
    );

    foreach ($orderItems as $orderItem) {
        $itemStatement->execute([
            $orderId,
            $orderItem['product_id'],
            $orderItem['quantity'],
            $orderItem['price_each'],
        ]);
    }

    $pdo->commit();

    echo json_encode([
        'success' => true,
        'message' => 'Order placed successfully',
        'order_id' => $orderId,
        'total_amount' => number_format($totalAmount, 2, '.', ''),
    ]);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Unable to place order',
    ]);
}
