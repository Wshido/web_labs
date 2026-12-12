'use strict';

/*
  Работа с API лабораторной работы № 7.

  Адрес API:
  - для Netlify и GitHub Pages: https://edu.std-900.ist.mospolytech.ru/labs/api/dishes
  - для хостинга Московского Политеха: http://lab7-api.std-900.ist.mospolytech.ru/api/dishes

  Мы используем первый вариант. Сервер возвращает массив объектов с информацией о блюдах.
*/
const DISHES_API_URL = 'https://edu.std-900.ist.mospolytech.ru/labs/api/dishes';

/*
  Загружает список блюд с сервера.

  Функция асинхронная: внутри используется fetch, который возвращает промис.
  await «ждёт» ответ сервера и превращает его в JavaScript-объект через response.json().
  Если сервер вернул ошибку (например, 404 или 500), выбрасываем исключение —
  его поймает код, который вызывает loadDishes().
*/
async function loadDishes() {
  const response = await fetch(DISHES_API_URL);

  if (!response.ok) {
    throw new Error('Ошибка загрузки блюд: ' + response.status);
  }

  const dishesFromServer = await response.json();

  return dishesFromServer;
}
