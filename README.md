# 💰 Family Budget — Учёт расходов семьи

Веб-приложение для учёта доходов и расходов семьи с аналитикой, бюджетами и мультипользовательским интерфейсом.

![React](https://img.shields.io/badge/React-18-blue)
![Vite](https://img.shields.io/badge/Vite-5-purple)
![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Возможности

- 📊 **Дашборд** — баланс, доходы/расходы, графики, топ расходов
- 💸 **Транзакции** — полная таблица с поиском, фильтрами, пагинацией
- 🎯 **Бюджеты** — лимиты по категориям с прогресс-барами
- 📈 **Аналитика** — сравнение по месяцам, расходы по участникам
- 👨‍👩‍👦 **Семья** — управление участниками, роли, приглашения
- ➕ **Быстрое добавление** — транзакция в 2 клика
- 📱 **Адаптивный дизайн** — работает на телефоне, планшете, десктопе

---

## 📋 Как запустить локально

### Требования
- [Node.js](https://nodejs.org/) версии 18 или выше
- [Git](https://git-scm.com/)

### Шаги

```bash
# 1. Клонировать репозиторий
git clone https://github.com/YOUR_USERNAME/family-budget-app.git

# 2. Перейти в папку проекта
cd family-budget-app

# 3. Установить зависимости
npm install

# 4. Запустить в режиме разработки
npm run dev
```

Откроется в браузере по адресу **http://localhost:3000**

### Собрать для продакшена

```bash
npm run build
npm run preview
```

---

## 🌐 Как опубликовать бесплатно

### Вариант 1: Vercel (рекомендуется — самый простой)

1. Зайдите на [vercel.com](https://vercel.com) и войдите через GitHub
2. Нажмите **"Add New Project"**
3. Выберите ваш репозиторий `family-budget-app`
4. Vercel автоматически определит Vite — нажмите **Deploy**
5. Через 1 минуту получите ссылку вида `family-budget-app.vercel.app`

### Вариант 2: GitHub Pages

1. Установите `gh-pages`:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Добавьте в `vite.config.js`:
   ```js
   base: '/family-budget-app/',
   ```

3. Добавьте в `package.json` в раздел `scripts`:
   ```json
   "deploy": "npm run build && gh-pages -d dist"
   ```

4. Запустите:
   ```bash
   npm run deploy
   ```

5. В настройках репозитория: Settings → Pages → Source: `gh-pages` branch

### Вариант 3: Netlify

1. Зайдите на [netlify.com](https://netlify.com)
2. Перетащите папку `dist` (после `npm run build`) на страницу деплоя
3. Или подключите GitHub репозиторий для автодеплоя

---

## 📂 Структура проекта

```
family-budget-app/
├── index.html          # HTML точка входа
├── package.json        # Зависимости и скрипты
├── vite.config.js      # Настройки сборщика Vite
├── .gitignore          # Игнорируемые файлы
├── README.md           # Документация
└── src/
    ├── main.jsx        # Точка входа React
    └── App.jsx         # Основной компонент приложения
```

---

## 🛠 Технологии

| Технология | Назначение |
|-----------|-----------|
| React 18 | UI фреймворк |
| Vite 5 | Сборщик и dev-сервер |
| Recharts | Графики и диаграммы |
| CSS | Стилизация (тёмная тема) |

---

## 🗺 Дорожная карта

- [ ] Бэкенд на Node.js + PostgreSQL
- [ ] Реальная аутентификация (JWT + OAuth)
- [ ] Сохранение данных в базу
- [ ] Мультивалютность с API курсов
- [ ] Push-уведомления
- [ ] Экспорт в Excel / PDF
- [ ] PWA — офлайн режим
- [ ] Мобильное приложение (React Native)

---

## 📄 Лицензия

MIT
