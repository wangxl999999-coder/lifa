const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.join(__dirname, 'barbershop.db')
const db = new sqlite3.Database(dbPath)

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    openid VARCHAR(100) UNIQUE NOT NULL,
    nickname VARCHAR(100),
    avatar VARCHAR(500),
    phone VARCHAR(20),
    balance DECIMAL(10,2) DEFAULT 0,
    is_vip INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS stylists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    avatar VARCHAR(500),
    bio TEXT,
    skills VARCHAR(500),
    experience INTEGER DEFAULT 0,
    rating DECIMAL(3,1) DEFAULT 5.0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    vip_price DECIMAL(10,2),
    duration INTEGER DEFAULT 60,
    stylist_id INTEGER,
    FOREIGN KEY (stylist_id) REFERENCES stylists(id)
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS portfolios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stylist_id INTEGER,
    image VARCHAR(500) NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stylist_id) REFERENCES stylists(id)
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no VARCHAR(50) UNIQUE NOT NULL,
    user_id INTEGER NOT NULL,
    stylist_id INTEGER NOT NULL,
    service_id INTEGER NOT NULL,
    service_name VARCHAR(100),
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(20) NOT NULL,
    customer_name VARCHAR(50),
    customer_phone VARCHAR(20),
    remark TEXT,
    price DECIMAL(10,2) NOT NULL,
    status INTEGER DEFAULT 0,
    pay_status INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (stylist_id) REFERENCES stylists(id),
    FOREIGN KEY (service_id) REFERENCES services(id)
  )`)

  db.run(`CREATE TABLE IF NOT EXISTS recharge_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    gift_amount DECIMAL(10,2) DEFAULT 0,
    pay_type VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`)

  const stmt = db.prepare('INSERT OR IGNORE INTO stylists (name, avatar, bio, skills, experience, rating) VALUES (?, ?, ?, ?, ?, ?)')
  const stylists = [
    ['阿明', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20hairdresser%20portrait&image_size=square_hd', '从事美发行业10年，曾在上海顶级沙龙担任首席设计师，擅长各种潮流发型设计', '潮流烫染、精剪造型、男士油头', 10, 4.9],
    ['Lisa', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20hairdresser%20portrait&image_size=square_hd', '8年美发经验，专注女士发型设计，曾赴日韩学习先进技术', '女士造型、韩式发型、烫发、染发', 8, 4.8],
    ['王师傅', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20barber%20portrait&image_size=square_hd', '15年资深发型师，传统剪发技艺精湛，深受老顾客喜爱', '传统剪发、中老年发型、护理', 15, 4.7],
    ['小雨', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=young%20fashion%20hairdresser&image_size=square_hd', '新锐发型师，紧跟时尚潮流，擅长年轻群体发型设计', '潮色、接发、造型设计', 5, 4.9]
  ]
  stylists.forEach(s => stmt.run(s))
  stmt.finalize()

  const serviceStmt = db.prepare('INSERT OR IGNORE INTO services (name, description, price, vip_price, duration, stylist_id) VALUES (?, ?, ?, ?, ?, ?)')
  const services = [
    ['精剪造型', '专业发型设计，根据脸型气质定制', 68, 58, 45, 1],
    ['潮流烫发', '进口药水，不伤发质', 298, 258, 120, 1],
    ['时尚染发', '植物染发剂，颜色持久', 268, 228, 90, 1],
    ['女士精剪', '根据气质定制', 88, 75, 50, 2],
    ['韩式烫发', '韩国流行烫发技术', 368, 318, 150, 2],
    ['护理套餐', '深层护理，修复受损发质', 198, 168, 60, 2],
    ['男士精剪', '专业男士发型设计', 58, 48, 30, 3],
    ['传统剪发', '经典发型', 38, 32, 25, 3],
    ['潮色染发', '流行色彩定制', 398, 348, 120, 4],
    ['无痕接发', '纳米无痕接发技术', 688, 598, 180, 4],
    ['造型设计', '日常造型打理', 128, 108, 40, 4]
  ]
  services.forEach(s => serviceStmt.run(s))
  serviceStmt.finalize()

  console.log('数据库初始化完成')
})

module.exports = db