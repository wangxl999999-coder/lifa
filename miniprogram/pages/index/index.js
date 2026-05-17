const app = getApp()

Page({
  data: {
    stylists: [],
    services: []
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    this.loadStylists()
    this.loadServices()
  },

  loadStylists() {
    app.request({
      url: '/stylists'
    }).then(res => {
      this.setData({
        stylists: res.data.slice(0, 4)
      })
    })
  },

  loadServices() {
    app.request({
      url: '/services'
    }).then(res => {
      this.setData({
        services: res.data.slice(0, 5)
      })
    })
  },

  goToStylists() {
    wx.switchTab({
      url: '/pages/stylist/list'
    })
  },

  goToBooking() {
    wx.switchTab({
      url: '/pages/stylist/list'
    })
  },

  goToOrders() {
    wx.switchTab({
      url: '/pages/order/list'
    })
  },

  goToRecharge() {
    wx.switchTab({
      url: '/pages/mine/mine'
    })
  },

  goToStylistDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/stylist/detail?id=${id}`
    })
  }
})