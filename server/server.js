const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Путь к файлу с данными
const dataFilePath = path.join(__dirname, 'data.json');

// Функция для загрузки данных из файла
function loadData() {
  try {
    if (fs.existsSync(dataFilePath)) {
      const rawData = fs.readFileSync(dataFilePath, 'utf8');
      return JSON.parse(rawData);
    }
  } catch (err) {
    console.error('Ошибка при загрузке данных:', err);
  }
  return [];
}

// Функция для сохранения данных в файл
function saveData(data) {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Ошибка при сохранении данных:', err);
  }
}

// Функция для инициализации данных
function initializeData() {
  const initialData = [
    {
      "id": 1,
      "client": "Ivan Petrov",
      "car": "Toyota Camry 2015",
      "service": "Oil change",
      "price": 3500,
      "date": "2025-10-05",
      "status": "completed",
      "payment_amount": 3500,
      "comments": "Service completed successfully",
      "cancellation_reason": null
    },
    {
      "id": 2,
      "client": "Alexey Smirnov",
      "car": "Honda Civic 2018",
      "service": "Brake pads replacement",
      "price": 6200,
      "date": "2025-10-06",
      "status": "pending",
      "payment_amount": null,
      "comments": "",
      "cancellation_reason": null
    },
    {
      "id": 3,
      "client": "Maria Ivanova",
      "car": "Ford Focus 2017",
      "service": "Engine diagnostics",
      "price": 2000,
      "date": "2025-10-07",
      "status": "completed",
      "payment_amount": 2000,
      "comments": "All systems checked",
      "cancellation_reason": null
    },
    {
      "id": 4,
      "client": "Dmitry Orlov",
      "car": "Nissan X-Trail 2020",
      "service": "Air conditioner refill",
      "price": 2800,
      "date": "2025-10-08",
      "status": "cancelled",
      "payment_amount": null,
      "comments": "",
      "cancellation_reason": "Client cancelled the service"
    },
    {
      "id": 5,
      "client": "Olga Sokolova",
      "car": "Kia Rio 2019",
      "service": "Tire replacement",
      "price": 4500,
      "date": "2025-10-09",
      "status": "in_progress",
      "payment_amount": null,
      "comments": "Work in progress",
      "cancellation_reason": null
    }
  ];

  if (!fs.existsSync(dataFilePath)) {
    saveData(initialData);
    console.log('📁 База данных инициализирована с начальными данными');
  }
}

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// GET - Получить все записи
app.get('/api/records', (req, res) => {
  try {
    const records = loadData();
    res.status(200).json(records);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch records', details: err.message });
  }
});

// GET - Получить запись по ID
app.get('/api/records/:id', (req, res) => {
  try {
    const records = loadData();
    const record = records.find(r => r.id === parseInt(req.params.id));

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.status(200).json(record);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch record', details: err.message });
  }
});

// POST - Создать новую запись
app.post('/api/records', (req, res) => {
  try {
    const { client, car, service, price, date, status, payment_amount, comments, cancellation_reason } = req.body;

    // Валидация обязательных полей
    if (!client || !car || !service || price === undefined || !date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const records = loadData();
    const newId = records.length > 0 ? Math.max(...records.map(r => r.id)) + 1 : 1;

    const newRecord = {
      id: newId,
      client,
      car,
      service,
      price,
      date,
      status: status || 'pending',
      payment_amount: payment_amount || null,
      comments: comments || '',
      cancellation_reason: cancellation_reason || null
    };

    records.push(newRecord);
    saveData(records);

    res.status(201).json(newRecord);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create record', details: err.message });
  }
});

// PUT - Обновить запись
app.put('/api/records/:id', (req, res) => {
  try {
    const records = loadData();
    const recordIndex = records.findIndex(r => r.id === parseInt(req.params.id));

    if (recordIndex === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }

    const { client, car, service, price, date, status, payment_amount, comments, cancellation_reason } = req.body;

    // Обновляем только переданные поля
    if (client !== undefined) records[recordIndex].client = client;
    if (car !== undefined) records[recordIndex].car = car;
    if (service !== undefined) records[recordIndex].service = service;
    if (price !== undefined) records[recordIndex].price = price;
    if (date !== undefined) records[recordIndex].date = date;
    if (status !== undefined) records[recordIndex].status = status;
    if (payment_amount !== undefined) records[recordIndex].payment_amount = payment_amount;
    if (comments !== undefined) records[recordIndex].comments = comments;
    if (cancellation_reason !== undefined) records[recordIndex].cancellation_reason = cancellation_reason;

    saveData(records);

    res.status(200).json(records[recordIndex]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update record', details: err.message });
  }
});

// DELETE - Удалить запись
app.delete('/api/records/:id', (req, res) => {
  try {
    const records = loadData();
    const recordIndex = records.findIndex(r => r.id === parseInt(req.params.id));

    if (recordIndex === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }

    const deletedRecord = records.splice(recordIndex, 1);
    saveData(records);

    res.status(200).json({ message: 'Record deleted', record: deletedRecord[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete record', details: err.message });
  }
});

// Обработка ошибок для несуществующих маршрутов
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Инициализация и запуск сервера
initializeData();

app.listen(PORT, () => {
  console.log(`\n✅ Сервер запущен на порту ${PORT}`);
  console.log(`📍 API доступен по адресу: http://localhost:${PORT}/api`);
  console.log(`🔍 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`📝 Документация: server/README.md\n`);
});
