import express from 'express';
import session from 'express-session';
import { Sequelize, DataTypes } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';
const PORT = 3000;
const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: 'database.sqlite',
    logging: false
});

try {
    sequelize.authenticate();
    console.log('Соединение с БД было успешно установлено');
} catch (e) {
    console.log('Невозможно выполнить подключение к БД: ', e);
}

const Roles = sequelize.define('Roles', {
    role_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    role_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            len: [2, 50]
        }
    },
}, {
    tableName: 'Roles',
    timestamps: true
});

//Клиенты
const Clients = sequelize.define('Clients', {
    client_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    client_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            len: [2, 50]
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: false
    },
    password: {
        type: DataTypes.STRING(40),
        allowNull: false,
        validate: {
            len: [6, 40]
        }
    },
    role_code: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Roles,
            key: 'role_code'
        }
    },
}, {
    tableName: 'Clients',
    timestamps: true
});

//Мастера
const Masters = sequelize.define('Masters', {
    master_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    master_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            len: [2, 50]
        }
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: false
    },
    specialization: {
        type: DataTypes.STRING,
        allowNull: false
    },
    experience: {
        type: DataTypes.INTEGER,
        allowNull: false,
        comment: 'Стаж в годах'
    }
}, {
    tableName: 'Masters',
    timestamps: false
});

//Металлы
const Metals = sequelize.define('Metals', {
    metal_type_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    cost_per_gram: {
        type: DataTypes.FLOAT,
        allowNull: false
    }
}, {
    tableName: 'Metals',
    timestamps: false
});

//Вставки
const Inserts = sequelize.define('Inserts', {
    insert_type_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    weight: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 0
    },
    cost_per_gram: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    availability_flag: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true
    }
}, {
    tableName: 'Inserts',
    timestamps: false
});

//Статус заказа
const OrderStatus = sequelize.define('OrderStatus', {
    status_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'OrderStatus',
    timestamps: false
});

//Типы украшений
const JewelryTypes = sequelize.define('JewelryTypes', {
    jewelry_type_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'JewelryTypes',
    timestamps: false
});

//Заказы
const Orders = sequelize.define('Orders', {
    order_code: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    metal_weight_grams: {
        type: DataTypes.FLOAT,
        allowNull: false
    },
    detailed_description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    total_cost: {
        type: DataTypes.FLOAT,
        allowNull: false
    }
}, {
    tableName: 'Orders',
    timestamps: false
});

// Ассоциации
Clients.belongsTo(Roles, { foreignKey: 'role_code' });
Roles.hasMany(Clients, { foreignKey: 'role_code' });

Orders.belongsTo(Clients, { foreignKey: 'client_code' });
Orders.belongsTo(Masters, { foreignKey: 'master_code' });
Orders.belongsTo(JewelryTypes, { foreignKey: 'jewelry_type_code' });
Orders.belongsTo(Metals, { foreignKey: 'metal_type_code' });
Orders.belongsTo(Inserts, { foreignKey: 'insert_type_code' });
Orders.belongsTo(OrderStatus, { foreignKey: 'status_code' });

Clients.hasMany(Orders, { foreignKey: 'client_code' });
Masters.hasMany(Orders, { foreignKey: 'master_code' });

async function syncDatabase() {
    try {
        await sequelize.sync({ force: true });
        console.log('База данных и таблицы созданы успешно');

        await OrderStatus.bulkCreate([
            { name: 'Новый' },
            { name: 'В работе' },
            { name: 'Готов' },
            { name: 'Выдан' },
            { name: 'Отменен' }
        ]);

        await JewelryTypes.bulkCreate([
            { name: 'Кольцо' },
            { name: 'Цепочкка' }
        ]);

        await Inserts.bulkCreate([
            { name: 'Брилиант' },
            { name: 'Лазурит' },
        ]);

        await Metals.bulkCreate([
            { name: 'Серебро', cost_per_gram: 190 },
            { name: 'Золото', cost_per_gram: 290 },
        ])

        await Roles.bulkCreate([
            { role_name: 'Клиент' },
            { role_name: 'Мастер' },
            { role_name: 'Администратор' }

        ]);

        const client1 = await Clients.create({ client_name: 'Иван Иванов', email: 'ivan@mail.ru', phone: '79991234567', password: '123456', role_code: 1 });
        const client2 = await Clients.create({ client_name: 'Мария Петрова', email: 'maria@mail.ru', phone: '79997654321', password: '456789', role_code: 1 });
        const client3 = await Clients.create({ client_name: 'Алексей Ювелиров', email: 'alec@mail.ru', phone: '79998887766', password: '789012', role_code: 2 });
        const admin1 = await Clients.create({ client_name: 'Адам Админов', email: 'admin@mail.com', phone: '89878905739', password: '654321', role_code: 3});

        const master1 = await Masters.create({ master_name: 'Алексей Ювелиров', phone: '79998887766', specialization: 'Кольца', experience: 5 });
        const master2 = await Masters.create({ master_name: 'Ольга Мастерова', phone: '79993334455', specialization: 'Серьги', experience: 8 });

            await Orders.bulkCreate([
                { metal_weight_grams: 30, detailed_description: 'Мяумяу', total_cost: 4000, client_code: client1.client_code, master_code: master1.master_code, jewelry_type_code: 1, metal_type_code: 1, insert_type_code: 1, status_code: 3 },
                { metal_weight_grams: 28, detailed_description: 'Гавгав', total_cost: 4242.42, client_code: client1.client_code, master_code: master2.master_code, jewelry_type_code: 2, metal_type_code: 1, insert_type_code: 2, status_code: 1 },
                { metal_weight_grams: 69, detailed_description: 'Фырфры', total_cost: 8008.23, client_code: client2.client_code, master_code: master2.master_code, jewelry_type_code: 2, metal_type_code: 1, insert_type_code: 1, status_code: 4 }
            ]);

        console.log('Все данные добавлены в БД!');
    } catch (error) {
        console.error('Ошибка при создании базы данных:', error);
    }
};

syncDatabase();

app.use(express.urlencoded({ extended: true }));
app.use(
    session({
        secret: 'secret-key',
        resave: false,
        saveUninitialized: false,
    })
);

app.use(express.static(path.join(__dirname, 'public')));

function isAuthenticated(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/login');
    }
}

function hasRole(roleName) {
    return async (req, res, next) => {
        if (req.session.user) {
            const user = await Clients.findByPk(req.session.user.client_code, {
                include: [{
                    model: Roles,
                    required: true
                }]
            });
            if (user && user.Role.role_name === roleName) {
                next();
            } else {
                res.status(403).send('Доступ запрещён');
            }
        } else {
            res.redirect('/login');
        }
    };
}

app.get('/', (req, res) => {
    if (req.session.user) {
        res.redirect('/profile');
    } else {
        res.redirect('/login');
    }
});

app.get('/register', async (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.post('/register', async (req, res) => {
    const { client_name, password, email, phone, role_code } = req.body;
    try {
        const role = await Roles.findByPk(role_code);
        if (!role) {
            return res.status(400).send('Роль не найдена');
        }

        const newClient = await Clients.create({
            client_name,
            password,
            email,
            phone: phone,
            role_code: parseInt(role_code)
        });

        res.redirect('/login');
    } catch (error) {
        res.status(400).send('Ошибка регистрации: ' + error.message);
    }
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.post('/login', async (req, res) => {
    const { client_name, password } = req.body;
    try {
        const user = await Clients.findOne({
            where: { client_name, password },
            include: [{
                model: Roles,
                required: true
            }]
        });
        if (user) {
            req.session.user = {
                client_code: user.client_code,
                client_name: user.client_name,
                role: user.Role.role_name
            };
            res.redirect('/profile');
        } else {
            res.status(401).send('Неверный логин или пароль!');
        }
    } catch (error) {
        res.status(500).send('Ошибка сервера: ' + error.message);
    }
});

app.get('/profile', isAuthenticated, (req, res) => {
    res.render('profile', { user: req.session.user });
});

app.get('/master', isAuthenticated, hasRole('Мастер'), async (req, res) => {
    try {
        const orders = await Orders.findAll({
            include: [
                { model: Clients, attributes: ['client_name'] },
                { model: Masters, attributes: ['master_name'] },
                { model: JewelryTypes, attributes: ['name'] },
                { model: Metals, attributes: ['name'] },
                { model: Inserts, attributes: ['name'] },
                { model: OrderStatus, attributes: ['name'] }
            ],
            order: [['order_code', 'ASC']]
        });

        const statuses = await OrderStatus.findAll();
        
        res.render('master', { 
            orders: orders,
            statuses: statuses
        });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/update-order/:orderCode', isAuthenticated, hasRole('Мастер'), async (req, res) => {
    try {
        const { orderCode } = req.params;
        const { metal_weight_grams, total_cost, status_code, detailed_description } = req.body;

        await Orders.update({
            metal_weight_grams: parseFloat(metal_weight_grams),
            total_cost: parseFloat(total_cost),
            status_code: parseInt(status_code),
            detailed_description
        }, {
            where: { order_code: orderCode }
        });

        res.redirect('/master');
    } catch (error) {
        res.status(400).send('Ошибка обновления заказа: ' + error.message);
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.log('Ошибка при выходе:', err);
            return res.status(500).send('Ошибка при выходе');
        }
        res.redirect('/login');
    });
});

app.get('/create-order', isAuthenticated, async (req, res) => {
    try {
        const masters = await Masters.findAll();
        const jewelryTypes = await JewelryTypes.findAll();
        const metals = await Metals.findAll();
        const inserts = await Inserts.findAll();
        
        res.render('create-order', {
            masters: masters,
            jewelryTypes: jewelryTypes,
            metals: metals,
            inserts: inserts
        });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/create-order', isAuthenticated, async (req, res) => {
    try {
        const { metal_weight_grams, detailed_description, master_code, jewelry_type_code, metal_type_code, insert_type_code } = req.body;
        
        const metal = await Metals.findByPk(metal_type_code);
        const total_cost = metal_weight_grams * metal.cost_per_gram;
        
        await Orders.create({
            metal_weight_grams: parseFloat(metal_weight_grams),
            detailed_description,
            total_cost,
            client_code: req.session.user.client_code,
            master_code: parseInt(master_code),
            jewelry_type_code: parseInt(jewelry_type_code),
            metal_type_code: parseInt(metal_type_code),
            insert_type_code: parseInt(insert_type_code),
            status_code: 1 
        });
        
        res.redirect('/profile');
    } catch (error) {
        res.status(400).send('Ошибка создания заказа: ' + error.message);
    }
});

app.get('/admin', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const metals = await Metals.findAll();
        const inserts = await Inserts.findAll();
        const jewelryTypes = await JewelryTypes.findAll();
        const masters = await Masters.findAll();

        res.render('admin', {
            metals: metals,
            inserts: inserts,
            jewelryTypes: jewelryTypes,
            masters: masters
        });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/admin/add-metal', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name, cost_per_gram } = req.body;
        await Metals.create({
            name,
            cost_per_gram: parseFloat(cost_per_gram)
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка добавления металла: ' + error.message);
    }
});

app.post('/admin/add-insert', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name, weight, quantity, cost_per_gram } = req.body;
        await Inserts.create({
            name,
            weight: weight ? parseFloat(weight) : null,
            quantity: quantity ? parseInt(quantity) : null,
            cost_per_gram: cost_per_gram ? parseFloat(cost_per_gram) : null
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка добавления вставки: ' + error.message);
    }
});

app.post('/admin/add-jewelry-type', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name, description } = req.body;
        await JewelryTypes.create({
            name,
            description: description || null
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка добавления типа украшения: ' + error.message);
    }
});

app.post('/admin/add-master', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { master_name, phone, specialization, experience } = req.body;
        await Masters.create({
            master_name,
            phone,
            specialization,
            experience: parseInt(experience)
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка добавления мастера: ' + error.message);
    }
});

app.get('/admin/edit-metal/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const metal = await Metals.findByPk(req.params.id);
        res.render('edit-metal', { metal: metal });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/admin/update-metal/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name, cost_per_gram } = req.body;
        await Metals.update({
            name,
            cost_per_gram: parseFloat(cost_per_gram)
        }, {
            where: { metal_type_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка обновления металла: ' + error.message);
    }
});

app.post('/admin/delete-metal/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        await Metals.destroy({
            where: { metal_type_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка удаления металла: ' + error.message);
    }
});

app.get('/admin/edit-insert/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const insert = await Inserts.findByPk(req.params.id);
        res.render('edit-insert', { insert: insert });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/admin/update-insert/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name, weight, quantity, cost_per_gram, availability_flag } = req.body;
        await Inserts.update({
            name,
            weight: weight ? parseFloat(weight) : null,
            quantity: quantity ? parseInt(quantity) : null,
            cost_per_gram: cost_per_gram ? parseFloat(cost_per_gram) : null,
            availability_flag: availability_flag === 'true'
        }, {
            where: { insert_type_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка обновления вставки: ' + error.message);
    }
});

app.post('/admin/delete-insert/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        await Inserts.destroy({
            where: { insert_type_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка удаления вставки: ' + error.message);
    }
});

app.get('/admin/edit-jewelry-type/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const jewelryType = await JewelryTypes.findByPk(req.params.id);
        res.render('edit-jewelry-type', { jewelryType: jewelryType });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/admin/update-jewelry-type/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name, description } = req.body;
        await JewelryTypes.update({
            name,
            description: description || null
        }, {
            where: { jewelry_type_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка обновления типа украшения: ' + error.message);
    }
});

app.post('/admin/delete-jewelry-type/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        await JewelryTypes.destroy({
            where: { jewelry_type_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка удаления типа украшения: ' + error.message);
    }
});

app.get('/admin/edit-master/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const master = await Masters.findByPk(req.params.id);
        res.render('edit-master', { master: master });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/admin/update-master/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { master_name, phone, specialization, experience } = req.body;
        await Masters.update({
            master_name,
            phone,
            specialization,
            experience: parseInt(experience)
        }, {
            where: { master_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка обновления мастера: ' + error.message);
    }
});

app.post('/admin/delete-master/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        await Masters.destroy({
            where: { master_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка удаления мастера: ' + error.message);
    }
});

app.get('/admin/edit-order-status/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const status = await OrderStatus.findByPk(req.params.id);
        res.render('edit-order-status', { status: status });
    } catch (error) {
        res.status(500).send('Ошибка: ' + error.message);
    }
});

app.post('/admin/update-order-status/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        const { name } = req.body;
        await OrderStatus.update({
            name
        }, {
            where: { status_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка обновления статуса заказа: ' + error.message);
    }
});

app.post('/admin/delete-order-status/:id', isAuthenticated, hasRole('Администратор'), async (req, res) => {
    try {
        await OrderStatus.destroy({
            where: { status_code: req.params.id }
        });
        res.redirect('/admin');
    } catch (error) {
        res.status(400).send('Ошибка удаления статуса заказа: ' + error.message);
    }
});

app.use((req, res) => {
    res.status(404).render('404', { 
        user: req.session.user || null 
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Что-то пошло не так!');
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});