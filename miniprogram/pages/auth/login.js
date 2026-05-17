const app = getApp()

Page({
  onLoad() {
    if (app.globalData.token) {
      wx.switchTab({
        url: '/pages/index/index'
      })
    }
  },

  doLogin() {
    wx.showLoading({
      title: '登录中...'
    })

    app.login('mock_code').then(res => {
      app.setUserInfo(res.data.user, res.data.token)
      wx.hideLoading()
      wx.showToast({
        title: '登录成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    }).catch(() => {
      wx.hideLoading()
    })
  }
})