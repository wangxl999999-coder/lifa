Page({
  data: {
    orderNo: '',
    paid: false
  },

  onLoad(options) {
    this.setData({
      orderNo: options.orderNo || '',
      paid: options.paid === '1'
    })
  },

  goToOrders() {
    wx.switchTab({
      url: '/pages/order/list'
    })
  },

  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    })
  }
})