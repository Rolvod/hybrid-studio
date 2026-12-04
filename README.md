# Hybrid Studio 0.2 — Python

Новая версия использует Google Blockly вместо редактора 0.1. Установите Node.js (24 LTS рекомендуется) и Python 3. В Linux используется команда python3, в Windows — python.

```bash
npm install
npm start
```

Интернет нужен для установки npm-зависимостей. После установки редактор работает локально. В браузере index.html можно открыть после npm install, но запуск Python доступен только в Electron.

## Как пользоваться
- Перетащите блок из категории на холст. Вставляйте значения в отверстия, команды соединяйте вертикально. Масштаб — колесо мыши, кнопки +/−. Контекстное меню — дублирование и сворачивание.
- Условия: в категории «Логика» выберите «если», нажмите шестерёнку и добавьте «иначе если» и «иначе».
- Переменные: сначала создайте переменную в категории «Переменные», затем используйте её в блоках. Для += и -= есть «Изменение переменных».
- Функции: создайте функцию с результатом, добавьте аргументы через шестерёнку. Блок вызова появится в категории функций. Возврат также доступен в отдельной категории.
- «Пример» загружает демонстрацию 14 + 68. Ожидаемый вывод 82.
- Несоединённые цепочки команд выполняются в порядке расположения на холсте; для предсказуемого порядка соединяйте команды. Определения функций генератор выносит отдельно.
- Ручной Python доступен в категории «Дополнительно»; не требуется для базовых алгоритмов.
- Проекты 0.1 несовместимы: сохраните старую версию и экспортируйте её код отдельно. Новый формат хранит состояние Blockly.
- Запуск выполняет код с правами текущего пользователя, не в песочнице. Запускайте только доверенные проекты.

## Ограничения
Нет преобразования Python в блоки, полного покрытия стандартной библиотеки, классов, исключений и менеджера pip. Синтаксис JS проверен; запуск Electron/Blockly не проверен в среде сборки из-за недоступности npm registry. Это тестовая сборка.


### 0.2.1
Исправлен диалог ввода Blockly в Electron (создание и переименование переменных).

## 0.2.2
Отложенное открытие диалога переменных, изоляция событий клавиатуры и мыши, восстановление фокуса после открытия. GUI не проверен.

## 0.2.3
Категория «Локальные переменные»: присваивание, чтение, изменение внутри функции. Имена вводятся вручную (латиница, цифры, подчёркивание). Старые глобальные блоки не преобразуются автоматически. Не смешивайте глобальные и локальные блоки с одинаковым именем внутри одной функции. Автоматический список локальных имён и полноценный анализ областей видимости пока не реализованы.

## 0.3.0 — THIRD VERSION

Python only. 27 additional block types, including direct numeric input, collection operations, exceptions and local iteration. Select a block inside a function to see parameter/local-name suggestions; click a name to create a getter and connect it inside the function. Suggestions are not a full scope analyzer. Existing 0.2 JSON projects remain supported by the same loader; save a backup first. Global Blockly initialization remains unchanged. Search supports multiple words and е/ё. No GUI runtime test was performed.

## 0.6 Context[KOE] First
Linux x86_64 (в том числе Celeron без AVX): `bash install-linux.sh`, затем `npm start`. Node >=22.12, рекомендуется 24. Скрипт скачивает официальный Electron, проверяет SHA256 и распаковывает системным unzip. На других платформах: npm install, npm start. Не запускайте с sudo.
Контекст: выберите присваивание или переменную, нажмите «Подобрать блок», «Быстрое действие» либо + у свободного разъёма. Тип определяется по предшествующим присваиваниям в цепочке, неизвестные типы не угадываются. Каталог можно скрыть. Диагностика справа предупреждает о некоторых несовместимых операциях и делении на ноль; это не полный анализ Python. Поиск ранжирует совпадения слов, без нейросети. Генератор убирает только безопасный частный случай лишней инициализации и скобки у методов списка.
Проверка сборки: синтаксис JS и bash; GUI и установка Electron в среде пользователя не проверены. Перед обновлением экспортируйте проект в JSON. Импорт Python и пошаговый отладчик не входят в эту версию.

## 0.7 Deep Context
Linux x64: `bash install-linux.sh`, then `npm start`. Start also attempts installation if the binary is absent. Existing project JSON format unchanged. New toolbar wraps one selected statement, collapses, duplicates, and renames global variables. Search supports composite print length/sum/min/max for named global variables. Structure panel and syntax coloring; usage-based search tie breaking; runtime error explanations. Type inference and code cleanup remain conservative. Full function extraction and arbitrary operation replacement are not implemented. GUI runtime testing required.
