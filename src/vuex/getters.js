// 类似计算数据，根据state的数据，筛选或者暴露一格新数据

const getters = {
  // 根据当前选中的朋友的_id来筛选出当前的friend的具体数据
  friend: (state) => {
    return state.data.friends.filter(x => x._id === state.activeId)[0]
  },
  // 对当前消息队列中的消息进行加工，添加对应的好友资料
  nowMessageList: (state) => {
    let list = state.messageList
    list.forEach(x => {
      // 由_id筛选出对应的好友
      let friend = state.data.friends.filter(i => i._id === x._id)[0]
      x.friend = friend
      // 添加是否收藏的标记
      x.isFavorite = state.favorites.includes(x._id)
    })
    // 排序：收藏的好友置顶
    list.sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1
      if (!a.isFavorite && b.isFavorite) return 1
      return 0
    })
    return list
  },
  // 检查好友是否被收藏
  isFavorite: (state) => (id) => {
    return state.favorites.includes(id)
  },
  // 获取收藏的好友列表
  favoriteFriends: (state) => {
    return state.data.friends.filter(f => state.favorites.includes(f._id))
  },
  // 获取分组好友列表
  groupedFriends: (state) => {
    const grouped = {}
    state.friendGroups.forEach(group => {
      grouped[group._id] = {
        ...group,
        friends: state.data.friends.filter(f => group.members.includes(f._id))
      }
    })
    return grouped
  },
  // 获取未分组的好友
  ungroupedFriends: (state) => {
    const groupedMemberIds = state.friendGroups.flatMap(g => g.members)
    return state.data.friends.filter(f => !groupedMemberIds.includes(f._id) && f._id !== 0)
  }
}

export default getters
