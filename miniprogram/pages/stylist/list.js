const app = getApp()

Page({
  data: {
    stylists: [],
    searchKeyword: ''
  },

  onLoad() {
    this.loadStylists()
  },

  onShow() {
    this.loadStylists()
  },

  loadStylists() {
    app.request({
      url: '/stylists'
    }).then(res => {
      this.setData({
        stylists: res.data
      })
    })
  },

  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value
    })
    this.filterStylists()
  },

  filterStylists() {
    const keyword = this.data.searchKeyword.toLowerCase()
    if (!keyword) {
      this.loadStylists()
      return
    }
    const filtered = this.data.stylists.filter(s => 
      s.name.toLowerCase().includes(keyword) ||
      s.skills.toLowerCase().includes(keyword)
    )
    this.setData({
      stylists: filtered
    })
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/stylist/detail?id=${id}`
    })
  }
})