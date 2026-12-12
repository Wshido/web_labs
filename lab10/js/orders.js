'use strict';

/*
  Скрипт страницы «Мои заказы».

  Что делает скрипт:
  1) загружает заказы (с сервера или из демо-хранилища);
  2) выводит их списком, начиная с самого нового;
  3) открывает модальные окна «Подробнее», «Редактирование» и «Удаление»;
  4) отправляет изменения на сервер и обновляет список.
*/

// Категории блюд и названия полей с id в заказе
const categories = [
  { key: 'soup', title: 'Суп' },
  { key: 'main_course', title: 'Главное блюдо' },
  { key: 'salad', title: 'Салат или стартер' },
  { key: 'drink', title: 'Напиток' },
  { key: 'dessert', title: 'Десерт' }
];

// Данные страницы
let orders = [];
let dishes = [];

// Быстрый поиск блюда по id (ключ храним строкой)
let dishesById = new Map();

// id заказа, который сейчас редактируется или удаляется
let editingOrderId = null;
let deletingOrderId = null;

// Элементы страницы
const ordersList = document.querySelector('#orders-list');
const ordersEmpty = document.querySelector('#orders-empty');

// Модальные окна
const detailsModal = document.querySelector('#details-modal');
const detailsBody = document.querySelector('#details-body');
const editModal = document.querySelector('#edit-modal');
const editForm = document.querySelector('#edit-form');
const deleteModal = document.querySelector('#delete-modal');
const confirmDeleteButton = document.querySelector('#confirm-delete');

// Поля формы редактирования
const editName = document.querySelector('#edit-name');
const editEmail = document.querySelector('#edit-email');
const editPhone = document.querySelector('#edit-phone');
const editAddress = document.querySelector('#edit-address');
const editTime = document.querySelector('#edit-time');
const editComment = document.querySelector('#edit-comment');
const editDeliveryRadios = document.querySelectorAll('input[name="delivery_type"]');

/* ---------------------------------------------------------
   Вспомогательные функции
   --------------------------------------------------------- */

// Защита от вставки HTML-тегов в данные, которые ввёл пользователь
function escapeHtml(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Форматирует дату в понятный вид: «11 декабря 2026 г., 14:30»
function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Дата не указана';
  }

  return date.toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Возвращает блюдо заказа по названию категории
function getOrderDish(order, categoryKey) {
  const dishId = order[categoryKey + '_id'];

  if (dishId === undefined || dishId === null) {
    return null;
  }

  return dishesById.get(String(dishId)) || null;
}

// Возвращает массив блюд, которые есть в заказе
function getOrderDishes(order) {
  return categories
    .map(function (category) {
      return getOrderDish(order, category.key);
    })
    .filter(function (dish) {
      return dish !== null;
    });
}

// Стоимость заказа
function getOrderTotal(order) {
  return getOrderDishes(order).reduce(function (sum, dish) {
    return sum + Number(dish.price);
  }, 0);
}

// Названия блюд через запятую
function getOrderComposition(order) {
  return getOrderDishes(order)
    .map(function (dish) {
      return dish.name;
    })
    .join(', ');
}

// Текст о времени доставки
function getDeliveryText(order) {
  if (order.delivery_type === 'by_time') {
    const time = order.delivery_time ? String(order.delivery_time).slice(0, 5) : '—';
    return 'Ко времени: ' + time;
  }

  return 'Как можно скорее (с 7:00 до 23:00)';
}

/* ---------------------------------------------------------
   Список заказов
   --------------------------------------------------------- */

// Загружает заказы заново и перерисовывает список
async function refreshOrders() {
  try {
    orders = await loadOrders();
    renderOrders();
  } catch (error) {
    console.error('Ошибка загрузки заказов:', error);
    orders = [];
    renderOrders();
    showNotification('Не удалось загрузить заказы: ' + error.message);
  }
}

function renderOrders() {
  // Сортируем по убыванию даты оформления: новые заказы сверху
  const sortedOrders = orders.slice().sort(function (firstOrder, secondOrder) {
    const firstDate = new Date(firstOrder.created_at).getTime() || 0;
    const secondDate = new Date(secondOrder.created_at).getTime() || 0;

    return secondDate - firstDate;
  });

  ordersList.innerHTML = '';
  ordersEmpty.hidden = sortedOrders.length > 0;

  sortedOrders.forEach(function (order, index) {
    ordersList.append(createOrderCard(order, index + 1));
  });
}

function createOrderCard(order, number) {
  const card = document.createElement('article');
  const composition = getOrderComposition(order);
  const total = getOrderTotal(order);

  card.className = 'order-card';

  card.innerHTML =
    '<div class="order-card__head">' +
      '<span class="order-card__number">Заказ № ' + number + '</span>' +
      '<span class="order-card__date">' + escapeHtml(formatDate(order.created_at)) + '</span>' +
    '</div>' +
    '<p class="order-card__composition">' +
      (composition ? escapeHtml(composition) : 'Состав заказа уточняется') +
    '</p>' +
    '<div class="order-card__info">' +
      '<span><span class="order-card__label">Стоимость:</span> ' + total + ' ₽</span>' +
      '<span><span class="order-card__label">Доставка:</span> ' + escapeHtml(getDeliveryText(order)) + '</span>' +
    '</div>' +
    '<div class="order-card__actions">' +
      '<button class="button button--small" type="button" data-action="details" data-id="' + escapeHtml(order.id) + '">Подробнее</button>' +
      '<button class="button button--small button--secondary" type="button" data-action="edit" data-id="' + escapeHtml(order.id) + '">Редактирование</button>' +
      '<button class="button button--small button--danger" type="button" data-action="delete" data-id="' + escapeHtml(order.id) + '">Удаление</button>' +
    '</div>';

  return card;
}

// Один обработчик на весь список — так удобнее, чем вешать его на каждую кнопку
ordersList.addEventListener('click', function (event) {
  const button = event.target.closest('button[data-action]');

  if (!button) {
    return;
  }

  const orderId = button.dataset.id;
  const order = orders.find(function (item) {
    return String(item.id) === String(orderId);
  });

  if (!order) {
    return;
  }

  if (button.dataset.action === 'details') {
    openDetailsModal(order);
  } else if (button.dataset.action === 'edit') {
    openEditModal(order);
  } else if (button.dataset.action === 'delete') {
    openDeleteModal(order);
  }
});

/* ---------------------------------------------------------
   Модальное окно «Подробнее»
   --------------------------------------------------------- */

function openDetailsModal(order) {
  const orderDishes = getOrderDishes(order);

  const dishesHtml = orderDishes.length > 0
    ? orderDishes.map(function (dish) {
        return '<span>' + escapeHtml(dish.name) + ' — ' + Number(dish.price) + ' ₽</span>';
      }).join('')
    : '<span>Состав заказа уточняется</span>';

  detailsBody.innerHTML =
    '<dl class="details-list">' +
      '<dt>Номер заказа</dt><dd>' + escapeHtml(order.id) + '</dd>' +
      '<dt>Дата оформления</dt><dd>' + escapeHtml(formatDate(order.created_at)) + '</dd>' +
      '<dt>Состав заказа</dt><dd><div class="details-dishes">' + dishesHtml + '</div></dd>' +
      '<dt>Стоимость</dt><dd>' + getOrderTotal(order) + ' ₽</dd>' +
      '<dt>Доставка</dt><dd>' + escapeHtml(getDeliveryText(order)) + '</dd>' +
      '<dt>Имя</dt><dd>' + escapeHtml(order.full_name) + '</dd>' +
      '<dt>Email</dt><dd>' + escapeHtml(order.email) + '</dd>' +
      '<dt>Телефон</dt><dd>' + escapeHtml(order.phone) + '</dd>' +
      '<dt>Адрес</dt><dd>' + escapeHtml(order.delivery_address) + '</dd>' +
      '<dt>Комментарий</dt><dd>' + (order.comment ? escapeHtml(order.comment) : '—') + '</dd>' +
    '</dl>';

  openModal(detailsModal);
}

/* ---------------------------------------------------------
   Модальное окно «Редактирование»
   --------------------------------------------------------- */

function openEditModal(order) {
  editingOrderId = order.id;

  // Заполняем поля значениями выбранного заказа
  editName.value = order.full_name || '';
  editEmail.value = order.email || '';
  editPhone.value = order.phone || '';
  editAddress.value = order.delivery_address || '';
  editComment.value = order.comment || '';

  // Выбираем нужный переключатель доставки
  editDeliveryRadios.forEach(function (radio) {
    radio.checked = radio.value === order.delivery_type;
  });

  const isByTime = order.delivery_type === 'by_time';

  editTime.value = order.delivery_time ? String(order.delivery_time).slice(0, 5) : '';
  editTime.disabled = !isByTime;
  editTime.required = isByTime;

  openModal(editModal);
}

// Поле времени активно только при доставке «ко времени»
function updateEditTimeField() {
  const isByTime = document.querySelector('#edit-delivery-by-time').checked;

  editTime.disabled = !isByTime;
  editTime.required = isByTime;

  if (!isByTime) {
    editTime.value = '';
  }
}

editDeliveryRadios.forEach(function (radio) {
  radio.addEventListener('change', updateEditTimeField);
});

// Отправка формы редактирования
editForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  const isByTime = document.querySelector('#edit-delivery-by-time').checked;

  if (isByTime && editTime.value === '') {
    showNotification('Укажите время доставки');
    return;
  }

  // В API разрешено изменять только эти поля
  const updatedFields = {
    full_name: editName.value.trim(),
    email: editEmail.value.trim(),
    phone: editPhone.value.trim(),
    delivery_address: editAddress.value.trim(),
    delivery_type: isByTime ? 'by_time' : 'now',
    delivery_time: isByTime ? editTime.value : '',
    comment: editComment.value.trim()
  };

  try {
    await updateOrderOnServer(editingOrderId, updatedFields);

    closeModal(editModal);
    showNotification('Заказ успешно изменён');
    await refreshOrders();
  } catch (error) {
    console.error('Ошибка редактирования заказа:', error);
    showNotification('Не удалось изменить заказ: ' + error.message);
  }
});

/* ---------------------------------------------------------
   Модальное окно «Удаление»
   --------------------------------------------------------- */

function openDeleteModal(order) {
  deletingOrderId = order.id;
  openModal(deleteModal);
}

confirmDeleteButton.addEventListener('click', async function () {
  confirmDeleteButton.disabled = true;

  try {
    await deleteOrderOnServer(deletingOrderId);

    closeModal(deleteModal);
    showNotification('Заказ успешно удалён');
    await refreshOrders();
  } catch (error) {
    console.error('Ошибка удаления заказа:', error);
    showNotification('Не удалось удалить заказ: ' + error.message);
  } finally {
    confirmDeleteButton.disabled = false;
  }
});

/* ---------------------------------------------------------
   Открытие и закрытие модальных окон
   --------------------------------------------------------- */

function openModal(modal) {
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModal(modal) {
  modal.hidden = true;
  document.body.style.overflow = '';
}

// Кнопки с data-close (крестики, «Ок», «Отмена») закрывают своё окно
document.querySelectorAll('[data-close]').forEach(function (button) {
  button.addEventListener('click', function () {
    closeModal(button.closest('.modal'));
  });
});

// Клик по затемнению вокруг окна тоже закрывает его
document.querySelectorAll('.modal').forEach(function (modal) {
  modal.addEventListener('click', function (event) {
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});

// Закрытие по клавише Esc
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape') {
    document.querySelectorAll('.modal').forEach(function (modal) {
      if (!modal.hidden) {
        closeModal(modal);
      }
    });
  }
});

/* ---------------------------------------------------------
   Запуск страницы
   --------------------------------------------------------- */

async function initOrdersPage() {
  try {
    dishes = await loadDishes();
  } catch (error) {
    console.error('Не удалось получить блюда с сервера:', error);
    dishes = fallbackDishes;
  }

  // Строим карту «id блюда → объект блюда».
  // Дополнительно кладём keyword: демо-заказы хранят именно его.
  dishes.forEach(function (dish) {
    const key = dish.id !== undefined ? dish.id : dish.keyword;
    dishesById.set(String(key), dish);
    dishesById.set(String(dish.keyword), dish);
  });

  await refreshOrders();
}

initOrdersPage();
