'use strict';

/*
  Резервный массив блюд.

  Начиная с лабораторной работы № 7 блюда загружаются с сервера через API.
  Этот массив используется только в том случае, если сервер недоступен:
  так страницу можно открыть и проверить даже без интернета.

  Каждый объект содержит:
  - keyword  — уникальное название блюда на латинице;
  - name     — название блюда на русском;
  - price    — цена в рублях;
  - category — категория (soup, main_course, salad, drink, dessert);
  - kind     — тип блюда для фильтра (значение совпадает с data-kind кнопки);
  - count    — вес или объём порции;
  - image    — путь к изображению.

  В каждой категории ровно 6 блюд, как требуется в лабораторной работе № 5.
*/
const fallbackDishes = [
  // ------------------------- Супы -------------------------
  {
    keyword: 'gazpacho',
    name: 'Гаспачо',
    price: 195,
    category: 'soup',
    kind: 'veg',
    count: '350 г',
    image: 'images/menu/soups/gazpacho.jpg'
  },
  {
    keyword: 'mushroom_soup',
    name: 'Грибной суп-пюре',
    price: 185,
    category: 'soup',
    kind: 'veg',
    count: '330 г',
    image: 'images/menu/soups/mushroom_soup.jpg'
  },
  {
    keyword: 'chicken_soup',
    name: 'Куриный суп с лапшой',
    price: 210,
    category: 'soup',
    kind: 'meat',
    count: '400 г',
    image: 'images/menu/soups/chicken.jpg'
  },
  {
    keyword: 'ramen',
    name: 'Рамен с курицей',
    price: 320,
    category: 'soup',
    kind: 'meat',
    count: '450 г',
    image: 'images/menu/soups/ramen.jpg'
  },
  {
    keyword: 'tomyum',
    name: 'Том-ям с креветками',
    price: 360,
    category: 'soup',
    kind: 'fish',
    count: '400 г',
    image: 'images/menu/soups/tomyum.jpg'
  },
  {
    keyword: 'norwegian_soup',
    name: 'Норвежский рыбный суп',
    price: 340,
    category: 'soup',
    kind: 'fish',
    count: '350 г',
    image: 'images/menu/soups/norwegian_soup.jpg'
  },

  // --------------------- Главные блюда ---------------------
  {
    keyword: 'fish_rice',
    name: 'Рис с рыбой и овощами',
    price: 290,
    category: 'main_course',
    kind: 'fish',
    count: '380 г',
    image: 'images/menu/main_course/fishrice.jpg'
  },
  {
    keyword: 'chicken_cutlets',
    name: 'Куриные котлеты с пюре',
    price: 310,
    category: 'main_course',
    kind: 'meat',
    count: '420 г',
    image: 'images/menu/main_course/chickencutletsandmashedpotatoes.jpg'
  },
  {
    keyword: 'pizza',
    name: 'Пицца «Маргарита»',
    price: 350,
    category: 'main_course',
    kind: 'veg',
    count: '400 г',
    image: 'images/menu/main_course/pizza.jpg'
  },
  {
    keyword: 'lasagna',
    name: 'Лазанья с говядиной',
    price: 390,
    category: 'main_course',
    kind: 'meat',
    count: '380 г',
    image: 'images/menu/main_course/lasagna.jpg'
  },
  {
    keyword: 'shrimp_pasta',
    name: 'Паста с креветками',
    price: 420,
    category: 'main_course',
    kind: 'fish',
    count: '360 г',
    image: 'images/menu/main_course/shrimppasta.jpg'
  },
  {
    keyword: 'fried_potatoes',
    name: 'Картофель с грибами',
    price: 260,
    category: 'main_course',
    kind: 'veg',
    count: '350 г',
    image: 'images/menu/main_course/friedpotatoeswithmushrooms1.jpg'
  },

  // ------------------- Салаты и стартеры -------------------
  {
    keyword: 'caesar',
    name: 'Цезарь с курицей',
    price: 280,
    category: 'salad',
    kind: 'meat',
    count: '250 г',
    image: 'images/menu/salads_starters/caesar.jpg'
  },
  {
    keyword: 'tuna_salad',
    name: 'Салат с тунцом',
    price: 300,
    category: 'salad',
    kind: 'fish',
    count: '240 г',
    image: 'images/menu/salads_starters/tunasalad.jpg'
  },
  {
    keyword: 'caprese',
    name: 'Капрезе',
    price: 250,
    category: 'salad',
    kind: 'veg',
    count: '220 г',
    image: 'images/menu/salads_starters/caprese.jpg'
  },
  {
    keyword: 'egg_salad',
    name: 'Салат с яйцом и зеленью',
    price: 190,
    category: 'salad',
    kind: 'veg',
    count: '200 г',
    image: 'images/menu/salads_starters/saladwithegg.jpg'
  },
  {
    keyword: 'french_fries',
    name: 'Картофель фри',
    price: 150,
    category: 'salad',
    kind: 'veg',
    count: '180 г',
    image: 'images/menu/salads_starters/frenchfries1.jpg'
  },
  {
    keyword: 'country_potatoes',
    name: 'Картофель по-деревенски',
    price: 170,
    category: 'salad',
    kind: 'veg',
    count: '200 г',
    image: 'images/menu/salads_starters/frenchfries2.jpg'
  },

  // ------------------------ Напитки ------------------------
  {
    keyword: 'apple_juice',
    name: 'Яблочный сок',
    price: 120,
    category: 'drink',
    kind: 'cold',
    count: '300 мл',
    image: 'images/menu/beverages/applejuice.jpg'
  },
  {
    keyword: 'orange_juice',
    name: 'Апельсиновый сок',
    price: 130,
    category: 'drink',
    kind: 'cold',
    count: '300 мл',
    image: 'images/menu/beverages/orangejuice.jpg'
  },
  {
    keyword: 'carrot_juice',
    name: 'Морковный сок',
    price: 110,
    category: 'drink',
    kind: 'cold',
    count: '300 мл',
    image: 'images/menu/beverages/carrotjuice.jpg'
  },
  {
    keyword: 'cappuccino',
    name: 'Капучино',
    price: 180,
    category: 'drink',
    kind: 'hot',
    count: '250 мл',
    image: 'images/menu/beverages/cappuccino.jpg'
  },
  {
    keyword: 'tea',
    name: 'Чай с чабрецом',
    price: 90,
    category: 'drink',
    kind: 'hot',
    count: '300 мл',
    image: 'images/menu/beverages/tea.jpg'
  },
  {
    keyword: 'green_tea',
    name: 'Зелёный чай',
    price: 100,
    category: 'drink',
    kind: 'hot',
    count: '300 мл',
    image: 'images/menu/beverages/greentea.jpg'
  },

  // ------------------------ Десерты ------------------------
  {
    keyword: 'chocolate_cake',
    name: 'Шоколадный торт',
    price: 220,
    category: 'dessert',
    kind: 'medium',
    count: '120 г',
    image: 'images/menu/desserts/chocolatecake.jpg'
  },
  {
    keyword: 'cheesecake',
    name: 'Чизкейк',
    price: 240,
    category: 'dessert',
    kind: 'medium',
    count: '130 г',
    image: 'images/menu/desserts/checheesecake.jpg'
  },
  {
    keyword: 'baklava',
    name: 'Пахлава',
    price: 160,
    category: 'dessert',
    kind: 'small',
    count: '100 г',
    image: 'images/menu/desserts/baklava.jpg'
  },
  {
    keyword: 'donut',
    name: 'Пончик с глазурью',
    price: 90,
    category: 'dessert',
    kind: 'small',
    count: '80 г',
    image: 'images/menu/desserts/donuts.jpg'
  },
  {
    keyword: 'cinnamon_donuts',
    name: 'Пончики с корицей',
    price: 110,
    category: 'dessert',
    kind: 'small',
    count: '90 г',
    image: 'images/menu/desserts/donuts2.jpg'
  },
  {
    keyword: 'chocolate_cheesecake',
    name: 'Шоколадный чизкейк',
    price: 260,
    category: 'dessert',
    kind: 'large',
    count: '150 г',
    image: 'images/menu/desserts/chocolatecheesecake.jpg'
  }
];
