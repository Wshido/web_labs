'use strict';

/*
  Скрипт страницы «Собрать ланч» (лабораторная работа № 8).

  Задачи скрипта:
  1) загрузить блюда с сервера (API) и вывести карточки;
  2) фильтровать блюда по типу;
  3) запоминать выбранные блюда и сохранять их в localStorage;
  4) показывать внизу страницы панель со стоимостью заказа;
  5) разрешать переход к оформлению только для правильного комбо.
*/

// Массив блюд. Заполняется после ответа сервера в initMenu()
let dishes = [];

// Описание категорий: ключ в данных, заголовок и текст для пустой категории
const categories = [
  { key: 'soup', title: 'Суп', emptyText: 'Блюдо не выбрано' },
  { key: 'main_course', title: 'Главное блюдо', emptyText: 'Блюдо не выбрано' },
  { key: 'salad', title: 'Салат или стартер', emptyText: 'Блюдо не выбрано' },
  { key: 'drink', title: 'Напиток', emptyText: 'Напиток не выбран' },
  { key: 'dessert', title: 'Десерт', emptyText: 'Десерт не выбран' }
];

// Выбранные блюда: ключ — категория, значение — объект блюда или null
const selectedDishes = {
  soup: null,
  main_course: null,
  salad: null,
  drink: null,
  dessert: null
};

// Элементы панели оформления заказа
const orderPanel = document.querySelector('#order-panel');
const orderPanelTotal = document.querySelector('#order-panel-total');
const checkoutLink = document.querySelector('#checkout-link');

/* ---------------------------------------------------------
   Отображение блюд
   --------------------------------------------------------- */

function renderDishes() {
  categories.forEach(function (category) {
    const container = document.querySelector('.dishes[data-category="' + category.key + '"]');

    if (!container) {
      return;
    }

    // Сортируем блюда категории по алфавиту
    const categoryDishes = dishes
      .filter(function (dish) {
        return dish.category === category.key;
      })
      .sort(function (firstDish, secondDish) {
        return firstDish.name.localeCompare(secondDish.name, 'ru');
      });

    categoryDishes.forEach(function (dish) {
      container.append(createDishCard(dish));
    });
  });
}

function createDishCard(dish) {
  const card = document.createElement('article');

  card.className = 'dish';
  card.dataset.dish = dish.keyword;
  card.dataset.kind = dish.kind;

  card.innerHTML =
    '<img class="dish__image" src="' + dish.image + '" width="360" height="360" alt="' + dish.name + '">' +
    '<p class="dish__price">' + dish.price + ' ₽</p>' +
    '<p class="dish__name">' + dish.name + '</p>' +
    '<p class="dish__count">' + dish.count + '</p>' +
    '<button class="dish__button" type="button">Добавить</button>';

  const button = card.querySelector('.dish__button');

  button.addEventListener('click', function () {
    selectDish(dish);
  });

  return card;
}

/* ---------------------------------------------------------
   Фильтрация
   --------------------------------------------------------- */

function initFilters() {
  const filterPanels = document.querySelectorAll('.filters');

  filterPanels.forEach(function (panel) {
    panel.addEventListener('click', function (event) {
      const button = event.target.closest('.filter');

      if (!button) {
        return;
      }

      const section = button.closest('.menu-section');
      const cards = section.querySelectorAll('.dish');
      const wasActive = button.classList.contains('active');

      section.querySelectorAll('.filter').forEach(function (filterButton) {
        filterButton.classList.remove('active');
      });

      if (wasActive) {
        cards.forEach(function (card) {
          card.hidden = false;
        });

        return;
      }

      button.classList.add('active');

      cards.forEach(function (card) {
        card.hidden = card.dataset.kind !== button.dataset.kind;
      });
    });
  });
}

/* ---------------------------------------------------------
   Выбор блюда и сохранение заказа
   --------------------------------------------------------- */

function selectDish(dish) {
  // Блюдо заменяет ранее выбранное блюдо этой же категории
  selectedDishes[dish.category] = dish;

  // Сохраняем заказ в localStorage, чтобы он не пропал после обновления страницы
  saveOrder(selectedDishes);

  updateSelectedCards();
  updateOrderPanel();
}

// Восстанавливает выбранные блюда из localStorage после загрузки меню
function restoreSelectedDishes() {
  const savedKeywords = getSavedOrder();

  savedKeywords.forEach(function (keyword) {
    const dish = dishes.find(function (item) {
      return item.keyword === keyword;
    });

    if (dish && Object.prototype.hasOwnProperty.call(selectedDishes, dish.category)) {
      selectedDishes[dish.category] = dish;
    }
  });
}

// Подсвечивает карточки выбранных блюд
function updateSelectedCards() {
  const cards = document.querySelectorAll('.dish');

  cards.forEach(function (card) {
    const dish = dishes.find(function (item) {
      return item.keyword === card.dataset.dish;
    });

    const selectedDish = dish ? selectedDishes[dish.category] : null;

    if (selectedDish && selectedDish.keyword === card.dataset.dish) {
      card.classList.add('dish--selected');
    } else {
      card.classList.remove('dish--selected');
    }
  });
}

/* ---------------------------------------------------------
   Панель оформления заказа
   --------------------------------------------------------- */

function updateOrderPanel() {
  // Собираем все выбранные блюда в массив
  const selectedList = categories
    .map(function (category) {
      return selectedDishes[category.key];
    })
    .filter(function (dish) {
      return dish !== null;
    });

  // Если заказ пустой — панель скрыта
  if (selectedList.length === 0) {
    orderPanel.hidden = true;
    return;
  }

  // Считаем итоговую стоимость
  const total = selectedList.reduce(function (sum, dish) {
    return sum + dish.price;
  }, 0);

  orderPanel.hidden = false;
  orderPanelTotal.textContent = total.toLocaleString('ru-RU');

  // Проверяем, можно ли переходить к оформлению
  const comboError = getComboError(selectedDishes);

  if (comboError === null) {
    checkoutLink.classList.remove('button--disabled');
    checkoutLink.removeAttribute('aria-disabled');
    checkoutLink.removeAttribute('tabindex');
    checkoutLink.dataset.error = '';
  } else {
    // Ссылка выглядит неактивной, а её текст-подсказка хранится в data-error
    checkoutLink.classList.add('button--disabled');
    checkoutLink.setAttribute('aria-disabled', 'true');
    checkoutLink.setAttribute('tabindex', '-1');
    checkoutLink.dataset.error = comboError;
  }
}

// Если ссылка неактивна, не даём перейти на страницу оформления
checkoutLink.addEventListener('click', function (event) {
  if (checkoutLink.classList.contains('button--disabled')) {
    event.preventDefault();
    showNotification(checkoutLink.dataset.error);
  }
});

/* ---------------------------------------------------------
   Запуск страницы
   --------------------------------------------------------- */

async function initMenu() {
  try {
    dishes = await loadDishes();
  } catch (error) {
    // Если сервер недоступен, используем резервный массив,
    // чтобы страница осталась работоспособной
    console.error('Не удалось получить блюда с сервера:', error);
    dishes = fallbackDishes;
    document.querySelector('#api-error').hidden = false;
  }

  renderDishes();
  initFilters();
  restoreSelectedDishes();
  updateSelectedCards();
  updateOrderPanel();
}

initMenu();
