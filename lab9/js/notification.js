'use strict';

/*
  Показывает всплывающее уведомление.
  Используется на страницах «Собрать ланч» и «Оформить заказ».
*/
function showNotification(message) {
  const oldNotification = document.querySelector('.notification-overlay');

  if (oldNotification) {
    oldNotification.remove();
  }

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

  button.addEventListener('click', function () {
    overlay.remove();
  });
}
