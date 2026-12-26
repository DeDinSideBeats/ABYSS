# ABYSS AUDIO: сайт

## Структура
- index.html: головна
- plugins.html: каталог плагінів
- install.html, faq.html: встановлення та часті запитання
- plugin.html: сторінка плагіна (?id=...)
- news.html, support.html, about.html, license.html, privacy.html
- data/plugins.json: список плагінів (поле category створює фільтри)
- data/news.json: новини
- assets/: стилі, скрипт, зображення

## Локальний запуск
    python -m http.server 8000
Відкрити http://localhost:8000

## Новий плагін
1. Скриншот покласти в assets/img/.
2. Додати блок у data/plugins.json (id латиницею, унікальний).
3. git add . && git commit -m "Add plugin" && git push

## Реєстрація (Firebase)
1. Створіть проєкт на console.firebase.google.com і додайте веб-застосунок.
2. Authentication → Sign-in method → увімкніть Email/Password.
3. Authentication → Settings → Authorized domains → додайте dedinsidebeats.github.io.
4. Створіть Firestore Database у production mode і вставте правила з firestore.rules.
5. Вставте config у assets/js/firebase-config.js.
