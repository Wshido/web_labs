'use strict';

/*
  Скрипт страницы «Собрать ланч».
  Он выполняет три задачи:
  1) выводит карточки всех блюд на страницу;
  2) запоминает выбранные блюда и показывает их в блоке «Ваш заказ»;
  3) считает итоговую стоимость заказа.

  Начиная с лабораторной работы № 7 блюда загружаются с сервера через API.
  Массив dishes заполняется в функции initMenu() после ответа сервера.
*/
let dishes = [];

// Описание категорий: ключ в данных, заголовок и текст для пустой категории
const categories = [
  { key: 'soup', title: 'Суп', emptyText: 'Блюдо не выбрано' },
  { key: 'main_course', title: 'Главное блюдо', emptyText: 'Блюдо не выбрано' },
  { key: 'salad', title: 'Салат или стартер', emptyText: 'Блюдо не выбрано' },
  { key: 'drink', title: 'Напиток', emptyText: 'Напиток не выбран' },
  { key: 'dessert', title: 'Десерт', emptyText: 'Десерт не выбран' }
];

/*
  Объект с выбранными блюдами.
  Ключ — категория, значение — объект блюда (или null, если ничего не выбрано).
*/
const selectedDishes = {
  soup: null,
  main_course: null,
  salad: null,
  drink: null,
  dessert: null
};

// Ссылки на элементы страницы, с которыми будем работать
const orderList = document.querySelector('#order-list');
const orderTotal = document.querySelector('#order-total');
const orderTotalValue = document.querySelector('#order-total-value');
const orderForm = document.querySelector('.order-form');

/* ---------------------------------------------------------
   Отображение блюд
   --------------------------------------------------------- */

// Перебираем категории и для каждой выводим подходящие блюда
function renderDishes() {
  categories.forEach(function (category) {
    // Находим контейнер нужной категории по data-атрибуту
    const container = document.querySelector('.dishes[data-category="' + category.key + '"]');

    if (!container) {
      return;
    }

    // Оставляем блюда только этой категории и сортируем их по алфавиту.
    // localeCompare с локалью 'ru' правильно сравнивает русские названия.
    const categoryDishes = dishes
      .filter(function (dish) {
        return dish.category === category.key;
      })
      .sort(function (firstDish, secondDish) {
        return firstDish.name.localeCompare(secondDish.name, 'ru');
      });

    // Создаём карточку для каждого блюда и добавляем её в контейнер
    categoryDishes.forEach(function (dish) {
      container.append(createDishCard(dish));
    });
  });
}

/* ---------------------------------------------------------
   Фильтрация блюд
   --------------------------------------------------------- */

// Навешиваем обработчик клика на каждый блок с фильтрами
function initFilters() {
  const filterPanels = document.querySelectorAll('.filters');

  filterPanels.forEach(function (panel) {
    panel.addEventListener('click', function (event) {
      // event.target может быть кнопкой или её содержимым,
      // поэтому ищем ближайший элемент с классом filter
      const button = event.target.closest('.filter');

      if (!button) {
        return;
      }

      const section = button.closest('.menu-section');
      const cards = section.querySelectorAll('.dish');

      // Проверяем, был ли фильтр уже активным до клика
      const wasActive = button.classList.contains('active');

      // Снимаем класс active со всех кнопок этой секции
      section.querySelectorAll('.filter').forEach(function (filterButton) {
        filterButton.classList.remove('active');
      });

      // Повторный клик по активному фильтру снова показывает все блюда
      if (wasActive) {
        cards.forEach(function (card) {
          card.hidden = false;
        });

        return;
      }

      // Делаем кнопку активной и скрываем все блюда другого типа
      button.classList.add('active');

      cards.forEach(function (card) {
        card.hidden = card.dataset.kind !== button.dataset.kind;
      });
    });
  });
}

// Создаёт DOM-элемент карточки одного блюда
function createDishCard(dish) {
  const card = document.createElement('article');

  card.className = 'dish';

  // В data-dish хранится keyword блюда — по нему потом находим блюдо в массиве.
  // В data-kind — тип блюда, который используется фильтрами.
  card.dataset.dish = dish.keyword;
  card.dataset.kind = dish.kind;

  card.innerHTML =
    '<img class="dish__image" src="' + dish.image + '" width="360" height="360" alt="' + dish.name + '">' +
    '<p class="dish__price">' + dish.price + ' ₽</p>' +
    '<p class="dish__name">' + dish.name + '</p>' +
    '<p class="dish__count">' + dish.count + '</p>' +
    '<button class="dish__button" type="button">Добавить</button>';

  // По клику на кнопку добавляем именно это блюдо в заказ
  const button = card.querySelector('.dish__button');

  button.addEventListener('click', function () {
    selectDish(dish);
  });

  return card;
}

/* ---------------------------------------------------------
   Выбор блюда
   --------------------------------------------------------- */

function selectDish(dish) {
  // Записываем блюдо в его категорию. Если там уже было другое блюдо,
  // оно просто заменяется новым.
  selectedDishes[dish.category] = dish;

  updateSelectedCards();
  updateOrder();
}

// Подсвечиваем рамкой карточки, которые сейчас выбраны
function updateSelectedCards() {
  const cards = document.querySelectorAll('.dish');

  cards.forEach(function (card) {
    const dish = selectedDishes[findCategoryByKeyword(card.dataset.dish)];

    if (dish && dish.keyword === card.dataset.dish) {
      card.classList.add('dish--selected');
    } else {
      card.classList.remove('dish--selected');
    }
  });
}

// По keyword блюда определяем, к какой категории он относится
function findCategoryByKeyword(keyword) {
  const dish = dishes.find(function (item) {
    return item.keyword === keyword;
  });

  return dish ? dish.category : null;
}

/* ---------------------------------------------------------
   Блок «Ваш заказ» и подсчёт стоимости
   --------------------------------------------------------- */

function updateOrder() {
  // Проверяем, выбрано ли хотя бы одно блюдо
  const hasSelectedDishes = categories.some(function (category) {
    return selectedDishes[category.key] !== null;
  });

  // Если ничего не выбрано — показываем текст и скрываем стоимость
  if (!hasSelectedDishes) {
    orderList.innerHTML = '<p class="order-list__empty">Ничего не выбрано</p>';
    orderTotal.hidden = true;

    clearHiddenFields();
    return;
  }

  orderList.innerHTML = '';

  categories.forEach(function (category) {
    const dish = selectedDishes[category.key];

    // Создаём группу для одной категории
    const group = document.createElement('div');

    group.className = 'order-group';

    // Если блюдо не выбрано, выводим подсказку вместо названия и цены
    if (dish === null) {
      group.innerHTML =
        '<h4 class="order-group__title">' + category.title + '</h4>' +
        '<p class="order-group__empty">' + category.emptyText + '</p>';
    } else {
      group.innerHTML =
        '<h4 class="order-group__title">' + category.title + '</h4>' +
        '<div class="order-group__content">' +
          '<span class="order-group__name">' + dish.name + '</span>' +
          '<span class="order-group__price">' + dish.price + ' ₽</span>' +
        '</div>';
    }

    orderList.append(group);
  });

  // Считаем сумму всех выбранных блюд
  let total = 0;

  categories.forEach(function (category) {
    const dish = selectedDishes[category.key];

    if (dish !== null) {
      total += dish.price;
    }
  });

  // Показываем блок со стоимостью
  orderTotal.hidden = false;
  orderTotalValue.textContent = total.toLocaleString('ru-RU');

  // Записываем keyword в скрытые поля формы
  fillHiddenFields();
}

// Заполняем скрытые поля формы значениями выбранных блюд
function fillHiddenFields() {
  document.querySelector('#order-soup').value =
    selectedDishes.soup ? selectedDishes.soup.keyword : '';

  document.querySelector('#order-main').value =
    selectedDishes.main_course ? selectedDishes.main_course.keyword : '';

  document.querySelector('#order-salad').value =
    selectedDishes.salad ? selectedDishes.salad.keyword : '';

  document.querySelector('#order-drink').value =
    selectedDishes.drink ? selectedDishes.drink.keyword : '';

  document.querySelector('#order-dessert').value =
    selectedDishes.dessert ? selectedDishes.dessert.keyword : '';
}

// Очищаем скрытые поля, если заказ пустой
function clearHiddenFields() {
  document.querySelector('#order-soup').value = '';
  document.querySelector('#order-main').value = '';
  document.querySelector('#order-salad').value = '';
  document.querySelector('#order-drink').value = '';
  document.querySelector('#order-dessert').value = '';
}

/* ---------------------------------------------------------
   Проверка состава заказа перед отправкой формы
   --------------------------------------------------------- */

/*
  Проверяем, соответствует ли выбранный набор блюд одному из вариантов ланча.
  Десерт в проверке не участвует — его можно добавить к любому ланчу.

  Функция возвращает текст уведомления, если заказ неверный,
  или null, если заказ можно отправлять.
*/
function checkCombo() {
  const hasSoup = selectedDishes.soup !== null;
  const hasMain = selectedDishes.main_course !== null;
  const hasSalad = selectedDishes.salad !== null;
  const hasDrink = selectedDishes.drink !== null;
  const hasDessert = selectedDishes.dessert !== null;

  const hasAnyDish = hasSoup || hasMain || hasSalad || hasDrink || hasDessert;

  // 1. Совсем ничего не выбрано
  if (!hasAnyDish) {
    return 'Ничего не выбрано. Выберите блюда для заказа';
  }

  // 2. Выбраны только напиток и/или десерт
  if (!hasSoup && !hasMain && !hasSalad) {
    return 'Выберите главное блюдо';
  }

  // 3. Выбран суп, но нет ни главного блюда, ни салата
  if (!hasMain && !hasSalad) {
    return 'Выберите главное блюдо/салат/стартер';
  }

  // 4. Выбран салат, но нет ни супа, ни главного блюда
  if (!hasSoup && !hasMain) {
    return 'Выберите суп или главное блюдо';
  }

  // 5. Основная часть есть, но забыли напиток
  if (!hasDrink) {
    return 'Выберите напиток';
  }

  // Все проверки пройдены — состав заказа подходит одному из вариантов
  return null;
}

// Показывает всплывающее уведомление с переданным текстом
function showNotification(message) {
  // Если уведомление уже открыто, убираем его, чтобы не было нескольких окон
  const oldNotification = document.querySelector('.notification-overlay');

  if (oldNotification) {
    oldNotification.remove();
  }

  // Создаём затемнение и само окно
  const overlay = document.createElement('div');
  overlay.className = 'notification-overlay';

  const notification = document.createElement('div');
  notification.className = 'notification';

  const text = document.createElement('p');
  text.className = 'notification__text';
  text.textContent = message;

  const button = document.createElement('button');
  button.className = 'notification__button';
  button.type = 'button';
  button.textContent = 'Окей';

  notification.append(text, button);
  overlay.append(notification);
  document.body.append(overlay);

  // По кнопке уведомление закрывается
  button.addEventListener('click', function () {
    overlay.remove();
  });
}

// Проверяем заказ при отправке формы
orderForm.addEventListener('submit', function (event) {
  const errorMessage = checkCombo();

  if (errorMessage !== null) {
    // Отменяем отправку формы и показываем пользователю подсказку
    event.preventDefault();
    showNotification(errorMessage);
  }
});

/* ---------------------------------------------------------
   Обработка кнопки «Очистить»
   --------------------------------------------------------- */

// При сбросе формы логично очистить и выбранные блюда
orderForm.addEventListener('reset', function () {
  categories.forEach(function (category) {
    selectedDishes[category.key] = null;
  });

  // Ждём, пока браузер сбросит поля формы, и обновляем блок заказа
  setTimeout(function () {
    updateSelectedCards();
    updateOrder();
  }, 0);
});

// Запускаем страницу: сначала загружаем блюда, затем рисуем интерфейс
async function initMenu() {
  try {
    dishes = await loadDishes();
  } catch (error) {
    // Если API недоступно, показываем резервные данные и предупреждение
    console.error('Не удалось получить блюда с сервера:', error);
    dishes = fallbackDishes;
    document.querySelector('#api-error').hidden = false;
  }

  renderDishes();
  initFilters();
  updateOrder();
}

initMenu();
