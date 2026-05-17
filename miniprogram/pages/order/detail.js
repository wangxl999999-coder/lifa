const app = getApp()

Page({
  data: {
    orderId: null,
    order: {}
  },

  onLoad(options) {
    this.setData({
      orderId: options.id
    })
    this.loadOrderDetail()
  },

  loadOrderDetail() {
    app.request({
      url: `/appointments/${this.data.orderId}`
    }).then(res => {
      this.setData({
        order: res.data
      })
    })
  },

  cancelOrder() {
    wx.showModal({
      title: '提示',
      content: '确定要取消预约吗？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: `/appointments/${this.data.orderId}/cancel`,
            method: 'POST'
          }).then(() => {
            wx.showToast({
              title: '取消成功',
              icon: 'success'
            })
            this.loadOrderDetail()
          })
        }
      }
    })
  },

  payOrder() {
    wx.showModal({
      title: '支付',
      content: '确认支付？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: '/pay',
            method: 'POST',
            data: {
              orderId: this.data.orderId,
              useBalance: false
            }
          }).then(() => {
            wx.showToast({
              title: '支付成功',
              icon: 'success'
            })
            this.loadOrderDetail()
          })
        }
      }
    })
  }
})