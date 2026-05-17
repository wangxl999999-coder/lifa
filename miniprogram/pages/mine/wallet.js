const app = getApp()

Page({
  data: {
    balance: 0,
    records: []
  },

  onLoad() {
    this.loadData()
  },

  loadData() {
    this.loadUserInfo()
    this.loadRecords()
  },

  loadUserInfo() {
    app.request({
      url: '/user/info'
    }).then(res => {
      this.setData({
        balance: res.data.balance
      })
    })
  },

  loadRecords() {
    app.request({
      url: '/recharge-records'
    }).then(res => {
      this.setData({
        records: res.data
      })
    })
  },

  goToRecharge() {
    wx.navigateTo({
      url: '/pages/mine/recharge'
    })
  }
})