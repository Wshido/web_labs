'use strict';

/*
  Функции для работы с заказами.

  Если API_KEY указан, запросы уходят на сервер.
  Если ключа нет, используются заказы из localStorage (демо-режим),
  чтобы страницу можно было проверить без доступа к API.
*/

// Формирует адрес запроса с ключом
function getOrdersUrl(path) {
  const url = ORDERS_API_URL + path;
  const separator = url.indexOf('?') === -1 ? '?' : '&';

  return url + separator + 'api_key=' + encodeURIComponent(API_KEY);
}

// Загружает список заказов
async function loadOrders() {
  if (API_KEY === '') {
    return getDemoOrders();
  }

  const response = await fetch(getOrdersUrl(''));

  if (!response.ok) {
    throw new Error('Не удалось загрузить заказы (код ' + response.status + ')');
  }

  return response.json();
}

// Изменяет заказ
async function updateOrderOnServer(orderId, updatedFields) {
  if (API_KEY === '') {
    const orders = getDemoOrders();
    const orderIndex = orders.findIndex(function (order) {
      return Number(order.id) === Number(orderId);
    });

    if (orderIndex === -1) {
      throw new Error('Заказ не найден');
    }

    orders[orderIndex] = Object.assign({}, orders[orderIndex], updatedFields, {
      updated_at: new Date().toISOString()
    });

    saveDemoOrders(orders);

    return orders[orderIndex];
  }

  const response = await fetch(getOrdersUrl('/' + orderId), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updatedFields)
  });

  const result = await response.json().catch(function () {
    return null;
  });

  if (!response.ok) {
    const message = result && result.error ? result.error : 'Ошибка сервера';
    throw new Error(message);
  }

  return result;
}

// Удаляет заказ
async function deleteOrderOnServer(orderId) {
  if (API_KEY === '') {
    const orders = getDemoOrders();
    const filteredOrders = orders.filter(function (order) {
      return Number(order.id) !== Number(orderId);
    });

    if (filteredOrders.length === orders.length) {
      throw new Error('Заказ не найден');
    }

    saveDemoOrders(filteredOrders);

    return true;
  }

  const response = await fetch(getOrdersUrl('/' + orderId), {
    method: 'DELETE'
  });

  const result = await response.json().catch(function () {
    return null;
  });

  if (!response.ok) {
    const message = result && result.error ? result.error : 'Ошибка сервера';
    throw new Error(message);
  }

  return result;
}
