'use strict';

/*
  Скрипт страницы «Собрать ланч».
  Он выполняет три задачи:
  1) выводит карточки всех блюд на страницу;
  2) запоминает выбранные блюда и показывает их в блоке «Ваш заказ»;
  3) считает итоговую стоимость заказа.
*/

// Описание категорий: ключ в данных, id секции, заголовок и текст для пустой категории
const categories = [
  { key: 'soup', sectionId: 'soups', title: 'Суп', emptyText: 'Блюдо не выбрано' },
  { key: 'main_course', sectionId: 'main-courses', title: 'Главное блюдо', emptyText: 'Блюдо не выбрано' },
  { key: 'drink', sectionId: 'drinks', title: 'Напиток', emptyText: 'Напиток не выбран' }
];

/*
  Объект с выбранными блюдами.
  Ключ — категория, значение — объект блюда (или null, если ничего не выбрано).
*/
const selectedDishes = {
  soup: null,
  main_course: null,
  drink: null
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

// Создаёт DOM-элемент карточки одного блюда
function createDishCard(dish) {
  const card = document.createElement('article');

  card.className = 'dish';

  // В data-dish хранится keyword блюда — по нему потом находим блюдо в массиве
  card.dataset.dish = dish.keyword;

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

  document.querySelector('#order-drink').value =
    selectedDishes.drink ? selectedDishes.drink.keyword : '';
}

// Очищаем скрытые поля, если заказ пустой
function clearHiddenFields() {
  document.querySelector('#order-soup').value = '';
  document.querySelector('#order-main').value = '';
  document.querySelector('#order-drink').value = '';
}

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

// Запускаем скрипт: рисуем блюда и показываем пустой заказ
renderDishes();
updateOrder();
