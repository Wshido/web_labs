'use strict';

/*
  Массив со всеми блюдами сайта.
  Каждый объект содержит:
  - keyword  — уникальное название блюда на латинице (используется в data-атрибутах и форме);
  - name     — название блюда на русском;
  - price    — цена в рублях;
  - category — категория блюда (soup, main_course, drink);
  - count    — вес или объём порции;
  - image    — путь к изображению относительно menu.html.
*/
const dishes = [
  // ------------------------- Супы -------------------------
  {
    keyword: 'gazpacho',
    name: 'Гаспачо',
    price: 195,
    category: 'soup',
    count: '350 г',
    image: 'images/menu/soups/gazpacho.jpg'
  },
  {
    keyword: 'mushroom_soup',
    name: 'Грибной суп-пюре',
    price: 185,
    category: 'soup',
    count: '330 г',
    image: 'images/menu/soups/mushroom_soup.jpg'
  },
  {
    keyword: 'chicken_soup',
    name: 'Куриный суп с лапшой',
    price: 210,
    category: 'soup',
    count: '400 г',
    image: 'images/menu/soups/chicken.jpg'
  },
  {
    keyword: 'ramen',
    name: 'Рамен с курицей',
    price: 320,
    category: 'soup',
    count: '450 г',
    image: 'images/menu/soups/ramen.jpg'
  },

  // --------------------- Главные блюда ---------------------
  {
    keyword: 'fish_rice',
    name: 'Рис с рыбой и овощами',
    price: 290,
    category: 'main_course',
    count: '380 г',
    image: 'images/menu/main_course/fishrice.jpg'
  },
  {
    keyword: 'chicken_cutlets',
    name: 'Куриные котлеты с пюре',
    price: 310,
    category: 'main_course',
    count: '420 г',
    image: 'images/menu/main_course/chickencutletsandmashedpotatoes.jpg'
  },
  {
    keyword: 'pizza',
    name: 'Пицца «Маргарита»',
    price: 350,
    category: 'main_course',
    count: '400 г',
    image: 'images/menu/main_course/pizza.jpg'
  },
  {
    keyword: 'lasagna',
    name: 'Лазанья с говядиной',
    price: 390,
    category: 'main_course',
    count: '380 г',
    image: 'images/menu/main_course/lasagna.jpg'
  },

  // ------------------------ Напитки ------------------------
  {
    keyword: 'apple_juice',
    name: 'Яблочный сок',
    price: 120,
    category: 'drink',
    count: '300 мл',
    image: 'images/menu/beverages/applejuice.jpg'
  },
  {
    keyword: 'orange_juice',
    name: 'Апельсиновый сок',
    price: 130,
    category: 'drink',
    count: '300 мл',
    image: 'images/menu/beverages/orangejuice.jpg'
  },
  {
    keyword: 'cappuccino',
    name: 'Капучино',
    price: 180,
    category: 'drink',
    count: '250 мл',
    image: 'images/menu/beverages/cappuccino.jpg'
  },
  {
    keyword: 'tea',
    name: 'Чай с чабрецом',
    price: 90,
    category: 'drink',
    count: '300 мл',
    image: 'images/menu/beverages/tea.jpg'
  }
];
