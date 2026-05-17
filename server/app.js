const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const jwt = require('jsonwebtoken')
const db = require('./database')
const moment = require('moment')

const app = express()
const PORT = 3000
const JWT_SECRET = 'barbershop-secret-key-2024'

app.use(cors())
app.use(bodyParser.json())

const generateOrderNo = () => {
  return 'ORD' + moment().format('YYYYMMDDHHmmss') + Math.floor(Math.random() * 10000)
}

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    return res.json({ code: 401, msg: '未登录' })
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.userId = decoded.userId
    next()
  } catch (err) {
    return res.json({ code: 401, msg: '登录已过期' })
  }
}

app.post('/api/auth/login', (req, res) => {
  const { code } = req.body
  const mockOpenid = 'mock_openid_' + Date.now()
  
  db.get('SELECT * FROM users WHERE openid = ?', [mockOpenid], (err, user) => {
    if (err) {
      return res.json({ code: -1, msg: '数据库错误' })
    }
    
    if (user) {
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' })
      res.json({ code: 0, data: { user, token } })
    } else {
      db.run('INSERT INTO users (openid, nickname, avatar) VALUES (?, ?, ?)', 
        [mockOpenid, '微信用户', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=user%20avatar&image_size=square'],
        function(err) {
          if (err) {
            return res.json({ code: -1, msg: '注册失败' })
          }
          const userId = this.lastID
          db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
            const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
            res.json({ code: 0, data: { user, token } })
          })
        }
      )
    }
  })
})

app.get('/api/stylists', (req, res) => {
  db.all('SELECT * FROM stylists ORDER BY rating DESC', (err, stylists) => {
    if (err) {
      return res.json({ code: -1, msg: '查询失败' })
    }
    res.json({ code: 0, data: stylists })
  })
})

app.get('/api/stylists/:id', (req, res) => {
  const { id } = req.params
  db.get('SELECT * FROM stylists WHERE id = ?', [id], (err, stylist) => {
    if (err) {
      return res.json({ code: -1, msg: '查询失败' })
    }
    db.all('SELECT * FROM services WHERE stylist_id = ?', [id], (err, services) => {
      db.all('SELECT * FROM portfolios WHERE stylist_id = ?', [id], (err, portfolios) => {
        res.json({ code: 0, data: { ...stylist, services, portfolios } })
      })
    })
  })
})

app.get('/api/services', (req, res) => {
  db.all('SELECT s.*, st.name as stylist_name FROM services s LEFT JOIN stylists st ON s.stylist_id = st.id', (err, services) => {
    if (err) {
      return res.json({ code: -1, msg: '查询失败' })
    }
    res.json({ code: 0, data: services })
  })
})

app.post('/api/appointments', authMiddleware, (req, res) => {
  const { stylistId, serviceId, serviceName, appointmentDate, appointmentTime, customerName, customerPhone, remark, price } = req.body
  const orderNo = generateOrderNo()
  
  db.run(`INSERT INTO appointments (order_no, user_id, stylist_id, service_id, service_name, appointment_date, appointment_time, customer_name, customer_phone, remark, price) 
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [orderNo, req.userId, stylistId, serviceId, serviceName, appointmentDate, appointmentTime, customerName, customerPhone, remark, price],
    function(err) {
      if (err) {
        return res.json({ code: -1, msg: '预约失败' })
      }
      res.json({ code: 0, data: { orderNo, id: this.lastID } })
    }
  )
})

app.get('/api/appointments', authMiddleware, (req, res) => {
  const { status } = req.query
  let sql = `SELECT a.*, s.name as stylist_name, s.avatar as stylist_avatar 
             FROM appointments a 
             LEFT JOIN stylists s ON a.stylist_id = s.id 
             WHERE a.user_id = ?`
  let params = [req.userId]
  
  if (status !== undefined) {
    sql += ' AND a.status = ?'
    params.push(status)
  }
  
  sql += ' ORDER BY a.created_at DESC'
  
  db.all(sql, params, (err, appointments) => {
    if (err) {
      return res.json({ code: -1, msg: '查询失败' })
    }
    res.json({ code: 0, data: appointments })
  })
})

app.get('/api/appointments/:id', authMiddleware, (req, res) => {
  db.get(`SELECT a.*, s.name as stylist_name, s.avatar as stylist_avatar 
          FROM appointments a 
          LEFT JOIN stylists s ON a.stylist_id = s.id 
          WHERE a.id = ? AND a.user_id = ?`, 
    [req.params.id, req.userId], 
    (err, appointment) => {
      if (err) {
        return res.json({ code: -1, msg: '查询失败' })
      }
      res.json({ code: 0, data: appointment })
    }
  )
})

app.post('/api/appointments/:id/cancel', authMiddleware, (req, res) => {
  db.run('UPDATE appointments SET status = 3 WHERE id = ? AND user_id = ?', 
    [req.params.id, req.userId], 
    (err) => {
      if (err) {
        return res.json({ code: -1, msg: '取消失败' })
      }
      res.json({ code: 0, msg: '取消成功' })
    }
  )
})

app.post('/api/pay', authMiddleware, (req, res) => {
  const { orderId, useBalance } = req.body
  
  db.get('SELECT * FROM appointments WHERE id = ? AND user_id = ?', [orderId, req.userId], (err, order) => {
    if (err || !order) {
      return res.json({ code: -1, msg: '订单不存在' })
    }
    
    if (useBalance) {
      db.get('SELECT * FROM users WHERE id = ?', [req.userId], (err, user) => {
        if (user.balance >= order.price) {
          db.run('UPDATE users SET balance = balance - ? WHERE id = ?', [order.price, req.userId], (err) => {
            db.run('UPDATE appointments SET pay_status = 1 WHERE id = ?', [orderId], (err) => {
              res.json({ code: 0, msg: '支付成功' })
            })
          })
        } else {
          res.json({ code: -1, msg: '余额不足' })
        }
      })
    } else {
      db.run('UPDATE appointments SET pay_status = 1 WHERE id = ?', [orderId], (err) => {
        res.json({ code: 0, msg: '支付成功' })
      })
    }
  })
})

app.get('/api/user/info', authMiddleware, (req, res) => {
  db.get('SELECT * FROM users WHERE id = ?', [req.userId], (err, user) => {
    if (err) {
      return res.json({ code: -1, msg: '查询失败' })
    }
    res.json({ code: 0, data: user })
  })
})

app.put('/api/user/info', authMiddleware, (req, res) => {
  const { nickname, avatar, phone } = req.body
  db.run('UPDATE users SET nickname = ?, avatar = ?, phone = ? WHERE id = ?', 
    [nickname, avatar, phone, req.userId], 
    (err) => {
      if (err) {
        return res.json({ code: -1, msg: '更新失败' })
      }
      db.get('SELECT * FROM users WHERE id = ?', [req.userId], (err, user) => {
        res.json({ code: 0, data: user })
      })
    }
  )
})

app.post('/api/recharge', authMiddleware, (req, res) => {
  const { amount } = req.body
  const giftAmount = amount >= 500 ? 50 : amount >= 300 ? 20 : 0
  
  db.run('INSERT INTO recharge_records (user_id, amount, gift_amount, pay_type) VALUES (?, ?, ?, ?)',
    [req.userId, amount, giftAmount, 'wechat'],
    function(err) {
      if (err) {
        return res.json({ code: -1, msg: '充值失败' })
      }
      db.run('UPDATE users SET balance = balance + ?, is_vip = 1 WHERE id = ?', 
        [amount + giftAmount, req.userId], 
        (err) => {
          res.json({ code: 0, data: { amount: amount + giftAmount } })
        }
      )
    }
  )
})

app.get('/api/recharge-records', authMiddleware, (req, res) => {
  db.all('SELECT * FROM recharge_records WHERE user_id = ? ORDER BY created_at DESC', [req.userId], (err, records) => {
    if (err) {
      return res.json({ code: -1, msg: '查询失败' })
    }
    res.json({ code: 0, data: records })
  })
})

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`)
})