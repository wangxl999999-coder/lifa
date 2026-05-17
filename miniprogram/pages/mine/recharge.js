const app = getApp()

Page({
  data: {
    balance: 0,
    selectedAmount: 100,
    customAmount: ''
  },

  onLoad() {
    this.loadUserInfo()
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

  selectAmount(e) {
    this.setData({
      selectedAmount: parseInt(e.currentTarget.dataset.amount),
      customAmount: ''
    })
  },

  onAmountInput(e) {
    this.setData({
      selectedAmount: null,
      customAmount: e.detail.value
    })
  },

  doRecharge() {
    const amount = this.data.selectedAmount || parseFloat(this.data.customAmount)
    if (!amount || amount <= 0) {
      wx.showToast({
        title: '请输入充值金额',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '充值中...'
    })

    app.request({
      url: '/recharge',
      method: 'POST',
      data: { amount }
    }).then(() => {
      wx.hideLoading()
      wx.showToast({
        title: '充值成功',
        icon: 'success'
      })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }).catch(() => {
      wx.hideLoading()
    })
  }
})