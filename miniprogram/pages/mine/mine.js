const app = getApp()

Page({
  data: {
    userInfo: {}
  },

  onLoad() {
    this.checkLogin()
  },

  onShow() {
    this.loadUserInfo()
  },

  checkLogin() {
    if (!app.globalData.token) {
      wx.navigateTo({
        url: '/pages/auth/login'
      })
    }
  },

  loadUserInfo() {
    if (!app.globalData.token) return
    app.request({
      url: '/user/info'
    }).then(res => {
      this.setData({
        userInfo: res.data
      })
    })
  },

  goToOrders() {
    wx.switchTab({
      url: '/pages/order/list'
    })
  },

  goToRecharge() {
    wx.navigateTo({
      url: '/pages/mine/recharge'
    })
  },

  goToWallet() {
    wx.navigateTo({
      url: '/pages/mine/wallet'
    })
  },

  editProfile() {
    wx.showModal({
      title: '提示',
      content: '个人信息编辑功能开发中',
      showCancel: false
    })
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('userInfo')
          app.globalData.token = null
          app.globalData.userInfo = null
          wx.navigateTo({
            url: '/pages/auth/login'
          })
        }
      }
    })
  }
})