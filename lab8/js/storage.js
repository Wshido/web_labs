'use strict';

/*
  Работа с localStorage.

  В localStorage мы храним только идентификаторы выбранных блюд (их keyword).
  Этого достаточно, чтобы после перезагрузки страницы восстановить заказ:
  полные данные о блюдах всё равно загружаются с сервера.
*/

const ORDER_STORAGE_KEY = 'lanchtim_order';
const DEMO_ORDERS_STORAGE_KEY = 'lanchtim_demo_orders';

/*
  Возвращает массив keyword выбранных блюд.
  Если в localStorage ничего нет или данные повреждены, возвращает пустой массив.
*/
function getSavedOrder() {
  const savedData = localStorage.getItem(ORDER_STORAGE_KEY);

  if (savedData === null) {
    return [];
  }

  try {
    const keywords = JSON.parse(savedData);

    // Проверяем, что в localStorage действительно лежит массив
    if (Array.isArray(keywords)) {
      return keywords;
    }
  } catch (error) {
    console.error('Не удалось прочитать заказ из localStorage:', error);
  }

  return [];
}

/*
  Сохраняет выбранные блюда. В localStorage попадают только keyword,
  например: ["gazpacho", "pizza", "tea"].
*/
function saveOrder(selectedDishes) {
  const keywords = [];

  Object.keys(selectedDishes).forEach(function (category) {
    if (selectedDishes[category] !== null) {
      keywords.push(selectedDishes[category].keyword);
    }
  });

  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(keywords));
}

// Полностью удаляет сохранённый заказ (например, после успешного оформления)
function clearSavedOrder() {
  localStorage.removeItem(ORDER_STORAGE_KEY);
}

/* ---------------------------------------------------------
   Демо-режим: заказы, сохранённые в браузере
   Используется, пока не указан API_KEY.
   --------------------------------------------------------- */

function getDemoOrders() {
  const savedData = localStorage.getItem(DEMO_ORDERS_STORAGE_KEY);

  if (savedData === null) {
    return [];
  }

  try {
    const orders = JSON.parse(savedData);

    if (Array.isArray(orders)) {
      return orders;
    }
  } catch (error) {
    console.error('Не удалось прочитать демо-заказы:', error);
  }

  return [];
}

function saveDemoOrders(orders) {
  localStorage.setItem(DEMO_ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

// Добавляет новый заказ в демо-хранилище и возвращает его с присвоенным id
function addDemoOrder(order) {
  const orders = getDemoOrders();

  // id нового заказа на единицу больше максимального существующего
  const newId = orders.reduce(function (maxId, item) {
    return Math.max(maxId, Number(item.id) || 0);
  }, 0) + 1;

  const newOrder = Object.assign({}, order, {
    id: newId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  orders.push(newOrder);
  saveDemoOrders(orders);

  return newOrder;
}
