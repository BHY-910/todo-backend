// ============================================================
//  server.js - 修正版（在 new Low 时传入默认数据）
// ============================================================

const express = require('express');
const cors = require('cors');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ---------- 初始化数据库（带默认数据） ----------
const adapter = new JSONFile('db.json');

// 🔑 关键：在 new Low 时直接传入默认数据
const defaultData = {
    tasks: [
        { id: 1, text: '学习全栈开发', date: new Date().toISOString().slice(0,10), startTime: '09:00', endTime: '12:00', completed: false },
        { id: 2, text: '写一个共享待办清单', date: new Date().toISOString().slice(0,10), startTime: '14:00', endTime: '17:00', completed: false }
    ],
    nextId: 3
};

const db = new Low(adapter, defaultData);

// ---------- API 接口 ----------

// 获取所有任务
app.get('/api/tasks', async (req, res) => {
    await db.read();
    res.json(db.data.tasks);
});

// 添加任务
app.post('/api/tasks', async (req, res) => {
    const { text, date, startTime, endTime } = req.body;
    if (!text || text.trim() === '') {
        return res.status(400).json({ error: '任务内容不能为空' });
    }
    await db.read();
    const newTask = {
        id: db.data.nextId++,
        text: text.trim(),
        date: date || new Date().toISOString().slice(0, 10),
        startTime: startTime || '',
        endTime: endTime || '',
        completed: false
    };
    db.data.tasks.push(newTask);
    await db.write();
    res.json(newTask);
});

// 切换任务状态
app.put('/api/tasks/:id/toggle', async (req, res) => {
    const id = parseInt(req.params.id);
    await db.read();
    const task = db.data.tasks.find(t => t.id === id);
    if (!task) return res.status(404).json({ error: '任务不存在' });
    task.completed = !task.completed;
    await db.write();
    res.json(task);
});

// 删除任务
app.delete('/api/tasks/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    await db.read();
    db.data.tasks = db.data.tasks.filter(t => t.id !== id);
    await db.write();
    res.json({ success: true });
});

// 清空所有任务
app.delete('/api/tasks', async (req, res) => {
    await db.read();
    db.data.tasks = [];
    db.data.nextId = 1;
    await db.write();
    res.json({ success: true });
});

// 重置默认
app.post('/api/tasks/reset', async (req, res) => {
    await db.read();
    db.data.tasks = [
        { id: 1, text: '学习全栈开发', date: new Date().toISOString().slice(0,10), startTime: '09:00', endTime: '12:00', completed: false },
        { id: 2, text: '写一个共享待办清单', date: new Date().toISOString().slice(0,10), startTime: '14:00', endTime: '17:00', completed: false }
    ];
    db.data.nextId = 3;
    await db.write();
    res.json({ success: true });
});

// ---------- 启动服务器 ----------
app.listen(PORT, async () => {
    await db.read();
    console.log(`✅ 服务器运行在 http://localhost:${PORT}`);
    console.log(`📋 访问地址：http://localhost:${PORT}`);
    console.log(`📌 测试 API：http://localhost:${PORT}/api/tasks`);
});