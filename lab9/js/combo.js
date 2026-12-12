'use strict';

/*
  Проверка состава заказа.

  Заказ считается корректным, если он совпадает с одним из вариантов ланча:
  1) суп + главное блюдо + салат + напиток;
  2) суп + главное блюдо + напиток;
  3) суп + салат + напиток;
  4) главное блюдо + салат + напиток;
  5) главное блюдо + напиток.

  Десерт можно добавить к любому варианту, поэтому он в проверке не участвует.

  Функция получает объект selectedDishes, где ключи — категории,
  а значения — объекты блюд или null.
  Возвращает текст ошибки или null, если заказ можно оформлять.
*/
function getComboError(selectedDishes) {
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

  return null;
}

// Удобная обёртка: true, если заказ соответствует одному из комбо
function isComboValid(selectedDishes) {
  return getComboError(selectedDishes) === null;
}
