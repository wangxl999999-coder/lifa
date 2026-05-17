const app = getApp()

Page({
  data: {
    stylistId: null,
    stylistName: '',
    serviceId: null,
    serviceName: '',
    price: 0,
    vipPrice: 0,
    showPrice: 0,
    isVip: false,
    balance: 0,
    dateList: [],
    selectedDate: '',
    timeList: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
    selectedTime: '',
    customerName: '',
    customerPhone: '',
    remark: '',
    payMethod: 'wechat'
  },

  onLoad(options) {
    this.setData({
      stylistId: options.stylistId,
      stylistName: decodeURIComponent(options.stylistName),
      serviceId: options.serviceId,
      serviceName: decodeURIComponent(options.serviceName),
      price: parseFloat(options.price),
      vipPrice: parseFloat(options.vipPrice) || 0
    })
    this.generateDateList()
    this.loadUserInfo()
  },

  generateDateList() {
    const dateList = []
    const weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    for (let i = 0; i < 7; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      dateList.push({
        date: date.toISOString().split('T')[0],
        week: i === 0 ? '今天' : weeks[date.getDay()],
        day: date.getDate() + '日'
      })
    }
    this.setData({
      dateList,
      selectedDate: dateList[0].date
    })
  },

  loadUserInfo() {
    if (!app.globalData.token) {
      wx.navigateTo({
        url: '/pages/auth/login'
      })
      return
    }
    app.request({
      url: '/user/info'
    }).then(res => {
      const isVip = res.data.is_vip === 1
      const showPrice = isVip && this.data.vipPrice ? this.data.vipPrice : this.data.price
      this.setData({
        isVip,
        balance: res.data.balance,
        showPrice,
        customerName: res.data.nickname || '',
        customerPhone: res.data.phone || ''
      })
    })
  },

  selectDate(e) {
    this.setData({
      selectedDate: e.currentTarget.dataset.date
    })
  },

  selectTime(e) {
    this.setData({
      selectedTime: e.currentTarget.dataset.time
    })
  },

  onNameInput(e) {
    this.setData({
      customerName: e.detail.value
    })
  },

  onPhoneInput(e) {
    this.setData({
      customerPhone: e.detail.value
    })
  },

  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    })
  },

  selectPayMethod(e) {
    this.setData({
      payMethod: e.currentTarget.dataset.method
    })
  },

  submitBooking() {
    if (!this.data.selectedDate) {
      wx.showToast({
        title: '请选择预约日期',
        icon: 'none'
      })
      return
    }
    if (!this.data.selectedTime) {
      wx.showToast({
        title: '请选择预约时间',
        icon: 'none'
      })
      return
    }
    if (!this.data.customerName) {
      wx.showToast({
        title: '请输入姓名',
        icon: 'none'
      })
      return
    }
    if (!this.data.customerPhone) {
      wx.showToast({
        title: '请输入手机号',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '提交中...'
    })

    app.request({
      url: '/appointments',
      method: 'POST',
      data: {
        stylistId: this.data.stylistId,
        serviceId: this.data.serviceId,
        serviceName: this.data.serviceName,
        appointmentDate: this.data.selectedDate,
        appointmentTime: this.data.selectedTime,
        customerName: this.data.customerName,
        customerPhone: this.data.customerPhone,
        remark: this.data.remark,
        price: this.data.showPrice
      }
    }).then(res => {
      wx.hideLoading()
      if (this.data.payMethod === 'balance') {
        this.processPayment(res.data.id)
      } else {
        wx.redirectTo({
          url: `/pages/booking/success?orderNo=${res.data.orderNo}`
        })
      }
    }).catch(() => {
      wx.hideLoading()
    })
  },

  processPayment(orderId) {
    app.request({
      url: '/pay',
      method: 'POST',
      data: {
        orderId,
        useBalance: true
      }
    }).then(res => {
      wx.redirectTo({
        url: `/pages/booking/success?orderNo=${res.data.orderNo || ''}&paid=1`
      })
    })
  }
})