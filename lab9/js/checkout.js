'use strict';

/*
  Скрипт страницы «Оформить заказ».

  Он:
  1) восстанавливает выбранные блюда из localStorage;
  2) загружает полные данные о блюдах с сервера;
  3) показывает состав заказа и форму;
  4) позволяет удалить блюдо из заказа;
  5) отправляет заказ на сервер (или в демо-хранилище, если нет API_KEY).
*/

// Блюда, загруженные с сервера
let dishes = [];

// Выбранные блюда по категориям
const selectedDishes = {
  soup: null,
  main_course: null,
  salad: null,
  drink: null,
  dessert: null
};

// Подписи категорий для блока «Ваш заказ»
const categories = [
  { key: 'soup', title: 'Суп', emptyText: 'Не выбран' },
  { key: 'main_course', title: 'Главное блюдо', emptyText: 'Не выбрано' },
  { key: 'salad', title: 'Салат или стартер', emptyText: 'Не выбран' },
  { key: 'drink', title: 'Напиток', emptyText: 'Не выбран' },
  { key: 'dessert', title: 'Десерт', emptyText: 'Не выбран' }
];

// Ссылки на элементы страницы
const dishesContainer = document.querySelector('#checkout-dishes');
const emptyMessage = document.querySelector('#checkout-empty');
const registrationSection = document.querySelector('#checkout-registration');
const summaryContainer = document.querySelector('#checkout-summary');
const totalValue = document.querySelector('#checkout-total');
const checkoutForm = document.querySelector('#checkout-form');
const submitButton = document.querySelector('#submit-order');
const deliveryTimeInput = document.querySelector('#delivery-time');
const deliveryRadios = document.querySelectorAll('input[name="delivery_type"]');

/* ---------------------------------------------------------
   Восстановление заказа
   --------------------------------------------------------- */

function restoreSelectedDishes() {
  const savedKeywords = getSavedOrder();

  savedKeywords.forEach(function (keyword) {
    const dish = dishes.find(function (item) {
      return item.keyword === keyword;
    });

    if (dish) {
      selectedDishes[dish.category] = dish;
    }
  });
}

/* ---------------------------------------------------------
   Отображение состава заказа
   --------------------------------------------------------- */

function renderCheckout() {
  // Получаем список выбранных блюд в порядке категорий
  const selectedList = categories
    .map(function (category) {
      return selectedDishes[category.key];
    })
    .filter(function (dish) {
      return dish !== null;
    });

  // Если заказ пустой — показываем сообщение и скрываем форму
  if (selectedList.length === 0) {
    dishesContainer.hidden = true;
    registrationSection.hidden = true;
    emptyMessage.hidden = false;
    return;
  }

  dishesContainer.hidden = false;
  registrationSection.hidden = false;
  emptyMessage.hidden = true;

  // Карточки блюд
  dishesContainer.innerHTML = '';

  selectedList.forEach(function (dish) {
    dishesContainer.append(createDishCard(dish));
  });

  renderSummary(selectedList);
}

// Создаёт карточку блюда с кнопкой «Удалить»
function createDishCard(dish) {
  const card = document.createElement('article');

  card.className = 'dish';
  card.dataset.dish = dish.keyword;

  card.innerHTML =
    '<img class="dish__image" src="' + dish.image + '" width="360" height="360" alt="' + dish.name + '">' +
    '<p class="dish__price">' + dish.price + ' ₽</p>' +
    '<p class="dish__name">' + dish.name + '</p>' +
    '<p class="dish__count">' + dish.count + '</p>' +
    '<button class="dish__button" type="button">Удалить</button>';

  const removeButton = card.querySelector('.dish__button');

  removeButton.addEventListener('click', function () {
    removeDish(dish);
  });

  return card;
}

// Удаляет блюдо из заказа
function removeDish(dish) {
  selectedDishes[dish.category] = null;

  // Обновляем localStorage: там должны остаться только актуальные блюда
  saveOrder(selectedDishes);

  renderCheckout();
}

/* ---------------------------------------------------------
   Левая часть формы: список блюд и стоимость
   --------------------------------------------------------- */

function renderSummary(selectedList) {
  summaryContainer.innerHTML = '';

  categories.forEach(function (category) {
    const dish = selectedDishes[category.key];
    const row = document.createElement('div');

    row.className = 'checkout-summary__row';

    if (dish === null) {
      row.innerHTML =
        '<span class="checkout-summary__name">' + category.title + '</span>' +
        '<span class="checkout-summary__empty">' + category.emptyText + '</span>';
    } else {
      row.innerHTML =
        '<span class="checkout-summary__name">' + category.title + ': ' + dish.name + '</span>' +
        '<span class="checkout-summary__price">' + dish.price + ' ₽</span>';
    }

    summaryContainer.append(row);
  });

  const total = selectedList.reduce(function (sum, dish) {
    return sum + dish.price;
  }, 0);

  totalValue.textContent = total.toLocaleString('ru-RU');
}

/* ---------------------------------------------------------
   Отправка заказа
   --------------------------------------------------------- */

// Включает поле времени только для доставки «ко времени»
function updateDeliveryTimeField() {
  const byTimeSelected = document.querySelector('#delivery-by-time').checked;

  deliveryTimeInput.disabled = !byTimeSelected;
  deliveryTimeInput.required = byTimeSelected;

  if (!byTimeSelected) {
    deliveryTimeInput.value = '';
  }
}

// Возвращает id блюда (для демо-данных используем keyword)
function getDishId(dish) {
  return dish.id !== undefined ? dish.id : dish.keyword;
}

// Собирает объект заказа из данных формы
function buildOrder() {
  const formData = new FormData(checkoutForm);
  const deliveryType = formData.get('delivery_type');

  const order = {
    full_name: String(formData.get('full_name')).trim(),
    email: String(formData.get('email')).trim(),
    subscribe: formData.get('subscribe') ? 1 : 0,
    phone: String(formData.get('phone')).trim(),
    delivery_address: String(formData.get('delivery_address')).trim(),
    delivery_type: deliveryType,
    delivery_time: deliveryType === 'by_time' ? formData.get('delivery_time') : '',
    comment: String(formData.get('comment')).trim()
  };

  // Добавляем id выбранных блюд. Названия полей совпадают с API:
  // soup_id, main_course_id, salad_id, drink_id, dessert_id.
  categories.forEach(function (category) {
    const dish = selectedDishes[category.key];

    if (dish !== null) {
      order[category.key + '_id'] = getDishId(dish);
    }
  });

  return order;
}

// Отправляет заказ на сервер через fetch
async function sendOrderToServer(order) {
  const url = ORDERS_API_URL + '?api_key=' + encodeURIComponent(API_KEY);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(order)
  });

  let result = null;

  // Пытаемся прочитать ответ сервера, даже если он с ошибкой
  try {
    result = await response.json();
  } catch (error) {
    console.error('Сервер вернул ответ не в формате JSON:', error);
  }

  if (!response.ok) {
    const serverMessage = result && result.error ? result.error : 'Ошибка сервера';
    throw new Error(serverMessage);
  }

  return result;
}

// Обработчик отправки формы
checkoutForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  // Проверяем состав заказа перед отправкой
  const comboError = getComboError(selectedDishes);

  if (comboError !== null) {
    showNotification(comboError);
    return;
  }

  // Проверяем, что выбрано время, если доставка «ко времени»
  if (document.querySelector('#delivery-by-time').checked && deliveryTimeInput.value === '') {
    showNotification('Укажите время доставки');
    return;
  }

  const order = buildOrder();

  submitButton.disabled = true;
  submitButton.textContent = 'Отправляем...';

  try {
    if (API_KEY === '') {
      // Демо-режим: сохраняем заказ в localStorage
      addDemoOrder(order);
    } else {
      await sendOrderToServer(order);
    }

    // Заказ успешно оформлен — очищаем сохранённый заказ
    clearSavedOrder();

    alert('Заказ успешно оформлен!');
    window.location.href = 'menu.html';
  } catch (error) {
    // При ошибке данные из localStorage не удаляем,
    // чтобы пользователь мог попробовать ещё раз
    console.error('Ошибка оформления заказа:', error);
    alert('Не удалось оформить заказ: ' + error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Отправить заказ';
  }
});

/* ---------------------------------------------------------
   Запуск страницы
   --------------------------------------------------------- */

// Слушаем переключение способа доставки
deliveryRadios.forEach(function (radio) {
  radio.addEventListener('change', updateDeliveryTimeField);
});

// После сброса формы возвращаем поле времени в исходное состояние
checkoutForm.addEventListener('reset', function () {
  setTimeout(updateDeliveryTimeField, 0);
});

async function initCheckout() {
  try {
    dishes = await loadDishes();
  } catch (error) {
    console.error('Не удалось получить блюда с сервера:', error);
    dishes = fallbackDishes;
  }

  restoreSelectedDishes();
  updateDeliveryTimeField();
  renderCheckout();
}

initCheckout();
