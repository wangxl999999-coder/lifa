const app = getApp()

Page({
  data: {
    stylistId: null,
    stylist: {}
  },

  onLoad(options) {
    this.setData({
      stylistId: options.id
    })
    this.loadStylistDetail()
  },

  loadStylistDetail() {
    app.request({
      url: `/stylists/${this.data.stylistId}`
    }).then(res => {
      this.setData({
        stylist: res.data
      })
    })
  },

  selectService(e) {
    const service = e.currentTarget.dataset.service
    const stylist = this.data.stylist
    wx.navigateTo({
      url: `/pages/booking/booking?stylistId=${stylist.id}&stylistName=${encodeURIComponent(stylist.name)}&serviceId=${service.id}&serviceName=${encodeURIComponent(service.name)}&price=${service.price}&vipPrice=${service.vip_price}`
    })
  }
})