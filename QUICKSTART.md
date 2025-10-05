# Быстрый запуск Менеджера задач

## Вариант 1: С MongoDB Atlas (рекомендуется)

1. **Настройте MongoDB Atlas:**
   - Зарегистрируйтесь на https://www.mongodb.com/atlas
   - Создайте бесплатный кластер
   - Получите строку подключения

2. **Настройте окружение:**
   ```bash
   cd task-manager
   cp server/.env.example server/.env
   ```
   
   Отредактируйте `server/.env` и замените `MONGODB_URI` на вашу строку подключения Atlas.

3. **Установите зависимости:**
   ```bash
   npm run install-all
   ```

4. **Запустите приложение:**
   ```bash
   npm run dev
   ```

5. **Откройте браузер:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Вариант 2: С локальной MongoDB

1. **Установите MongoDB:**
   - Скачайте с https://www.mongodb.com/try/download/community
   - Установите и запустите MongoDB

2. **Запустите MongoDB:**
   ```bash
   # Windows
   start-mongodb.bat
   
   # Или вручную:
   mongod --dbpath ./data/db
   ```

3. **Следуйте шагам 2-5 из Варианта 1**

## Первое использование

1. Откройте http://localhost:3000
2. Нажмите "Регистрация"
3. Создайте аккаунт
4. Создайте первую задачу
5. Изучите аналитику

## Возможные проблемы

**Ошибка подключения к MongoDB:**
- Проверьте, что MongoDB запущена
- Проверьте строку подключения в .env
- Убедитесь, что порт 27017 свободен

**Ошибки при установке зависимостей:**
- Убедитесь, что Node.js версии 14+ установлен
- Попробуйте удалить node_modules и переустановить:
  ```bash
  rm -rf node_modules server/node_modules client/node_modules
  npm run install-all
  ```

**Порт уже используется:**
- Измените порт в server/.env (PORT=5001)
- Или остановите процесс, использующий порт
