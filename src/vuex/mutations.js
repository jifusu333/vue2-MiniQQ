// vuex中state的数据只能被mutations方法所更改

const mutations = {
  // 对话
  showDialog: (state) => {
    // 判断当前动作是否是在打开对话，如果是在打开对话，那么进行判断当前当前进行对话的好友是否存在消息队列
    // 如果当前活跃的好友不存在消息队列（被删除的）那么就恢复此好友的消息队列，如果存在，那么无动作
    if (!state.dialog) {
      // 空数组用来判断也是true，所以后面加个[0]
      let message = state.messageList.filter(x => x._id === state.activeId)[0]
      if (!message) {
        let oldMessage = state.messageListFB.filter(x => x._id === state.activeId)[0]
        state.messageList.splice(oldMessage._id - 1, 0, oldMessage)
      }
    }
    state.dialog = !state.dialog
  },
  // 侧边栏
  showSidebar: (state, { flag } = {}) => {
    state.sidebar.open = !state.sidebar.open
    state.sidebar.docked = !flag
  },
  // 个人主页
  showPersonindex: (state) => {
    state.personindex = !state.personindex
  },
  // 搜索
  showSearch: (state) => {
    state.search = !state.search
  },
  // ajax获取到用户数据
  getData: (state, data) => {
    // 将ajax获取到的值赋予state
    state.data = data
    // ajax状态更改为结束
    state.isAjax = true
  },
  // 标题
  changTitle: (state, { title }) => {
    // 将英文路由值转换为中文标题
    const titleMap = {
      'message': '消息',
      'friends': '好友',
      'discover': '发现'
    }
    state.headerTitle = titleMap[title] || title
  },
  // 获取当前获得关注的朋友的_id
  getActiveId: (state, { activeId }) => {
    state.activeId = activeId
  },
  // 消息队列，聊天队列处理
  changeList: (state, obj) => {
    let now = new Date()
    let time = `${now.getHours()}:${now.getMinutes()}`
    // 判断信息是自己的还是ai的，然后插入聊天队列中
    if (obj.self) {
      // 信息是自己发送的，默认未读状态
      state.messageList.forEach((item, index, arr) => {
        if (item._id === obj._id) {
          obj._id = 0
          item.list.push({ ...obj, time, read: false })
        }
      })
    } else {
      // 信息是ai发送的
      state.messageList.forEach((item, index, arr) => {
        if (item._id === obj._id) {
          item.list.push({ ...obj, time, read: true })
        }
      })
    }
  },
  // 删除消息
  removeMessage(state, { _id }) {
    state.messageList.forEach((item, index, arr) => {
      // 判断信息列表中id与正在删除的信息id是否相同，如果相同，就删除信息
      if (item._id === _id) {
        arr.splice(index, 1)
      }
    })
  },
  // 更新好友备注
  updateFriendRemark(state, { _id, remark }) {
    state.data.friends.forEach(friend => {
      if (friend._id === _id) {
        friend.name = remark
      }
    })
  },
  // 更新个人信息
  updateSelfInfo(state, { name, avatar }) {
    if (name) {
      state.data.self.name = name
    }
    if (avatar) {
      state.data.self.avatar = avatar
    }
  },
  // 标记消息为已读
  markAsRead(state, { _id }) {
    state.messageList.forEach((item) => {
      if (item._id === _id) {
        item.list.forEach((msg) => {
          if (msg._id === 0 && !msg.read) {
            msg.read = true
          }
        })
      }
    })
  },
  // 切换好友收藏状态
  toggleFavorite(state, { _id }) {
    const index = state.favorites.indexOf(_id)
    if (index > -1) {
      // 取消收藏
      state.favorites.splice(index, 1)
    } else {
      // 添加收藏
      state.favorites.push(_id)
    }
  },
  // 添加新好友
  addFriend(state, friend) {
    const newId = Math.max(...state.data.friends.map(f => f._id), 0) + 1
    const newFriend = {
      _id: newId,
      avatar: '/static/images/avatar.jpg',
      birthday: '未知',
      name: friend.name || `用户${newId}`,
      gender: 'unknown',
      email: friend.email || '',
      phone: friend.phone || '',
      address: '未知',
      explain: friend.explain || '我是新好友',
      about: ''
    }
    state.data.friends.push(newFriend)
    // 同时初始化该好友的聊天消息队列
    state.messageList.push({
      _id: newId,
      list: []
    })
    state.messageListFB.push({
      _id: newId,
      list: []
    })
  },
  // 添加图片到相册
  addToAlbum(state, { imageData, time }) {
    state.album.unshift({
      _id: Date.now(),
      imageData,
      time: time || new Date().toLocaleString()
    })
  },
  // 创建好友分组
  addFriendGroup(state, { name }) {
    state.friendGroups.push({
      _id: Date.now(),
      name,
      members: []
    })
  },
  // 删除好友分组
  removeFriendGroup(state, { _id }) {
    const index = state.friendGroups.findIndex(g => g._id === _id)
    if (index > -1) {
      state.friendGroups.splice(index, 1)
    }
  },
  // 更新好友分组名称
  updateFriendGroup(state, { _id, name }) {
    const group = state.friendGroups.find(g => g._id === _id)
    if (group) {
      group.name = name
    }
  },
  // 更新好友分组中的成员
  updateFriendGroupMembers(state, { _id, members }) {
    const group = state.friendGroups.find(g => g._id === _id)
    if (group) {
      group.members = members
    }
  },
  // 创建群聊
  createGroupChat(state, { name, members }) {
    const newId = Math.max(...state.groupChats.map(g => g._id), 0) + 1
    state.groupChats.push({
      _id: newId,
      name,
      members,
      avatar: '/static/images/avatar.jpg',
      createdAt: new Date().toLocaleString()
    })
  },
  // 添加群聊成员
  addGroupChatMember(state, { groupId, memberId }) {
    const group = state.groupChats.find(g => g._id === groupId)
    if (group && !group.members.includes(memberId)) {
      group.members.push(memberId)
    }
  },
  // 删除群聊
  removeGroupChat(state, { _id }) {
    const index = state.groupChats.findIndex(g => g._id === _id)
    if (index > -1) {
      state.groupChats.splice(index, 1)
    }
  },
  // 显示相册
  showAlbum(state, val) {
    state.albumDialog = val !== undefined ? val : !state.albumDialog
  },
  // 显示收藏
  showFavorites(state, val) {
    state.favoritesDialog = val !== undefined ? val : !state.favoritesDialog
  },
  // 显示空间动态页面
  showMoment(state, val) {
    state.momentDialog = val !== undefined ? val : !state.momentDialog
  },
  // 显示发布空间动态弹窗
  showPublishMoment(state, val) {
    state.publishMomentDialog = val !== undefined ? val : !state.publishMomentDialog
  },
  // 显示转发空间动态弹窗
  showShareMoment(state, val) {
    state.shareMomentDialog = val !== undefined ? val : !state.shareMomentDialog
  },
  // 显示空间设置弹窗
  showSpaceSettings(state, val) {
    state.spaceSettingsDialog = val !== undefined ? val : !state.spaceSettingsDialog
  },
  // 设置当前活跃的空间动态
  setActiveMoment(state, moment) {
    state.activeMoment = moment
  },
  // 添加新的空间动态
  addMoment(state, { content, images }) {
    const newMoment = {
      _id: Date.now(),
      userId: 0,
      userName: state.data.self.name || '我',
      userAvatar: state.data.self.avatar || '/static/images/avatar.jpg',
      content,
      images: images || [],
      createTime: new Date().toLocaleString(),
      likes: [],
      comments: []
    }
    state.moments.unshift(newMoment)
  },
  // 删除空间动态
  deleteMoment(state, { _id }) {
    const index = state.moments.findIndex(m => m._id === _id)
    if (index > -1) {
      state.moments.splice(index, 1)
    }
  },
  // 切换点赞状态
  toggleLike(state, { momentId, userId }) {
    const moment = state.moments.find(m => m._id === momentId)
    if (moment) {
      const likeIndex = moment.likes.indexOf(userId)
      if (likeIndex > -1) {
        moment.likes.splice(likeIndex, 1)
      } else {
        moment.likes.push(userId)
      }
    }
  },
  // 添加评论
  addComment(state, { momentId, content }) {
    const moment = state.moments.find(m => m._id === momentId)
    if (moment) {
      const newComment = {
        _id: Date.now(),
        userId: 0,
        userName: state.data.self.name || '我',
        content,
        createTime: new Date().toLocaleString()
      }
      moment.comments.push(newComment)
    }
  },
  // 删除评论
  deleteComment(state, { momentId, commentId }) {
    const moment = state.moments.find(m => m._id === momentId)
    if (moment) {
      const commentIndex = moment.comments.findIndex(c => c._id === commentId)
      if (commentIndex > -1) {
        moment.comments.splice(commentIndex, 1)
      }
    }
  },
  // 更新用户设置（背景和座右铭）
  updateUserSettings(state, { backgroundImage, motto }) {
    if (backgroundImage !== undefined) {
      state.userSettings.backgroundImage = backgroundImage
    }
    if (motto !== undefined) {
      state.userSettings.motto = motto
    }
  },
  // 显示附近功能
  showNearby(state, val) {
    state.nearbyDialog = val !== undefined ? val : !state.nearbyDialog
  }
}

export default mutations
