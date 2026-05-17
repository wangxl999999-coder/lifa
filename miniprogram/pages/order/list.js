const app = getApp()

Page({
  data: {
    orders: [],
    currentTab: -1
  },

  onLoad() {
    this.checkLogin()
  },

  onShow() {
    this.loadOrders()
  },

  checkLogin() {
    if (!app.globalData.token) {
      wx.navigateTo({
        url: '/pages/auth/login'
      })
    }
  },

  loadOrders() {
    const status = this.data.currentTab === -1 ? undefined : this.data.currentTab
    app.request({
      url: '/appointments',
      data: status !== undefined ? { status } : {}
    }).then(res => {
      this.setData({
        orders: res.data
      })
    })
  },

  switchTab(e) {
    this.setData({
      currentTab: parseInt(e.currentTarget.dataset.tab)
    })
    this.loadOrders()
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/order/detail?id=${id}`
    })
  },

  cancelOrder(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定要取消预约吗？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: `/appointments/${id}/cancel`,
            method: 'POST'
          }).then(() => {
            wx.showToast({
              title: '取消成功',
              icon: 'success'
            })
            this.loadOrders()
          })
        }
      }
    })
  },

  payOrder(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '支付',
      content: '确认支付？',
      success: (res) => {
        if (res.confirm) {
          app.request({
            url: '/pay',
            method: 'POST',
            data: {
              orderId: id,
              useBalance: false
            }
          }).then(() => {
            wx.showToast({
              title: '支付成功',
              icon: 'success'
            })
            this.loadOrders()
          })
        }
      }
    })
  }
})